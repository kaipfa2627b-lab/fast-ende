import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  FlashcardItem,
  PlannerEntry,
  StudyDocument,
  StudyTask,
  SubjectFolder,
  UserSettingsDoc,
} from '../types/skoolz';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : `id_${Date.now()}`;
}

function clampInt(val: number, min: number, max: number): number {
  const n = Math.round(Number(val) || min);
  return Math.max(min, Math.min(max, n));
}

function cleanUserSettingsPayload(uid: string, s: UserSettingsDoc) {
  return {
    userId: uid,
    name: (s.name || 'Schüler/in').trim().slice(0, 100) || 'Schüler/in',
    email: (s.email || '').trim().slice(0, 150),
    className: (s.className || 'PFA 26').trim().slice(0, 100) || 'PFA 26',
    role: s.role === 'Eltern/Admin' ? 'Eltern/Admin' : 'Schüler',
    themeId: (s.themeId || 'neon-smoke').slice(0, 40) || 'neon-smoke',
    schoolModeActive: Boolean(s.schoolModeActive),
    brightness: clampInt(s.brightness, 20, 100),
    volume: clampInt(s.volume, 0, 100),
    introStyle: s.introStyle === 'comic3panel' ? 'comic3panel' : 'hauptschule',
    tutorialCompleted: Boolean(s.tutorialCompleted),
    tutorialAudioMode: s.tutorialAudioMode === 'silent' ? 'silent' : 'sound',
    bootModeEnabled: Boolean(s.bootModeEnabled),
    watchStickerId: (s.watchStickerId || 'mouse').slice(0, 30) || 'mouse',
    watchStickerNote: (s.watchStickerNote || '').slice(0, 120),
    phoneConnected: Boolean(s.phoneConnected),
    phoneDeviceName: (s.phoneDeviceName || '').slice(0, 80),
    watchConnected: Boolean(s.watchConnected),
    watchDeviceName: (s.watchDeviceName || '').slice(0, 80),
  };
}

function cleanSubjectPayload(uid: string, s: SubjectFolder) {
  const validReihen = ['1er-Reihe', '2er-Reihe', '3er-Reihe', '4er-Reihe'] as const;
  const ceReihe = validReihen.includes(s.ceReihe) ? s.ceReihe : '1er-Reihe';
  return {
    userId: uid,
    name: (s.name || 'Fachordner').trim().slice(0, 120) || 'Fachordner',
    ceReihe,
    teacher: (s.teacher || '').slice(0, 100),
    room: (s.room || '').slice(0, 60),
    progress: clampInt(s.progress, 0, 100),
  };
}

function cleanStudyDocPayload(uid: string, d: StudyDocument) {
  const validKinds = ['Hefteintrag', 'Arbeitsblatt', 'Buchseite', 'Spickzettel', 'Präsentation'] as const;
  const kind = validKinds.includes(d.kind) ? d.kind : 'Hefteintrag';
  const payload: Record<string, unknown> = {
    userId: uid,
    subjectId: sanitizeId(d.subjectId),
    title: (d.title || 'Dokument').trim().slice(0, 200) || 'Dokument',
    kind,
    content: (d.content || '').slice(0, 30000),
    updatedLabel: (d.updatedLabel || 'Heute').slice(0, 60),
  };
  if (typeof d.aiSummary === 'string' && d.aiSummary.length > 0) {
    payload.aiSummary = d.aiSummary.slice(0, 10000);
  }
  return payload;
}

function cleanFlashcardPayload(uid: string, c: FlashcardItem) {
  return {
    userId: uid,
    subject: (c.subject || 'Allgemein').trim().slice(0, 120) || 'Allgemein',
    front: (c.front || 'Frage').trim().slice(0, 500) || 'Frage',
    back: (c.back || 'Antwort').trim().slice(0, 1500) || 'Antwort',
    mastered: Boolean(c.mastered),
  };
}

function cleanTaskPayload(uid: string, t: StudyTask) {
  return {
    userId: uid,
    subject: (t.subject || 'Allgemein').trim().slice(0, 120) || 'Allgemein',
    title: (t.title || 'Aufgabe').trim().slice(0, 250) || 'Aufgabe',
    dueDate: (t.dueDate || 'Offen').slice(0, 60),
    done: Boolean(t.done),
  };
}

function cleanPlannerPayload(uid: string, p: PlannerEntry) {
  return {
    userId: uid,
    day: (p.day || 'Montag').trim().slice(0, 30) || 'Montag',
    timeRange: (p.timeRange || '08:00 - 09:30').trim().slice(0, 40) || '08:00 - 09:30',
    subject: (p.subject || 'Unterricht').trim().slice(0, 120) || 'Unterricht',
    room: (p.room || '').slice(0, 60),
    teacher: (p.teacher || '').slice(0, 100),
    ceReihe: (p.ceReihe || '').slice(0, 40),
    completed: Boolean(p.completed),
  };
}

export async function ensureCloudUserWorkspaceSeeded(
  uid: string,
  seed: {
    settings: UserSettingsDoc;
    subjects: SubjectFolder[];
    documents: StudyDocument[];
    flashcards: FlashcardItem[];
    tasks: StudyTask[];
    planner: PlannerEntry[];
  }
): Promise<boolean> {
  const safeUid = sanitizeId(uid);
  const userPath = `users/${safeUid}`;
  try {
    const existing = await getDoc(doc(db, 'users', safeUid));
    if (existing.exists()) {
      return false;
    }

    const batch = writeBatch(db);
    batch.set(doc(db, 'users', safeUid), {
      ...cleanUserSettingsPayload(safeUid, seed.settings),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const subj of seed.subjects.slice(0, 12)) {
      const sid = sanitizeId(subj.id);
      batch.set(doc(db, 'users', safeUid, 'subjects', sid), {
        ...cleanSubjectPayload(safeUid, subj),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const d of seed.documents.slice(0, 12)) {
      const did = sanitizeId(d.id);
      batch.set(doc(db, 'users', safeUid, 'documents', did), {
        ...cleanStudyDocPayload(safeUid, d),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const fc of seed.flashcards.slice(0, 12)) {
      const cid = sanitizeId(fc.id);
      batch.set(doc(db, 'users', safeUid, 'flashcards', cid), {
        ...cleanFlashcardPayload(safeUid, fc),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const tk of seed.tasks.slice(0, 12)) {
      const tid = sanitizeId(tk.id);
      batch.set(doc(db, 'users', safeUid, 'tasks', tid), {
        ...cleanTaskPayload(safeUid, tk),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const pl of seed.planner.slice(0, 12)) {
      const pid = sanitizeId(pl.id);
      batch.set(doc(db, 'users', safeUid, 'planner', pid), {
        ...cleanPlannerPayload(safeUid, pl),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export function subscribeToCloudWorkspace(
  uid: string,
  callbacks: {
    onSettings: (settings: UserSettingsDoc) => void;
    onSubjects: (subjects: SubjectFolder[]) => void;
    onDocuments: (documents: StudyDocument[]) => void;
    onFlashcards: (flashcards: FlashcardItem[]) => void;
    onTasks: (tasks: StudyTask[]) => void;
    onPlanner: (planner: PlannerEntry[]) => void;
  },
  onError?: (err: Error) => void
): Unsubscribe {
  const safeUid = sanitizeId(uid);

  const reportError = (err: unknown, op: OperationType, path: string) => {
    try {
      handleFirestoreError(err, op, path);
    } catch (wrapped) {
      if (onError && wrapped instanceof Error) {
        onError(wrapped);
      }
    }
  };

  const unsubs: Unsubscribe[] = [];

  unsubs.push(
    onSnapshot(
      doc(db, 'users', safeUid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() as Partial<UserSettingsDoc>;
        callbacks.onSettings({
          id: snap.id,
          userId: safeUid,
          name: data.name ?? 'Skoolz Schüler/in',
          email: data.email ?? '',
          className: data.className ?? 'PFA 26',
          role: data.role === 'Eltern/Admin' ? 'Eltern/Admin' : 'Schüler',
          themeId: data.themeId ?? 'neon-smoke',
          schoolModeActive: data.schoolModeActive ?? true,
          brightness: data.brightness ?? 100,
          volume: data.volume ?? 85,
          introStyle: data.introStyle === 'comic3panel' ? 'comic3panel' : 'hauptschule',
          tutorialCompleted: data.tutorialCompleted ?? false,
          tutorialAudioMode: data.tutorialAudioMode === 'silent' ? 'silent' : 'sound',
          bootModeEnabled: data.bootModeEnabled ?? true,
          watchStickerId: data.watchStickerId ?? 'mouse',
          watchStickerNote: data.watchStickerNote ?? '',
          phoneConnected: data.phoneConnected ?? false,
          phoneDeviceName: data.phoneDeviceName ?? '',
          watchConnected: data.watchConnected ?? false,
          watchDeviceName: data.watchDeviceName ?? '',
        });
      },
      (err) => reportError(err, OperationType.GET, `users/${safeUid}`)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'users', safeUid, 'subjects'), limit(50)),
      (snap) => {
        callbacks.onSubjects(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<SubjectFolder, 'id'>),
          }))
        );
      },
      (err) => reportError(err, OperationType.LIST, `users/${safeUid}/subjects`)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'users', safeUid, 'documents'), limit(100)),
      (snap) => {
        callbacks.onDocuments(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StudyDocument, 'id'>),
          }))
        );
      },
      (err) => reportError(err, OperationType.LIST, `users/${safeUid}/documents`)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'users', safeUid, 'flashcards'), limit(100)),
      (snap) => {
        callbacks.onFlashcards(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FlashcardItem, 'id'>),
          }))
        );
      },
      (err) => reportError(err, OperationType.LIST, `users/${safeUid}/flashcards`)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'users', safeUid, 'tasks'), limit(100)),
      (snap) => {
        callbacks.onTasks(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<StudyTask, 'id'>),
          }))
        );
      },
      (err) => reportError(err, OperationType.LIST, `users/${safeUid}/tasks`)
    )
  );

  unsubs.push(
    onSnapshot(
      query(collection(db, 'users', safeUid, 'planner'), limit(100)),
      (snap) => {
        callbacks.onPlanner(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PlannerEntry, 'id'>),
          }))
        );
      },
      (err) => reportError(err, OperationType.LIST, `users/${safeUid}/planner`)
    )
  );

  return () => {
    unsubs.forEach((u) => u());
  };
}

export async function updateCloudUserSettings(uid: string, patch: Partial<UserSettingsDoc>): Promise<void> {
  const safeUid = sanitizeId(uid);
  const path = `users/${safeUid}`;
  const allowed: Record<string, unknown> = {};
  if (typeof patch.name === 'string') allowed.name = patch.name.trim().slice(0, 100) || 'Schüler/in';
  if (typeof patch.email === 'string') allowed.email = patch.email.trim().slice(0, 150);
  if (typeof patch.className === 'string') allowed.className = patch.className.trim().slice(0, 100) || 'PFA 26';
  if (patch.role === 'Schüler' || patch.role === 'Eltern/Admin') allowed.role = patch.role;
  if (typeof patch.themeId === 'string') allowed.themeId = patch.themeId.slice(0, 40);
  if (typeof patch.schoolModeActive === 'boolean') allowed.schoolModeActive = patch.schoolModeActive;
  if (typeof patch.brightness === 'number') allowed.brightness = clampInt(patch.brightness, 20, 100);
  if (typeof patch.volume === 'number') allowed.volume = clampInt(patch.volume, 0, 100);
  if (patch.introStyle === 'hauptschule' || patch.introStyle === 'comic3panel') allowed.introStyle = patch.introStyle;
  if (typeof patch.tutorialCompleted === 'boolean') allowed.tutorialCompleted = patch.tutorialCompleted;
  if (patch.tutorialAudioMode === 'sound' || patch.tutorialAudioMode === 'silent') {
    allowed.tutorialAudioMode = patch.tutorialAudioMode;
  }
  if (typeof patch.bootModeEnabled === 'boolean') allowed.bootModeEnabled = patch.bootModeEnabled;
  if (typeof patch.watchStickerId === 'string') allowed.watchStickerId = patch.watchStickerId.slice(0, 30) || 'mouse';
  if (typeof patch.watchStickerNote === 'string') allowed.watchStickerNote = patch.watchStickerNote.slice(0, 120);
  if (typeof patch.phoneConnected === 'boolean') allowed.phoneConnected = patch.phoneConnected;
  if (typeof patch.phoneDeviceName === 'string') allowed.phoneDeviceName = patch.phoneDeviceName.slice(0, 80);
  if (typeof patch.watchConnected === 'boolean') allowed.watchConnected = patch.watchConnected;
  if (typeof patch.watchDeviceName === 'string') allowed.watchDeviceName = patch.watchDeviceName.slice(0, 80);

  if (Object.keys(allowed).length === 0) return;

  try {
    await updateDoc(doc(db, 'users', safeUid), {
      ...allowed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createCloudSubject(uid: string, subject: SubjectFolder): Promise<void> {
  const safeUid = sanitizeId(uid);
  const sid = sanitizeId(subject.id);
  const path = `users/${safeUid}/subjects/${sid}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'subjects', sid), {
      ...cleanSubjectPayload(safeUid, subject),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteCloudSubject(uid: string, subjectId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const sid = sanitizeId(subjectId);
  const path = `users/${safeUid}/subjects/${sid}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'subjects', sid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCloudDocument(uid: string, studyDoc: StudyDocument, isUpdate: boolean): Promise<void> {
  const safeUid = sanitizeId(uid);
  const did = sanitizeId(studyDoc.id);
  const path = `users/${safeUid}/documents/${did}`;
  try {
    if (isUpdate) {
      const cleaned = cleanStudyDocPayload(safeUid, studyDoc);
      delete cleaned.userId;
      await updateDoc(doc(db, 'users', safeUid, 'documents', did), {
        ...cleaned,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', safeUid, 'documents', did), {
        ...cleanStudyDocPayload(safeUid, studyDoc),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCloudDocument(uid: string, docId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const did = sanitizeId(docId);
  const path = `users/${safeUid}/documents/${did}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'documents', did));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudFlashcard(uid: string, card: FlashcardItem): Promise<void> {
  const safeUid = sanitizeId(uid);
  const cid = sanitizeId(card.id);
  const path = `users/${safeUid}/flashcards/${cid}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'flashcards', cid), {
      ...cleanFlashcardPayload(safeUid, card),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudFlashcardMastered(uid: string, cardId: string, mastered: boolean): Promise<void> {
  const safeUid = sanitizeId(uid);
  const cid = sanitizeId(cardId);
  const path = `users/${safeUid}/flashcards/${cid}`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'flashcards', cid), {
      mastered: Boolean(mastered),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudFlashcard(uid: string, cardId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const cid = sanitizeId(cardId);
  const path = `users/${safeUid}/flashcards/${cid}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'flashcards', cid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudTask(uid: string, task: StudyTask): Promise<void> {
  const safeUid = sanitizeId(uid);
  const tid = sanitizeId(task.id);
  const path = `users/${safeUid}/tasks/${tid}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'tasks', tid), {
      ...cleanTaskPayload(safeUid, task),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudTaskDone(uid: string, taskId: string, done: boolean): Promise<void> {
  const safeUid = sanitizeId(uid);
  const tid = sanitizeId(taskId);
  const path = `users/${safeUid}/tasks/${tid}`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'tasks', tid), {
      done: Boolean(done),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudTask(uid: string, taskId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const tid = sanitizeId(taskId);
  const path = `users/${safeUid}/tasks/${tid}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'tasks', tid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createCloudPlannerEntry(uid: string, entry: PlannerEntry): Promise<void> {
  const safeUid = sanitizeId(uid);
  const pid = sanitizeId(entry.id);
  const path = `users/${safeUid}/planner/${pid}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'planner', pid), {
      ...cleanPlannerPayload(safeUid, entry),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudPlannerCompleted(uid: string, entryId: string, completed: boolean): Promise<void> {
  const safeUid = sanitizeId(uid);
  const pid = sanitizeId(entryId);
  const path = `users/${safeUid}/planner/${pid}`;
  try {
    await updateDoc(doc(db, 'users', safeUid, 'planner', pid), {
      completed: Boolean(completed),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudPlannerEntry(uid: string, entryId: string): Promise<void> {
  const safeUid = sanitizeId(uid);
  const pid = sanitizeId(entryId);
  const path = `users/${safeUid}/planner/${pid}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'planner', pid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
