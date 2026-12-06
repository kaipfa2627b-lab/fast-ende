const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} = require("@firebase/rules-unit-testing");
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");

let testEnv;
const PROJECT_ID = process.env.GCP_PROJECT || "demo-no-project";
const ALICE_UID = "alice_uid_123";
const BOB_UID = "bob_uid_456";

const [emulatorHost, emulatorPortStr] = (process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8085").split(":");
const emulatorPort = parseInt(emulatorPortStr, 10);

before(async () => {
  const rules = fs.readFileSync("./firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules,
      host: emulatorHost,
      port: emulatorPort,
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

beforeEach(async () => {
  if (testEnv) {
    await testEnv.clearFirestore();
  }
});

function makeSettings(uid, now) {
  return {
    userId: uid,
    name: "Schüler/in",
    email: "schueler@skoolz.local",
    className: "PFA 26",
    role: "Schüler",
    themeId: "graphite-copper",
    schoolModeActive: true,
    brightness: 100,
    volume: 85,
    introStyle: "hauptschule",
    tutorialCompleted: false,
    tutorialAudioMode: "sound",
    bootModeEnabled: true,
    watchStickerId: "ratte",
    watchStickerNote: "Lernfokus",
    phoneConnected: false,
    phoneDeviceName: "Kein Telefon gekoppelt",
    watchConnected: false,
    watchDeviceName: "Keine Uhr gekoppelt",
    createdAt: now,
    updatedAt: now,
  };
}

test("Unauthenticated user: cannot read or write any user document or subcollection", async () => {
  const unauthDb = testEnv.unauthenticatedContext().firestore();
  const now = new Date(Date.now() - 1000);

  await assertFails(unauthDb.collection("users").doc(ALICE_UID).get());
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).set(makeSettings(ALICE_UID, now)));
  await assertFails(unauthDb.collection("users").doc(ALICE_UID).collection("subjects").get());
  await assertFails(
    unauthDb.collection("users").doc(ALICE_UID).collection("tasks").doc("t1").set({
      userId: ALICE_UID,
      subject: "CE 01",
      title: "Test",
      dueDate: "Morgen",
      done: false,
      createdAt: now,
      updatedAt: now,
    })
  );
});

test("Authenticated owner: valid Kotlin payloads create, list, and partially update", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const created = new Date(Date.now() - 5000);
  const updated = new Date(Date.now() - 1000);

  // UserSettings create & partial update
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(makeSettings(ALICE_UID, created)));
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).update({
      themeId: "pearl-teal",
      schoolModeActive: false,
      updatedAt: updated,
    })
  );

  // SubjectFolder create & update
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("subjects").doc("sub_ce01").set({
      userId: ALICE_UID,
      name: "CE 01 · Ausbildungsstart",
      ceReihe: "1er-Reihe",
      teacher: "Hr. Becker",
      room: "R-108",
      progress: 80,
      createdAt: created,
      updatedAt: created,
    })
  );
  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).collection("subjects").get());

  // StudyDocument create (optional aiSummary omitted) & partial update
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("documents").doc("doc_1").set({
      userId: ALICE_UID,
      subjectId: "sub_ce01",
      title: "ISBAR Notizen",
      kind: "Hefteintrag",
      content: "Inhalt",
      updatedLabel: "Heute",
      createdAt: created,
      updatedAt: created,
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("documents").doc("doc_1").update({
      content: "Aktualisiert",
      aiSummary: "Kurzfassung",
      updatedAt: updated,
    })
  );

  // FlashcardItem create & toggle mastered
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("flashcards").doc("fc_1").set({
      userId: ALICE_UID,
      subject: "CE 01",
      front: "Wofür steht ISBAR?",
      back: "Identify, Situation, Background, Assessment, Recommendation",
      mastered: false,
      createdAt: created,
      updatedAt: created,
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("flashcards").doc("fc_1").update({
      mastered: true,
      updatedAt: updated,
    })
  );

  // StudyTask & PlannerEntry create + list
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_1").set({
      userId: ALICE_UID,
      subject: "CE 01",
      title: "Wiederholen",
      dueDate: "Morgen",
      done: false,
      createdAt: created,
      updatedAt: created,
    })
  );
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("planner").doc("plan_1").set({
      userId: ALICE_UID,
      day: "Montag",
      timeRange: "08:00-09:30",
      subject: "CE 01",
      room: "R-108",
      teacher: "Hr. Becker",
      ceReihe: "1er-Reihe",
      completed: false,
      createdAt: created,
      updatedAt: created,
    })
  );
});

test("Security invariants: cross-user isolation, ghost fields, immutable createdAt, and future timestamps fail", async () => {
  const aliceDb = testEnv.authenticatedContext(ALICE_UID).firestore();
  const bobDb = testEnv.authenticatedContext(BOB_UID).firestore();
  const created = new Date(Date.now() - 5000);

  await assertSucceeds(aliceDb.collection("users").doc(ALICE_UID).set(makeSettings(ALICE_UID, created)));
  await assertSucceeds(
    aliceDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_alice").set({
      userId: ALICE_UID,
      subject: "CE 01",
      title: "Alice Task",
      dueDate: "Morgen",
      done: false,
      createdAt: created,
      updatedAt: created,
    })
  );

  // Bob cannot read, list, or mutate Alice's docs
  await assertFails(bobDb.collection("users").doc(ALICE_UID).get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("tasks").get());
  await assertFails(bobDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_alice").update({ done: true, updatedAt: new Date(Date.now() - 1000) }));

  // Reject ghost "id" field on create (@DocumentId exclusion)
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_bad_id").set({
      id: "task_bad_id",
      userId: ALICE_UID,
      subject: "CE 01",
      title: "Bad",
      dueDate: "Heute",
      done: false,
      createdAt: created,
      updatedAt: created,
    })
  );

  // Reject immutable createdAt mutation
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_alice").update({
      createdAt: new Date(Date.now() - 500),
      updatedAt: new Date(Date.now() - 500),
    })
  );

  // Reject tampered future timestamp
  await assertFails(
    aliceDb.collection("users").doc(ALICE_UID).collection("tasks").doc("task_future").set({
      userId: ALICE_UID,
      subject: "CE 01",
      title: "Future",
      dueDate: "Heute",
      done: false,
      createdAt: new Date(Date.now() + 60000),
      updatedAt: new Date(Date.now() + 60000),
    })
  );
});
