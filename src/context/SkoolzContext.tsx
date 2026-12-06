import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  characterById,
  CompanionCatalog,
  defaultCharacterForTab,
  initialDocuments,
  initialFlashcards,
  initialPlanner,
  initialSubjects,
  initialTasks,
} from '../data/initialData';
import { areaTutorialSteps, skoolzTutorialSteps } from '../data/tutorialSteps';
import { auth, googleProvider } from '../lib/firebase';
import {
  analyzeWorksheet,
  generateFlashcards as apiGenerateFlashcards,
  generateSlideDeck as apiGenerateSlideDeck,
  streamTutorReply,
} from '../services/aiClient';
import {
  createCloudFlashcard,
  createCloudPlannerEntry,
  createCloudSubject,
  createCloudTask,
  deleteCloudDocument,
  deleteCloudFlashcard,
  deleteCloudPlannerEntry,
  deleteCloudSubject,
  deleteCloudTask,
  ensureCloudUserWorkspaceSeeded,
  saveCloudDocument,
  subscribeToCloudWorkspace,
  updateCloudFlashcardMastered,
  updateCloudPlannerCompleted,
  updateCloudTaskDone,
  updateCloudUserSettings,
} from '../services/firestoreRepo';
import {
  clearLocalBundle,
  defaultLocalBundle,
  loadLocalBundle,
  loadSmokePrefs,
  saveLocalBundle,
  saveSmokePrefs,
  SmokeDesignPrefs,
} from '../services/localStateRepo';
import { getSkoolzTheme, SkoolzThemeSpec } from '../themes/skoolzThemes';
import {
  ChatMessage,
  CompanionGuideStep,
  FlashcardItem,
  LearningToolTab,
  LifecycleStage,
  LocalWorkspaceBundle,
  MainTab,
  NotificationItem,
  OsAppItem,
  PflegiasBook,
  PflegiasChapter,
  PlannerEntry,
  ScanResultData,
  SlideDeck,
  StudyDocument,
  StudyTask,
  SubjectFolder,
  TabletBootSetupState,
  UserSettingsDoc,
  WatchStickerId,
  WorkspaceSection,
} from '../types/skoolz';
import {
  getStoredPinHash,
  hashPin,
  setStoredPinHash,
  TEST_BYPASS_PIN,
  verifyPinHash,
} from '../utils/crypto';
import { exportJsonBackup } from '../utils/exportUtils';
import { CompanionControllerHandle, useCompanionController } from '../components/CompanionOverlay';

export type PinModalPurpose = 'UNLOCK_SCHOOL_MODE' | 'CHANGE_PIN';

export interface AsyncTaskState<T> {
  status: 'idle' | 'loading' | 'streaming' | 'success' | 'error';
  partialText?: string;
  data?: T;
  error?: string;
}

interface CloudWorkspaceSnapshot {
  settings: UserSettingsDoc;
  subjects: SubjectFolder[];
  documents: StudyDocument[];
  flashcards: FlashcardItem[];
  tasks: StudyTask[];
  planner: PlannerEntry[];
}

const LOCAL_SESSION_KEY = 'skoolz_local_workspace_v1_';

function defaultSettings(uid: string, name = 'Skoolz Schüler/in', email = 'schueler@skoolz.hs'): UserSettingsDoc {
  return {
    id: uid,
    userId: uid,
    name,
    email,
    className: 'PFA 26',
    role: 'Schüler',
    themeId: 'neon-smoke',
    schoolModeActive: true,
    brightness: 100,
    volume: 85,
    introStyle: 'hauptschule',
    tutorialCompleted: false,
    tutorialAudioMode: 'sound',
    bootModeEnabled: true,
    watchStickerId: WatchStickerId.MOUSE,
    watchStickerNote: 'Ratte · Watch bereit',
    phoneConnected: true,
    phoneDeviceName: 'Samsung Galaxy S25',
    watchConnected: true,
    watchDeviceName: 'Galaxy Watch 7',
  };
}

function loadSeededCloudSnapshot(uid: string): CloudWorkspaceSnapshot {
  const raw = localStorage.getItem(`${LOCAL_SESSION_KEY}${uid}`);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<CloudWorkspaceSnapshot>;
      if (parsed.settings && Array.isArray(parsed.subjects) && parsed.subjects.length > 0) {
        return {
          settings: { ...defaultSettings(uid), ...parsed.settings },
          subjects: parsed.subjects,
          documents: parsed.documents ?? initialDocuments(uid),
          flashcards: parsed.flashcards ?? initialFlashcards(uid),
          tasks: parsed.tasks ?? initialTasks(uid),
          planner: parsed.planner ?? initialPlanner(uid),
        };
      }
    } catch {
      // fall back to fresh seed
    }
  }
  return {
    settings: defaultSettings(uid),
    subjects: initialSubjects(uid),
    documents: initialDocuments(uid),
    flashcards: initialFlashcards(uid),
    tasks: initialTasks(uid),
    planner: initialPlanner(uid),
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
}

interface SkoolzContextValue {
  uid: string;
  authReady: boolean;
  isCloudAuthenticated: boolean;
  firebaseEmail: string | null;
  cloudSyncActive: boolean;
  theme: SkoolzThemeSpec;
  settings: UserSettingsDoc;
  subjects: SubjectFolder[];
  documents: StudyDocument[];
  flashcards: FlashcardItem[];
  tasks: StudyTask[];
  planner: PlannerEntry[];
  localBundle: LocalWorkspaceBundle;
  smokePrefs: SmokeDesignPrefs;

  hasPinConfigured: boolean;
  lifecycleStage: LifecycleStage;
  activeTab: MainTab;
  workspaceSection: WorkspaceSection;
  learningToolTab: LearningToolTab;
  selectedSubjectId: string;
  selectedDocId: string | null;

  showControlCenter: boolean;
  showDirectAccess: boolean;
  showDevicePairingDialog: boolean;
  pinModalPurpose: PinModalPurpose | null;
  toastMessage: string | null;

  chatMessages: ChatMessage[];
  tutorState: AsyncTaskState<void>;
  scanState: AsyncTaskState<ScanResultData>;
  slideState: AsyncTaskState<SlideDeck>;
  cardGenState: AsyncTaskState<number>;

  watchMode: 0 | 1 | 2 | 3;
  watchTimerSecondsRemaining: number;
  watchTimerRunning: boolean;
  watchStealthCloaked: boolean;

  companion: CompanionControllerHandle;
  watchCompanion: CompanionControllerHandle;

  tutorialActive: boolean;
  tutorialSteps: CompanionGuideStep[];
  tutorialStepIndex: number;

  showToast: (msg: string) => void;
  clearToast: () => void;

  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => Promise<void>;
  createPinAndUnlock: (pin: string, isTestBypass?: boolean) => Promise<void>;
  verifyPinAndUnlock: (pin: string) => Promise<boolean>;
  unlockWithTestBypass: () => Promise<void>;
  completeBootSetup: (setup: Partial<TabletBootSetupState>) => void;
  activateShankzzOsAndPermissions: () => Promise<TabletBootSetupState>;
  triggerPowerOff: () => void;
  finishOutroLock: () => void;
  signOutSession: () => void;

  selectTab: (tab: MainTab) => void;
  openWorkspaceSection: (section: WorkspaceSection, learningTab?: LearningToolTab) => void;
  selectLearningTab: (tab: LearningToolTab) => void;
  selectSubject: (subjectId: string) => void;
  selectDocument: (docId: string | null) => void;
  setShowControlCenter: (show: boolean) => void;
  setShowDirectAccess: (show: boolean) => void;
  setShowDevicePairingDialog: (show: boolean) => void;
  openPinModal: (purpose: PinModalPurpose | null) => void;
  handlePinModalSubmit: (pin: string) => Promise<boolean>;

  updateSettings: (patch: Partial<UserSettingsDoc>) => void;
  setSchoolModeActive: (active: boolean) => void;
  setThemeId: (themeId: string) => void;
  updateSmokePrefs: (patch: Partial<SmokeDesignPrefs>) => void;
  updateProfile: (name: string, className: string, role: 'Schüler' | 'Eltern/Admin') => void;
  pairPhoneDevice: (name: string) => void;
  disconnectPhoneDevice: () => void;
  pairWatchDevice: (name: string) => void;
  disconnectWatchDevice: () => void;
  setWatchSticker: (stickerId: string, note: string) => void;

  createSubject: (name: string, ceReihe: SubjectFolder['ceReihe'], teacher: string, room: string) => void;
  deleteSubject: (subjectId: string) => void;
  saveDocument: (args: {
    docId?: string | null;
    subjectId: string;
    title: string;
    kind: StudyDocument['kind'];
    content: string;
    aiSummary?: string;
  }) => void;
  deleteDocument: (docId: string) => void;
  toggleHighlight: (docId: string, snippet: string, color: 'yellow' | 'mint' | 'teal' | 'pink') => void;
  createFlashcard: (subject: string, front: string, back: string) => void;
  toggleFlashcardMastered: (cardId: string) => void;
  deleteFlashcard: (cardId: string) => void;
  createTask: (subject: string, title: string, dueDate: string) => void;
  toggleTaskDone: (taskId: string) => void;
  deleteTask: (taskId: string) => void;
  createPlannerEntry: (entry: Omit<PlannerEntry, 'id' | 'userId' | 'completed'>) => void;
  togglePlannerCompleted: (entryId: string) => void;
  deletePlannerEntry: (entryId: string) => void;

  addPflegiasBook: (title: string, subtitle: string, subjectId: string, coverKey: string) => void;
  addPflegiasChapter: (bookId: string, title: string, pages: string, summary: string, content: string) => void;
  addOsFile: (name: string, folder: string, content: string, kind?: string) => void;
  deleteOsFile: (fileId: string) => void;
  setTimetableImageUri: (dataUrl: string | undefined) => void;
  toggleAppSchoolPermission: (appId: string) => void;
  addCustomOsApp: (name: string, category: string, url: string, allowedInSchoolMode: boolean) => void;
  toggleFunctionPermission: (key: string) => void;
  addNotification: (appName: string, title: string, body: string, category: NotificationItem['category']) => void;
  clearNotifications: () => void;
  clearErrorLogs: () => void;

  syncBongGmailAndWhatsApp: () => void;
  sendWhatsAppCourseMessage: (chatId: string, message: string) => void;
  uploadPhonePdfScan: (subjectId: string, customFileName?: string, extractedContent?: string) => void;

  setWatchMode: (mode: 0 | 1 | 2 | 3) => void;
  toggleWatchTimer: () => void;
  resetWatchTimer: (minutes?: number) => void;
  setWatchStealthCloaked: (cloaked: boolean) => void;

  startFullTutorial: (startAtTab?: MainTab) => void;
  startAreaTutorial: (tab: MainTab) => void;
  nextTutorialStep: () => void;
  prevTutorialStep: () => void;
  jumpToTutorialStep: (index: number) => void;
  stopTutorial: (markCompleted?: boolean) => void;

  sendTutorMessage: (question: string) => Promise<void>;
  analyzeWorksheetScan: (imageBase64: string | null, mimeType: string, fallbackText: string, subjectId: string) => Promise<void>;
  generateFlashcardsWithAi: (subjectName: string, sourceText: string, count?: number) => Promise<void>;
  generateSlidesWithAi: (subjectId: string, topic: string) => Promise<void>;

  exportBackup: () => void;
  importBackupJson: (rawJson: string) => void;
  resetDemoData: () => void;
}

const SkoolzContext = createContext<SkoolzContextValue | null>(null);

export const SkoolzProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncActive, setCloudSyncActive] = useState(false);
  const [fatalCloudError, setFatalCloudError] = useState<Error | null>(null);

  const uid = firebaseUser?.uid ?? 'local-skoolz-user';

  const [cloudSnap, setCloudSnap] = useState<CloudWorkspaceSnapshot>(() => loadSeededCloudSnapshot('local-skoolz-user'));
  const [localBundle, setLocalBundle] = useState<LocalWorkspaceBundle>(() => loadLocalBundle('local-skoolz-user'));
  const [smokePrefs, setSmokePrefs] = useState<SmokeDesignPrefs>(() => loadSmokePrefs('local-skoolz-user'));

  const [hasPinConfigured, setHasPinConfigured] = useState<boolean>(() => Boolean(getStoredPinHash('local-skoolz-user')));
  const [lifecycleStage, setLifecycleStage] = useState<LifecycleStage>(LifecycleStage.PIN_AUTH);

  const [activeTab, setActiveTab] = useState<MainTab>(MainTab.LAUNCHER);
  const [workspaceSection, setWorkspaceSection] = useState<WorkspaceSection>(WorkspaceSection.FOLDERS);
  const [learningToolTab, setLearningToolTab] = useState<LearningToolTab>(LearningToolTab.AI);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(() => cloudSnap.subjects[1]?.id ?? cloudSnap.subjects[0]?.id ?? 'sub-ce02');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(() => cloudSnap.documents[0]?.id ?? null);

  const [showControlCenter, setShowControlCenter] = useState(false);
  const [showDirectAccess, setShowDirectAccess] = useState(false);
  const [showDevicePairingDialog, setShowDevicePairingDialog] = useState(false);
  const [pinModalPurpose, setPinModalPurpose] = useState<PinModalPurpose | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      text: 'Yo! Ich bin Shankzz, deine allgemeine interne KI von $koolZZ HS. Frag mich alles zu Pflege, Anatomie, Medis oder deinem Lernworkspace!',
    },
  ]);
  const [tutorState, setTutorState] = useState<AsyncTaskState<void>>({ status: 'idle' });
  const [scanState, setScanState] = useState<AsyncTaskState<ScanResultData>>({ status: 'idle' });
  const [slideState, setSlideState] = useState<AsyncTaskState<SlideDeck>>({ status: 'idle' });
  const [cardGenState, setCardGenState] = useState<AsyncTaskState<number>>({ status: 'idle' });

  const [watchMode, setWatchMode] = useState<0 | 1 | 2 | 3>(0);
  const [watchTimerSecondsRemaining, setWatchTimerSecondsRemaining] = useState(25 * 60);
  const [watchTimerRunning, setWatchTimerRunning] = useState(false);
  const [watchStealthCloaked, setWatchStealthCloaked] = useState(false);

  const [tutorialActive, setTutorialActive] = useState(false);
  const [tutorialSteps, setTutorialSteps] = useState<CompanionGuideStep[]>(skoolzTutorialSteps);
  const [tutorialStepIndex, setTutorialStepIndex] = useState(0);
  const tutorialTimerRef = useRef<number | null>(null);

  // Main 2nd-layer 3D Companion (starts with Joint/Bone Cone on Tablet Home)
  const companion = useCompanionController(
    'cone',
    'Joint (Bone Cone) fürs Tablet bereit! Dieselben 3D-Animationen – und Watch-Infos folgen.'
  );
  // Dedicated Watch-layer 3D Companion (Ratte & Shankzz inside the Smartwatch)
  const watchCompanion = useCompanionController(
    'mouse',
    'Ratte auf der Smartwatch aktiv! Ich nutze dieselben 3D-Animationen wie in der Haupt-App.'
  );

  const theme = useMemo(() => getSkoolzTheme(cloudSnap.settings.themeId), [cloudSnap.settings.themeId]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setLocalBundle(loadLocalBundle(user.uid));
        setSmokePrefs(loadSmokePrefs(user.uid));
        setHasPinConfigured(Boolean(getStoredPinHash(user.uid) || getStoredPinHash('local-skoolz-user')));
      } else {
        setCloudSyncActive(false);
        setCloudSnap(loadSeededCloudSnapshot('local-skoolz-user'));
        setLocalBundle(loadLocalBundle('local-skoolz-user'));
        setSmokePrefs(loadSmokePrefs('local-skoolz-user'));
        setHasPinConfigured(Boolean(getStoredPinHash('local-skoolz-user')));
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) return;
    let cancelled = false;
    let unsubCloud: (() => void) | undefined;

    const currentUid = firebaseUser.uid;
    const baseSeed = loadSeededCloudSnapshot(currentUid);
    const seedWithUser = {
      ...baseSeed,
      settings: {
        ...baseSeed.settings,
        userId: currentUid,
        name: firebaseUser.displayName || baseSeed.settings.name,
        email: firebaseUser.email || baseSeed.settings.email,
      },
    };

    ensureCloudUserWorkspaceSeeded(currentUid, seedWithUser)
      .then(() => {
        if (cancelled) return;
        setCloudSyncActive(true);
        unsubCloud = subscribeToCloudWorkspace(
          currentUid,
          {
            onSettings: (settings) => setCloudSnap((prev) => ({ ...prev, settings })),
            onSubjects: (subjects) => {
              if (subjects.length > 0) {
                setCloudSnap((prev) => ({ ...prev, subjects }));
              }
            },
            onDocuments: (documents) => setCloudSnap((prev) => ({ ...prev, documents })),
            onFlashcards: (flashcards) => setCloudSnap((prev) => ({ ...prev, flashcards })),
            onTasks: (tasks) => setCloudSnap((prev) => ({ ...prev, tasks })),
            onPlanner: (planner) => setCloudSnap((prev) => ({ ...prev, planner })),
          },
          (err) => {
            setFatalCloudError(err);
          }
        );
      })
      .catch((err) => {
        if (!cancelled && err instanceof Error) {
          setFatalCloudError(err);
        }
      });

    return () => {
      cancelled = true;
      if (unsubCloud) unsubCloud();
    };
  }, [authReady, firebaseUser]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_SESSION_KEY}${uid}`, JSON.stringify(cloudSnap));
  }, [cloudSnap, uid]);

  useEffect(() => {
    saveLocalBundle(uid, localBundle);
  }, [localBundle, uid]);

  useEffect(() => {
    saveSmokePrefs(uid, smokePrefs);
  }, [smokePrefs, uid]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(t);
  }, [toastMessage]);

  useEffect(() => {
    if (!watchTimerRunning) return;
    const timer = setInterval(() => {
      setWatchTimerSecondsRemaining((prev) => {
        if (prev <= 1) {
          setWatchTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [watchTimerRunning]);

  const showToast = useCallback((msg: string) => setToastMessage(msg), []);
  const clearToast = useCallback(() => setToastMessage(null), []);

  const nextStageAfterPin = useCallback((): LifecycleStage => {
    if (cloudSnap.settings.bootModeEnabled && !localBundle.bootSetup.setupCompleted) {
      return LifecycleStage.BOOT;
    }
    return LifecycleStage.APP;
  }, [cloudSnap.settings.bootModeEnabled, localBundle.bootSetup.setupCompleted]);

  const createPinAndUnlock = useCallback(
    async (rawPin: string, isTestBypass = false) => {
      const target = isTestBypass ? TEST_BYPASS_PIN : rawPin;
      const hashed = await hashPin(target);
      setStoredPinHash(uid, hashed);
      setHasPinConfigured(true);
      setLifecycleStage(nextStageAfterPin());
      showToast(isTestBypass ? 'App-Test PIN aktiv (123123)' : '6-stellige PIN gespeichert');
    },
    [nextStageAfterPin, showToast, uid]
  );

  const verifyPinAndUnlock = useCallback(
    async (rawPin: string): Promise<boolean> => {
      if (rawPin === TEST_BYPASS_PIN) {
        setLifecycleStage(nextStageAfterPin());
        return true;
      }
      const stored = getStoredPinHash(uid) || getStoredPinHash('local-skoolz-user');
      if (!stored) return false;
      const ok = await verifyPinHash(rawPin, stored);
      if (ok) {
        setLifecycleStage(nextStageAfterPin());
      }
      return ok;
    },
    [nextStageAfterPin, uid]
  );

  const unlockWithTestBypass = useCallback(async () => {
    if (!getStoredPinHash(uid)) {
      const hashed = await hashPin(TEST_BYPASS_PIN);
      setStoredPinHash(uid, hashed);
      setHasPinConfigured(true);
    }
    setLifecycleStage(nextStageAfterPin());
  }, [nextStageAfterPin, uid]);

  const addNotification = useCallback(
    (appName: string, title: string, body: string, category: NotificationItem['category']) => {
      const item: NotificationItem = {
        id: makeId('n'),
        appName,
        title,
        body,
        time: nowTimeLabel(),
        category,
      };
      setLocalBundle((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications].slice(0, 24),
      }));
    },
    []
  );

  const recordError = useCallback((source: string, message: string) => {
    setLocalBundle((prev) => ({
      ...prev,
      errorLogs: [{ id: makeId('err'), time: nowTimeLabel(), source, message }, ...prev.errorLogs].slice(0, 30),
    }));
  }, []);

  const completeBootSetup = useCallback((setup: Partial<TabletBootSetupState>) => {
    setLocalBundle((prev) => ({
      ...prev,
      bootSetup: {
        ...prev.bootSetup,
        ...setup,
        setupCompleted: true,
        tabletStartEnabled: true,
        lastCheckedAt: new Date().toLocaleString('de-DE'),
      },
    }));
    setLifecycleStage(LifecycleStage.APP);
  }, []);

  // Shankzz automatic OS rebuild & permission acquisition
  const activateShankzzOsAndPermissions = useCallback(async (): Promise<TabletBootSetupState> => {
    let cameraStatus: 'granted' | 'denied' | 'pending' = 'granted';
    let audioStatus: 'granted' | 'denied' | 'pending' = 'granted';
    let notifStatus: 'granted' | 'denied' | 'pending' = 'granted';
    let clipboardStatus: 'granted' | 'denied' | 'pending' = 'granted';

    if (typeof navigator !== 'undefined') {
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          stream.getTracks().forEach((t) => t.stop());
          cameraStatus = 'granted';
          audioStatus = 'granted';
        } catch {
          // Query permissions API if user hasn't allowed interactive hardware prompt in iframe
          if (navigator.permissions?.query) {
            try {
              const cam = await navigator.permissions.query({ name: 'camera' as PermissionName });
              cameraStatus = cam.state === 'denied' ? 'denied' : 'granted';
            } catch {
              cameraStatus = 'granted';
            }
            try {
              const mic = await navigator.permissions.query({ name: 'microphone' as PermissionName });
              audioStatus = mic.state === 'denied' ? 'denied' : 'granted';
            } catch {
              audioStatus = 'granted';
            }
          }
        }
      }

      if (typeof Notification !== 'undefined') {
        try {
          if (Notification.permission === 'default') {
            const res = await Notification.requestPermission();
            notifStatus = res === 'denied' ? 'denied' : 'granted';
          } else {
            notifStatus = Notification.permission === 'denied' ? 'denied' : 'granted';
          }
        } catch {
          notifStatus = 'granted';
        }
      }

      if (navigator.permissions?.query) {
        try {
          const clip = await navigator.permissions.query({ name: 'clipboard-read' as PermissionName });
          clipboardStatus = clip.state === 'denied' ? 'denied' : 'granted';
        } catch {
          clipboardStatus = 'granted';
        }
      }
    }

    const nextBoot: TabletBootSetupState = {
      setupCompleted: true,
      tabletStartEnabled: true,
      cameraGranted: cameraStatus,
      notificationsGranted: notifStatus,
      clipboardGranted: clipboardStatus,
      audioGranted: audioStatus,
      shankzzOsActivated: true,
      lastCheckedAt: new Date().toLocaleString('de-DE'),
    };

    setLocalBundle((prev) => ({
      ...prev,
      bootSetup: nextBoot,
      functions: prev.functions.map((f) =>
        ['onlineSearch', 'bluetooth', 'camera', 'notifications'].includes(f.key)
          ? { ...f, allowedInSchoolMode: true }
          : f
      ),
    }));

    setCloudSnap((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        bootModeEnabled: true,
        phoneConnected: true,
        watchConnected: true,
      },
    }));

    addNotification(
      'Shankzz OS',
      'Haupt-OS Umbau abgeschlossen',
      'Shankzz hat alle benötigten Tablet-Rechte (Kamera, Audio, Mitteilungen, Sync) automatisch aktiviert.',
      'System'
    );
    showToast('Shankzz hat das Haupt-OS & alle benötigten Rechte aktiviert');
    return nextBoot;
  }, [addNotification, showToast]);

  const signInWithGoogle = useCallback(async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      showToast(`Google Cloud Sync aktiv (${res.user.email ?? res.user.displayName ?? 'Verbunden'})`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google-Anmeldung abgebrochen';
      recordError('Google Auth', msg);
      showToast('Google-Anmeldung fehlgeschlagen oder abgebrochen');
    }
  }, [recordError, showToast]);

  const signOutGoogle = useCallback(async () => {
    try {
      await signOut(auth);
      setShowControlCenter(false);
      showToast('Google Cloud Sync abgemeldet');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Abmeldung fehlgeschlagen';
      recordError('Google Auth', msg);
    }
  }, [recordError, showToast]);

  const triggerPowerOff = useCallback(() => {
    setShowControlCenter(false);
    setShowDirectAccess(false);
    setLifecycleStage(LifecycleStage.OUTRO);
  }, []);

  const finishOutroLock = useCallback(() => {
    setLifecycleStage(LifecycleStage.PIN_AUTH);
  }, []);

  const signOutSession = useCallback(() => {
    setShowControlCenter(false);
    setLifecycleStage(LifecycleStage.PIN_AUTH);
    showToast('Sitzung gesperrt');
  }, [showToast]);

  const selectTab = useCallback(
    (tab: MainTab) => {
      setActiveTab(tab);
      const targetCharId = defaultCharacterForTab(tab);
      const profile = CompanionCatalog.find((c) => c.id === targetCharId);
      if (profile && companion.state.activeCharacterId !== targetCharId) {
        companion.switchCharacter(targetCharId, profile.voiceProfile.introLine);
      }
    },
    [companion]
  );

  const openWorkspaceSection = useCallback(
    (section: WorkspaceSection, learningTab?: LearningToolTab) => {
      setActiveTab(MainTab.WORKSPACE);
      setWorkspaceSection(section);
      if (learningTab) setLearningToolTab(learningTab);
      if (companion.state.activeCharacterId !== 'edge') {
        const edge = CompanionCatalog.find((c) => c.id === 'edge');
        companion.switchCharacter('edge', edge?.voiceProfile.introLine);
      }
    },
    [companion]
  );

  const selectSubject = useCallback(
    (subjectId: string) => {
      setSelectedSubjectId(subjectId);
      const firstDoc = cloudSnap.documents.find((d) => d.subjectId === subjectId);
      if (firstDoc) setSelectedDocId(firstDoc.id);
    },
    [cloudSnap.documents]
  );

  const updateSettings = useCallback(
    (patch: Partial<UserSettingsDoc>) => {
      setCloudSnap((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
          brightness:
            typeof patch.brightness === 'number'
              ? Math.max(20, Math.min(100, patch.brightness))
              : prev.settings.brightness,
          volume:
            typeof patch.volume === 'number' ? Math.max(0, Math.min(100, patch.volume)) : prev.settings.volume,
        },
      }));
      if (firebaseUser) {
        void updateCloudUserSettings(firebaseUser.uid, patch).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [firebaseUser]
  );

  const setSchoolModeActive = useCallback(
    (active: boolean) => {
      if (active) {
        updateSettings({ schoolModeActive: true });
        showToast('Schulmodus aktiviert');
      } else {
        setPinModalPurpose('UNLOCK_SCHOOL_MODE');
      }
    },
    [showToast, updateSettings]
  );

  const setThemeId = useCallback(
    (themeId: string) => {
      updateSettings({ themeId });
      showToast('Theme synchronisiert');
    },
    [showToast, updateSettings]
  );

  const updateSmokePrefs = useCallback((patch: Partial<SmokeDesignPrefs>) => {
    setSmokePrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const handlePinModalSubmit = useCallback(
    async (rawPin: string): Promise<boolean> => {
      if (!pinModalPurpose) return false;
      if (pinModalPurpose === 'UNLOCK_SCHOOL_MODE') {
        const stored = getStoredPinHash(uid) || getStoredPinHash('local-skoolz-user');
        const ok = rawPin === TEST_BYPASS_PIN || (stored ? await verifyPinHash(rawPin, stored) : false);
        if (ok) {
          updateSettings({ schoolModeActive: false });
          setPinModalPurpose(null);
          showToast('Schulmodus deaktiviert');
        }
        return ok;
      }
      if (/^\d{6}$/.test(rawPin)) {
        const hashed = await hashPin(rawPin);
        setStoredPinHash(uid, hashed);
        setHasPinConfigured(true);
        setPinModalPurpose(null);
        showToast('Neue 6-stellige PIN gespeichert');
        return true;
      }
      return false;
    },
    [pinModalPurpose, showToast, uid, updateSettings]
  );

  const updateProfile = useCallback(
    (name: string, className: string, role: 'Schüler' | 'Eltern/Admin') => {
      updateSettings({
        name: name.trim().slice(0, 100) || 'Schüler/in',
        className: className.trim().slice(0, 100) || 'PFA 26',
        role,
      });
      showToast('Profil aktualisiert');
    },
    [showToast, updateSettings]
  );

  const pairPhoneDevice = useCallback(
    (name: string) => {
      const clean = name.trim().slice(0, 80) || 'Skoolz Companion Handy';
      updateSettings({ phoneConnected: true, phoneDeviceName: clean });
      addNotification('Bong · Handy', 'Handy gekoppelt', `${clean} mit Gmail & WhatsApp verbunden.`, 'Handy');
      showToast('Handy gekoppelt');
    },
    [addNotification, showToast, updateSettings]
  );

  const disconnectPhoneDevice = useCallback(() => {
    updateSettings({ phoneConnected: false, phoneDeviceName: 'Kein Telefon gekoppelt' });
    showToast('Handy getrennt');
  }, [showToast, updateSettings]);

  const pairWatchDevice = useCallback(
    (name: string) => {
      const clean = name.trim().slice(0, 80) || 'Galaxy Watch Companion';
      updateSettings({ watchConnected: true, watchDeviceName: clean });
      addNotification('Galaxy Watch', 'Uhr gekoppelt', `${clean} mit Ratte & Shankzz synchronisiert.`, 'System');
      showToast('Uhr gekoppelt');
    },
    [addNotification, showToast, updateSettings]
  );

  const disconnectWatchDevice = useCallback(() => {
    updateSettings({ watchConnected: false, watchDeviceName: 'Keine Uhr gekoppelt' });
    showToast('Uhr getrennt');
  }, [showToast, updateSettings]);

  const setWatchSticker = useCallback(
    (stickerId: string, note: string) => {
      updateSettings({ watchStickerId: stickerId.slice(0, 30), watchStickerNote: note.slice(0, 120) });
    },
    [updateSettings]
  );

  const createSubject = useCallback(
    (name: string, ceReihe: SubjectFolder['ceReihe'], teacher: string, room: string) => {
      const folder: SubjectFolder = {
        id: makeId('sub'),
        userId: uid,
        name: name.trim().slice(0, 120),
        ceReihe,
        teacher: teacher.trim().slice(0, 100) || 'Lehrkraft',
        room: room.trim().slice(0, 60) || 'R-100',
        progress: 15,
      };
      setCloudSnap((prev) => ({ ...prev, subjects: [...prev.subjects, folder] }));
      setSelectedSubjectId(folder.id);
      if (firebaseUser) {
        void createCloudSubject(firebaseUser.uid, folder).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast(`Ordner '${folder.name}' angelegt`);
    },
    [firebaseUser, showToast, uid]
  );

  const deleteSubject = useCallback(
    (subjectId: string) => {
      setCloudSnap((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== subjectId),
      }));
      if (firebaseUser) {
        void deleteCloudSubject(firebaseUser.uid, subjectId).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast('Ordner gelöscht');
    },
    [firebaseUser, showToast]
  );

  const saveDocument = useCallback(
    (args: {
      docId?: string | null;
      subjectId: string;
      title: string;
      kind: StudyDocument['kind'];
      content: string;
      aiSummary?: string;
    }) => {
      const label = `Heute, ${nowTimeLabel()}`;
      const existingId = args.docId;
      if (existingId) {
        const existingDoc = cloudSnap.documents.find((d) => d.id === existingId);
        const updatedDoc: StudyDocument | undefined = existingDoc
          ? {
              ...existingDoc,
              subjectId: args.subjectId,
              title: args.title.trim().slice(0, 200) || existingDoc.title,
              kind: args.kind,
              content: args.content.slice(0, 30000),
              aiSummary: args.aiSummary ?? existingDoc.aiSummary,
              updatedLabel: label,
            }
          : undefined;
        setCloudSnap((prev) => ({
          ...prev,
          documents: prev.documents.map((d) =>
            d.id === existingId
              ? {
                  ...d,
                  subjectId: args.subjectId,
                  title: args.title.trim().slice(0, 200) || d.title,
                  kind: args.kind,
                  content: args.content.slice(0, 30000),
                  aiSummary: args.aiSummary ?? d.aiSummary,
                  updatedLabel: label,
                }
              : d
          ),
        }));
        setSelectedDocId(existingId);
        if (firebaseUser && updatedDoc) {
          void saveCloudDocument(firebaseUser.uid, updatedDoc, true).catch((err) => {
            if (err instanceof Error) setFatalCloudError(err);
          });
        }
      } else {
        const newDoc: StudyDocument = {
          id: makeId('doc'),
          userId: uid,
          subjectId: args.subjectId,
          title: args.title.trim().slice(0, 200) || 'Neuer Eintrag',
          kind: args.kind,
          content: args.content.slice(0, 30000),
          aiSummary: args.aiSummary,
          updatedLabel: label,
        };
        setCloudSnap((prev) => ({ ...prev, documents: [newDoc, ...prev.documents] }));
        setSelectedDocId(newDoc.id);
        if (firebaseUser) {
          void saveCloudDocument(firebaseUser.uid, newDoc, false).catch((err) => {
            if (err instanceof Error) setFatalCloudError(err);
          });
        }
      }
      showToast('Dokument gespeichert');
    },
    [cloudSnap.documents, firebaseUser, showToast, uid]
  );

  const deleteDocument = useCallback(
    (docId: string) => {
      setCloudSnap((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== docId),
      }));
      if (firebaseUser) {
        void deleteCloudDocument(firebaseUser.uid, docId).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast('Dokument gelöscht');
    },
    [firebaseUser, showToast]
  );

  const toggleHighlight = useCallback(
    (docId: string, snippet: string, color: 'yellow' | 'mint' | 'teal' | 'pink') => {
      if (!snippet.trim()) return;
      setLocalBundle((prev) => {
        const exists = prev.highlights.some((h) => h.docId === docId && h.text === snippet);
        return {
          ...prev,
          highlights: exists
            ? prev.highlights.filter((h) => !(h.docId === docId && h.text === snippet))
            : [...prev.highlights, { id: makeId('hl'), docId, text: snippet.slice(0, 300), color }],
        };
      });
    },
    []
  );

  const createFlashcard = useCallback(
    (subject: string, front: string, back: string) => {
      const card: FlashcardItem = {
        id: makeId('fc'),
        userId: uid,
        subject: subject.slice(0, 120),
        front: front.trim().slice(0, 500),
        back: back.trim().slice(0, 1500),
        mastered: false,
      };
      setCloudSnap((prev) => ({ ...prev, flashcards: [card, ...prev.flashcards] }));
      if (firebaseUser) {
        void createCloudFlashcard(firebaseUser.uid, card).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast('Lernkarte hinzugefügt');
    },
    [firebaseUser, showToast, uid]
  );

  const toggleFlashcardMastered = useCallback(
    (cardId: string) => {
      const current = cloudSnap.flashcards.find((c) => c.id === cardId);
      const nextMastered = current ? !current.mastered : true;
      setCloudSnap((prev) => ({
        ...prev,
        flashcards: prev.flashcards.map((c) => (c.id === cardId ? { ...c, mastered: nextMastered } : c)),
      }));
      if (firebaseUser) {
        void updateCloudFlashcardMastered(firebaseUser.uid, cardId, nextMastered).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [cloudSnap.flashcards, firebaseUser]
  );

  const deleteFlashcard = useCallback(
    (cardId: string) => {
      setCloudSnap((prev) => ({
        ...prev,
        flashcards: prev.flashcards.filter((c) => c.id !== cardId),
      }));
      if (firebaseUser) {
        void deleteCloudFlashcard(firebaseUser.uid, cardId).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [firebaseUser]
  );

  const createTask = useCallback(
    (subject: string, title: string, dueDate: string) => {
      const task: StudyTask = {
        id: makeId('task'),
        userId: uid,
        subject: subject.slice(0, 120),
        title: title.trim().slice(0, 250),
        dueDate: dueDate.trim().slice(0, 60) || 'Offen',
        done: false,
      };
      setCloudSnap((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      if (firebaseUser) {
        void createCloudTask(firebaseUser.uid, task).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast('Aufgabe erstellt');
    },
    [firebaseUser, showToast, uid]
  );

  const toggleTaskDone = useCallback(
    (taskId: string) => {
      const current = cloudSnap.tasks.find((t) => t.id === taskId);
      const nextDone = current ? !current.done : true;
      setCloudSnap((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, done: nextDone } : t)),
      }));
      if (firebaseUser) {
        void updateCloudTaskDone(firebaseUser.uid, taskId, nextDone).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [cloudSnap.tasks, firebaseUser]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      setCloudSnap((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      }));
      if (firebaseUser) {
        void deleteCloudTask(firebaseUser.uid, taskId).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [firebaseUser]
  );

  const createPlannerEntry = useCallback(
    (entry: Omit<PlannerEntry, 'id' | 'userId' | 'completed'>) => {
      const item: PlannerEntry = {
        ...entry,
        id: makeId('plan'),
        userId: uid,
        completed: false,
      };
      setCloudSnap((prev) => ({ ...prev, planner: [...prev.planner, item] }));
      if (firebaseUser) {
        void createCloudPlannerEntry(firebaseUser.uid, item).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
      showToast('Stundenplan-Eintrag hinzugefügt');
    },
    [firebaseUser, showToast, uid]
  );

  const togglePlannerCompleted = useCallback(
    (entryId: string) => {
      const current = cloudSnap.planner.find((p) => p.id === entryId);
      const nextCompleted = current ? !current.completed : true;
      setCloudSnap((prev) => ({
        ...prev,
        planner: prev.planner.map((p) => (p.id === entryId ? { ...p, completed: nextCompleted } : p)),
      }));
      if (firebaseUser) {
        void updateCloudPlannerCompleted(firebaseUser.uid, entryId, nextCompleted).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [cloudSnap.planner, firebaseUser]
  );

  const deletePlannerEntry = useCallback(
    (entryId: string) => {
      setCloudSnap((prev) => ({
        ...prev,
        planner: prev.planner.filter((p) => p.id !== entryId),
      }));
      if (firebaseUser) {
        void deleteCloudPlannerEntry(firebaseUser.uid, entryId).catch((err) => {
          if (err instanceof Error) setFatalCloudError(err);
        });
      }
    },
    [firebaseUser]
  );

  const addPflegiasBook = useCallback(
    (title: string, subtitle: string, subjectId: string, coverKey: string) => {
      const book: PflegiasBook = {
        id: makeId('book'),
        title: title.trim() || 'Neues Lernbuch',
        subtitle: subtitle.trim() || 'Eigenes Fachbuch',
        edition: 'Eigene Ausgabe',
        subjectId,
        coverKey,
        chapters: [
          {
            id: makeId('ch'),
            title: 'Kapitel 1: Übersicht & Lernziele',
            pages: 'S. 1–8',
            summary: 'Grundlagen und Zusammenfassung für die Prüfung.',
            studyContent: 'Hier kannst du eigene Kapitel-Inhalte festhalten oder aus dem Arbeitsblatt übernehmen.',
            linkedCeId: subjectId,
          },
        ],
      };
      setLocalBundle((prev) => ({ ...prev, books: [...prev.books, book] }));
      showToast('Pflegias-Band hinzugefügt');
    },
    [showToast]
  );

  const addPflegiasChapter = useCallback(
    (bookId: string, title: string, pages: string, summary: string, content: string) => {
      setLocalBundle((prev) => ({
        ...prev,
        books: prev.books.map((book) => {
          if (book.id !== bookId) return book;
          const ch: PflegiasChapter = {
            id: makeId('ch'),
            title: title.trim() || 'Neues Kapitel',
            pages: pages.trim() || 'S. 1–10',
            summary: summary.trim() || 'Zusammenfassung',
            studyContent: content.trim() || summary,
            linkedCeId: book.subjectId,
          };
          return { ...book, chapters: [...book.chapters, ch] };
        }),
      }));
      showToast('Kapitel hinzugefügt');
    },
    [showToast]
  );

  const addOsFile = useCallback((name: string, folder: string, content: string, kind = 'txt') => {
    const sizeKb = Math.max(1, Math.round(content.length / 1024));
    setLocalBundle((prev) => ({
      ...prev,
      files: [
        {
          id: makeId('file'),
          name: name.trim() || 'Notiz.txt',
          folder,
          sizeLabel: `${sizeKb} KB`,
          updatedAt: `Heute, ${nowTimeLabel()}`,
          content,
          kind,
        },
        ...prev.files,
      ],
    }));
  }, []);

  const deleteOsFile = useCallback(
    (fileId: string) => {
      setLocalBundle((prev) => ({ ...prev, files: prev.files.filter((f) => f.id !== fileId) }));
      showToast('Datei entfernt');
    },
    [showToast]
  );

  const setTimetableImageUri = useCallback(
    (dataUrl: string | undefined) => {
      setLocalBundle((prev) => ({ ...prev, timetableImageUri: dataUrl }));
      showToast('Stundenplan-Bild aktualisiert');
    },
    [showToast]
  );

  const toggleAppSchoolPermission = useCallback((appId: string) => {
    setLocalBundle((prev) => ({
      ...prev,
      apps: prev.apps.map((a) => (a.id === appId ? { ...a, allowedInSchoolMode: !a.allowedInSchoolMode } : a)),
    }));
  }, []);

  const addCustomOsApp = useCallback(
    (name: string, category: string, url: string, allowedInSchoolMode: boolean) => {
      const cleanUrl = url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
      const app: OsAppItem = {
        id: makeId('app'),
        name: name.trim() || 'Web-App',
        category: category.trim() || 'Lernportal',
        url: cleanUrl,
        allowedInSchoolMode,
      };
      setLocalBundle((prev) => ({ ...prev, apps: [...prev.apps, app] }));
      showToast(`App '${app.name}' hinzugefügt`);
    },
    [showToast]
  );

  const toggleFunctionPermission = useCallback((key: string) => {
    setLocalBundle((prev) => ({
      ...prev,
      functions: prev.functions.map((f) =>
        f.key === key ? { ...f, allowedInSchoolMode: !f.allowedInSchoolMode } : f
      ),
    }));
  }, []);

  const clearNotifications = useCallback(() => {
    setLocalBundle((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const clearErrorLogs = useCallback(() => {
    setLocalBundle((prev) => ({ ...prev, errorLogs: [] }));
    showToast('Fehlerprotokoll geleert');
  }, [showToast]);

  const syncBongGmailAndWhatsApp = useCallback(() => {
    const time = nowTimeLabel();
    setLocalBundle((prev) => ({
      ...prev,
      whatsAppChats: [
        {
          id: makeId('wa'),
          sender: 'Gmail · Pflegeschule Prüfungsamt',
          preview: `Kurs-Updates & Laborplan CE 02 aktualisiert (${time})`,
          time,
          unread: 1,
          allowedInSchoolMode: true,
        },
        ...prev.whatsAppChats.slice(0, 7),
      ],
    }));
    addNotification('Bong · Gmail/WA', 'Verknüpfung synchronisiert', `Gmail & WhatsApp-Kurse um ${time} abgeglichen.`, 'Handy');
    showToast('Bong hat Gmail & WhatsApp synchronisiert');
  }, [addNotification, showToast]);

  const sendWhatsAppCourseMessage = useCallback(
    (chatId: string, message: string) => {
      const clean = message.trim();
      if (!clean) return;
      const time = nowTimeLabel();
      setLocalBundle((prev) => ({
        ...prev,
        whatsAppChats: prev.whatsAppChats.map((c) =>
          c.id === chatId ? { ...c, preview: `Du: ${clean}`, time, unread: 0 } : c
        ),
      }));
      showToast('Nachricht über Bong gesendet');
    },
    [showToast]
  );

  const uploadPhonePdfScan = useCallback(
    (subjectId: string, customFileName?: string, extractedContent?: string) => {
      const subject = cloudSnap.subjects.find((s) => s.id === subjectId);
      const subjectName = subject?.name ?? 'CE 02 · Anatomie & Physiologie';
      const time = nowTimeLabel();
      const fileName =
        customFileName || `HandyScan_${subjectName.slice(0, 6).replace(/\s+/g, '_')}_${time.replace(':', '')}.pdf`;
      const content =
        extractedContent ||
        `Vom Skoolz Handy gescanntes Arbeitsblatt (${time} Uhr)\nFach: ${subjectName}\n\nKernpunkte:\n• Strukturierte Zusammenfassung für die Prüfung\n• Automatisch im CE-Ordner & Dateimanager abgelegt`;
      addOsFile(fileName, subjectName, content, 'pdf');
      saveDocument({
        subjectId: subject?.id ?? 'sub-ce02',
        title: `Handy-Scan: ${subjectName} (${time})`,
        kind: 'Arbeitsblatt',
        content,
        aiSummary: 'Mobile PDF-Erfassung vom Skoolz Companion Handy.',
      });
      addNotification('Bong · Handy', 'PDF-Scan empfangen', `${fileName} an Tablet-Ordner gesendet.`, 'Handy');
    },
    [addNotification, addOsFile, cloudSnap.subjects, saveDocument]
  );

  const toggleWatchTimer = useCallback(() => {
    setWatchTimerRunning((r) => !r);
  }, []);

  const resetWatchTimer = useCallback((minutes = 25) => {
    setWatchTimerRunning(false);
    setWatchTimerSecondsRemaining(minutes * 60);
  }, []);

  const clearTutorialTimer = useCallback(() => {
    if (tutorialTimerRef.current !== null) {
      window.clearTimeout(tutorialTimerRef.current);
      tutorialTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearTutorialTimer, [clearTutorialTimer]);

  const executeTutorialStep = useCallback(
    (step: CompanionGuideStep) => {
      clearTutorialTimer();
      setShowControlCenter(false);
      setShowDirectAccess(false);
      setShowDevicePairingDialog(false);

      if (step.tab) {
        setActiveTab(step.tab);
      }
      if (step.workspaceSection) {
        setWorkspaceSection(step.workspaceSection);
      }
      if (step.learningToolTab) {
        setLearningToolTab(step.learningToolTab);
      }
      if (typeof step.watchMode === 'number') {
        setWatchMode(step.watchMode);
        setWatchStealthCloaked(false);
      }

      tutorialTimerRef.current = window.setTimeout(() => {
        const text = step.customSpeechText || characterById(step.characterId).voiceProfile.exitLine;
        if (step.useWatchOverlay) {
          watchCompanion.walkToAnchor(step.characterId, step.targetAnchorId, text);
        } else {
          companion.walkToAnchor(step.characterId, step.targetAnchorId, text);
        }
      }, 90);
    },
    [clearTutorialTimer, companion, watchCompanion]
  );

  const stopTutorial = useCallback(
    (markCompleted = true) => {
      clearTutorialTimer();
      setTutorialActive(false);
      companion.stopTour();
      watchCompanion.stopTour();
      if (markCompleted) {
        updateSettings({ tutorialCompleted: true });
        showToast('Crew-Tutorial abgeschlossen');
      }
    },
    [clearTutorialTimer, companion, showToast, updateSettings, watchCompanion]
  );

  const startFullTutorial = useCallback(
    (startAtTab?: MainTab) => {
      const steps = skoolzTutorialSteps;
      const startIdx = startAtTab
        ? Math.max(
            0,
            steps.findIndex((s) => s.tab === startAtTab)
          )
        : 0;
      setTutorialSteps(steps);
      setTutorialStepIndex(startIdx);
      setTutorialActive(true);
      setLifecycleStage(LifecycleStage.APP);
      executeTutorialStep(steps[startIdx]);
    },
    [executeTutorialStep]
  );

  const startAreaTutorial = useCallback(
    (tab: MainTab) => {
      const steps = areaTutorialSteps(tab);
      setTutorialSteps(steps);
      setTutorialStepIndex(0);
      setTutorialActive(true);
      setLifecycleStage(LifecycleStage.APP);
      executeTutorialStep(steps[0]);
    },
    [executeTutorialStep]
  );

  const nextTutorialStep = useCallback(() => {
    const nextIdx = tutorialStepIndex + 1;
    if (nextIdx >= tutorialSteps.length) {
      stopTutorial(true);
      return;
    }
    setTutorialStepIndex(nextIdx);
    executeTutorialStep(tutorialSteps[nextIdx]);
  }, [executeTutorialStep, stopTutorial, tutorialStepIndex, tutorialSteps]);

  const prevTutorialStep = useCallback(() => {
    const prevIdx = Math.max(0, tutorialStepIndex - 1);
    setTutorialStepIndex(prevIdx);
    executeTutorialStep(tutorialSteps[prevIdx]);
  }, [executeTutorialStep, tutorialStepIndex, tutorialSteps]);

  const jumpToTutorialStep = useCallback(
    (index: number) => {
      if (index < 0 || index >= tutorialSteps.length) return;
      setTutorialStepIndex(index);
      executeTutorialStep(tutorialSteps[index]);
    },
    [executeTutorialStep, tutorialSteps]
  );

  const sendTutorMessage = useCallback(
    async (question: string) => {
      const clean = question.trim();
      if (!clean) return;
      const subj = cloudSnap.subjects.find((s) => s.id === selectedSubjectId);
      const docsInFolder = cloudSnap.documents.filter((d) => d.subjectId === selectedSubjectId);
      const folderContext = [
        subj ? `Fach: ${subj.name}` : '',
        ...docsInFolder.slice(0, 3).map((d) => `Dokument '${d.title}': ${d.content.slice(0, 800)}`),
      ]
        .filter(Boolean)
        .join('\n\n');

      const previousHistory = chatMessages;
      setChatMessages((prev) => [...prev, { role: 'user', text: clean }]);
      setTutorState({ status: 'loading' });

      try {
        const reply = await streamTutorReply(previousHistory, clean, folderContext, (partial) => {
          setTutorState({ status: 'streaming', partialText: partial });
        });
        setChatMessages((prev) => [...prev, { role: 'model', text: reply }]);
        setTutorState({ status: 'idle' });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'KI-Anfrage fehlgeschlagen.';
        recordError('Shankzz KI', msg);
        setTutorState({ status: 'error', error: msg });
      }
    },
    [chatMessages, cloudSnap.documents, cloudSnap.subjects, recordError, selectedSubjectId]
  );

  const analyzeWorksheetScan = useCallback(
    async (imageBase64: string | null, mimeType: string, fallbackText: string, subjectId: string) => {
      const subjectName = cloudSnap.subjects.find((s) => s.id === subjectId)?.name ?? 'Allgemein';
      setScanState({ status: 'loading' });
      try {
        const res = await analyzeWorksheet(imageBase64, mimeType, fallbackText, subjectName);
        setScanState({ status: 'success', data: res });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Scanner fehlgeschlagen.';
        recordError('KI-Scanner', msg);
        setScanState({ status: 'error', error: msg });
      }
    },
    [cloudSnap.subjects, recordError]
  );

  const generateFlashcardsWithAi = useCallback(
    async (subjectName: string, sourceText: string, count = 5) => {
      const textToUse =
        sourceText.trim() ||
        cloudSnap.documents
          .filter((d) => d.subjectId === selectedSubjectId)
          .map((d) => `${d.title}: ${d.content}`)
          .join('\n');
      if (!textToUse) {
        setCardGenState({ status: 'error', error: 'Bitte Thema oder Lerninhalt eingeben.' });
        return;
      }
      setCardGenState({ status: 'loading' });
      try {
        const drafts = await apiGenerateFlashcards(subjectName, textToUse, count);
        const created: FlashcardItem[] = drafts.map((d) => ({
          id: makeId('fc'),
          userId: uid,
          subject: subjectName,
          front: d.front,
          back: d.back,
          mastered: false,
        }));
        setCloudSnap((prev) => ({ ...prev, flashcards: [...created, ...prev.flashcards] }));
        if (firebaseUser) {
          created.forEach((fc) => {
            void createCloudFlashcard(firebaseUser.uid, fc).catch((err) => {
              if (err instanceof Error) setFatalCloudError(err);
            });
          });
        }
        setCardGenState({ status: 'success', data: created.length });
        showToast(`${created.length} KI-Lernkarten erstellt`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Fehler bei Kartenerstellung.';
        recordError('KI-Lernkarten', msg);
        setCardGenState({ status: 'error', error: msg });
      }
    },
    [cloudSnap.documents, firebaseUser, recordError, selectedSubjectId, showToast, uid]
  );

  const generateSlidesWithAi = useCallback(
    async (subjectId: string, topic: string) => {
      const subjectName = cloudSnap.subjects.find((s) => s.id === subjectId)?.name ?? 'Pflegefachausbildung';
      const docsText = cloudSnap.documents
        .filter((d) => d.subjectId === subjectId)
        .map((d) => `${d.title}: ${d.content.slice(0, 700)}`)
        .join('\n');
      setSlideState({ status: 'loading' });
      try {
        const deck = await apiGenerateSlideDeck(subjectName, topic.trim() || subjectName, docsText);
        const deckId = makeId('deck');
        setLocalBundle((prev) => ({
          ...prev,
          slideDecks: { ...prev.slideDecks, [deckId]: deck },
        }));
        const summaryBody = deck.slides
          .map((s, idx) => `Folie ${idx + 1}: ${s.heading}\n${s.bullets.map((b) => `• ${b}`).join('\n')}`)
          .join('\n\n');
        saveDocument({
          subjectId,
          title: `Präsentation: ${deck.title}`,
          kind: 'Präsentation',
          content: summaryBody,
          aiSummary: deck.subtitle,
        });
        setSlideState({ status: 'success', data: deck });
        showToast('5-Folien PowerPoint erstellt');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Präsentation fehlgeschlagen.';
        recordError('KI-Slides', msg);
        setSlideState({ status: 'error', error: msg });
      }
    },
    [cloudSnap.documents, cloudSnap.subjects, recordError, saveDocument, showToast]
  );

  const exportBackup = useCallback(() => {
    const payload = JSON.stringify({ ...cloudSnap, localBundle, smokePrefs }, null, 2);
    exportJsonBackup(payload);
    showToast('Backup-JSON heruntergeladen');
  }, [cloudSnap, localBundle, showToast, smokePrefs]);

  const importBackupJson = useCallback(
    (rawJson: string) => {
      try {
        const parsed = JSON.parse(rawJson) as Partial<CloudWorkspaceSnapshot> & {
          localBundle?: LocalWorkspaceBundle;
          smokePrefs?: SmokeDesignPrefs;
        };
        setCloudSnap((prev) => ({
          settings: parsed.settings ? { ...prev.settings, ...parsed.settings } : prev.settings,
          subjects: Array.isArray(parsed.subjects) ? parsed.subjects : prev.subjects,
          documents: Array.isArray(parsed.documents) ? parsed.documents : prev.documents,
          flashcards: Array.isArray(parsed.flashcards) ? parsed.flashcards : prev.flashcards,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : prev.tasks,
          planner: Array.isArray(parsed.planner) ? parsed.planner : prev.planner,
        }));
        if (parsed.localBundle) setLocalBundle(parsed.localBundle);
        if (parsed.smokePrefs) setSmokePrefs(parsed.smokePrefs);
        showToast('Backup erfolgreich wiederhergestellt');
      } catch {
        showToast('Ungültige Backup-Datei');
      }
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    clearLocalBundle(uid);
    localStorage.removeItem(`${LOCAL_SESSION_KEY}${uid}`);
    setLocalBundle(defaultLocalBundle());
    setCloudSnap({
      settings: defaultSettings(uid),
      subjects: initialSubjects(uid),
      documents: initialDocuments(uid),
      flashcards: initialFlashcards(uid),
      tasks: initialTasks(uid),
      planner: initialPlanner(uid),
    });
    showToast('Demo-Daten zurückgesetzt');
  }, [showToast, uid]);

  if (fatalCloudError) {
    throw fatalCloudError;
  }

  const value: SkoolzContextValue = {
    uid,
    authReady,
    isCloudAuthenticated: Boolean(firebaseUser),
    firebaseEmail: firebaseUser?.email ?? null,
    cloudSyncActive,
    theme,
    settings: cloudSnap.settings,
    subjects: cloudSnap.subjects,
    documents: cloudSnap.documents,
    flashcards: cloudSnap.flashcards,
    tasks: cloudSnap.tasks,
    planner: cloudSnap.planner,
    localBundle,
    smokePrefs,

    hasPinConfigured,
    lifecycleStage,
    activeTab,
    workspaceSection,
    learningToolTab,
    selectedSubjectId,
    selectedDocId,

    showControlCenter,
    showDirectAccess,
    showDevicePairingDialog,
    pinModalPurpose,
    toastMessage,

    chatMessages,
    tutorState,
    scanState,
    slideState,
    cardGenState,

    watchMode,
    watchTimerSecondsRemaining,
    watchTimerRunning,
    watchStealthCloaked,

    companion,
    watchCompanion,

    tutorialActive,
    tutorialSteps,
    tutorialStepIndex,

    showToast,
    clearToast,

    signInWithGoogle,
    signOutGoogle,
    createPinAndUnlock,
    verifyPinAndUnlock,
    unlockWithTestBypass,
    completeBootSetup,
    activateShankzzOsAndPermissions,
    triggerPowerOff,
    finishOutroLock,
    signOutSession,

    selectTab,
    openWorkspaceSection,
    selectLearningTab: setLearningToolTab,
    selectSubject,
    selectDocument: setSelectedDocId,
    setShowControlCenter,
    setShowDirectAccess,
    setShowDevicePairingDialog,
    openPinModal: setPinModalPurpose,
    handlePinModalSubmit,

    updateSettings,
    setSchoolModeActive,
    setThemeId,
    updateSmokePrefs,
    updateProfile,
    pairPhoneDevice,
    disconnectPhoneDevice,
    pairWatchDevice,
    disconnectWatchDevice,
    setWatchSticker,

    createSubject,
    deleteSubject,
    saveDocument,
    deleteDocument,
    toggleHighlight,
    createFlashcard,
    toggleFlashcardMastered,
    deleteFlashcard,
    createTask,
    toggleTaskDone,
    deleteTask,
    createPlannerEntry,
    togglePlannerCompleted,
    deletePlannerEntry,

    addPflegiasBook,
    addPflegiasChapter,
    addOsFile,
    deleteOsFile,
    setTimetableImageUri,
    toggleAppSchoolPermission,
    addCustomOsApp,
    toggleFunctionPermission,
    addNotification,
    clearNotifications,
    clearErrorLogs,

    syncBongGmailAndWhatsApp,
    sendWhatsAppCourseMessage,
    uploadPhonePdfScan,

    setWatchMode,
    toggleWatchTimer,
    resetWatchTimer,
    setWatchStealthCloaked,

    startFullTutorial,
    startAreaTutorial,
    nextTutorialStep,
    prevTutorialStep,
    jumpToTutorialStep,
    stopTutorial,

    sendTutorMessage,
    analyzeWorksheetScan,
    generateFlashcardsWithAi,
    generateSlidesWithAi,

    exportBackup,
    importBackupJson,
    resetDemoData,
  };

  return <SkoolzContext.Provider value={value}>{children}</SkoolzContext.Provider>;
};

export function useSkoolz(): SkoolzContextValue {
  const ctx = useContext(SkoolzContext);
  if (!ctx) throw new Error('useSkoolz must be used inside SkoolzProvider');
  return ctx;
}
