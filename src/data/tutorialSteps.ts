import { CompanionGuideStep, LearningToolTab, MainTab, WorkspaceSection } from '../types/skoolz';

export interface TutorialStation {
  tab: MainTab;
  characterId: string;
  label: string;
  firstStepIndex: number;
}

export const skoolzTutorialSteps: CompanionGuideStep[] = [
  // 1-2: Gmail (Bong / blub)
  {
    stepId: 'tut_gmail_actions',
    title: 'Gmail starten & Abgleich',
    characterId: 'blub',
    tab: MainTab.GMAIL,
    targetAnchorId: 'gmail_actions',
    startNormalized: { x: 0.16, y: 0.62 },
    customSpeechText:
      'Hey! Ich bin Bong für Gmail. Hier oben startest du Gmail direkt oder gleichst dein Kurs-Postfach und WhatsApp-Lerngruppen in einem Klick ab.',
  },
  {
    stepId: 'tut_gmail_inbox',
    title: 'Kurs-Postfach & Schul-Filter',
    characterId: 'blub',
    tab: MainTab.GMAIL,
    targetAnchorId: 'gmail_inbox',
    startNormalized: { x: 0.82, y: 0.68 },
    customSpeechText:
      'Hier im Eingang trenne ich Schul- von Privat-Chats: Privat-Chats pausieren im Schulmodus, und auf Kurs-Nachrichten antwortest du direkt mit Abgleich im Mitteilungs-Center.',
  },

  // 3-4: Handy (Ratte / mouse)
  {
    stepId: 'tut_phone_scanner',
    title: 'Schnell-PDF-Scan vom Handy',
    characterId: 'mouse',
    tab: MainTab.PHONE,
    targetAnchorId: 'phone_scanner',
    startNormalized: { x: 0.16, y: 0.65 },
    customSpeechText:
      'Hier im getrennten Handy-Bereich wählst du zuerst deinen CE-Ordner und scannst Arbeitsblätter per Kamera, Datei oder Foto direkt aufs Tablet!',
  },
  {
    stepId: 'tut_phone_files',
    title: 'Abgelegte Handy-PDFs',
    characterId: 'mouse',
    tab: MainTab.PHONE,
    targetAnchorId: 'phone_files',
    startNormalized: { x: 0.8, y: 0.72 },
    customSpeechText:
      'Jeder Schnell-PDF-Scan landet automatisch hier in der Übersicht sowie direkt im gewählten CE-Ordner und Dateimanager des Tablets.',
  },

  // 5-7: Uhr / Smartwatch (Ratte & Shankzz direkt in 3D auf der Watch)
  {
    stepId: 'tut_watch_modes',
    title: '4 Watch-Modi & 25-Min-Timer',
    characterId: 'mouse',
    tab: MainTab.WATCH,
    watchMode: 1,
    useWatchOverlay: true,
    targetAnchorId: 'watch_dial',
    startNormalized: { x: 0.18, y: 0.45 },
    customSpeechText:
      'Ratte direkt auf der Smartwatch! Im runden Zifferblatt wechselst du zwischen Plan, 25-Min-Lern-Timer mit Ring, Lernkarten zum Wischen und Spickzettel.',
  },
  {
    stepId: 'tut_watch_spicker',
    title: 'Spicker & Tarn-Funktion',
    characterId: 'shankzz',
    tab: MainTab.WATCH,
    watchMode: 3,
    useWatchOverlay: true,
    targetAnchorId: 'watch_dial',
    startNormalized: { x: 0.82, y: 0.45 },
    customSpeechText:
      'Shankzz auf deiner Watch: Mit meiner eigenen 3D-Ebene zeige ich dir hier den Spickzettel. Ein Tipp auf Tarnen macht sofort wieder den normalen Stundenplan daraus!',
  },
  {
    stepId: 'tut_watch_stickers',
    title: 'Sticker & Spickzettel-CRUD',
    characterId: 'mouse',
    tab: MainTab.WATCH,
    watchMode: 0,
    useWatchOverlay: true,
    targetAnchorId: 'watch_stickers',
    startNormalized: { x: 0.2, y: 0.65 },
    customSpeechText:
      'Hier wechselst du die Zifferblatt-Sticker und legst darunter jederzeit neue Spickzettel für deine Galaxy Watch an oder löschst sie.',
  },

  // 8-11: Launcher · Startseite (Joint / cone)
  {
    stepId: 'tut_launcher_progress',
    title: 'Startseite & Lernfortschritt',
    characterId: 'cone',
    tab: MainTab.LAUNCHER,
    targetAnchorId: 'launcher_progress',
    startNormalized: { x: 0.16, y: 0.72 },
    customSpeechText:
      'Moin! Ich bin Joint fürs Tablet. Von dieser Startseite wischst du links zu Uhr & Gmail und rechts zu Handy & Lernworkspace – und siehst deinen Lernfortschritt auf einen Blick.',
  },
  {
    stepId: 'tut_launcher_ai',
    title: 'Shankzz KI-Schnellfrage & Aufgaben',
    characterId: 'cone',
    tab: MainTab.LAUNCHER,
    targetAnchorId: 'launcher_ai_quick',
    startNormalized: { x: 0.82, y: 0.68 },
    customSpeechText:
      'Über diese Kachel stellst du der allgemeinen internen App-KI Shankzz direkt eine Lernfrage und hakst darunter im Aufgaben-Schnellcheck alles ab.',
  },
  {
    stepId: 'tut_launcher_schedule',
    title: 'Stundenplan & Mitteilungen',
    characterId: 'cone',
    tab: MainTab.LAUNCHER,
    targetAnchorId: 'launcher_schedule',
    startNormalized: { x: 0.18, y: 0.56 },
    customSpeechText:
      'Hier rechts hast du deinen Stundenplan inklusive Foto-Upload und gleich darunter das Mitteilungs-Center für Alle, Kurse und Hinweise.',
  },
  {
    stepId: 'tut_launcher_apps',
    title: 'Apps nach alten Kategorien',
    characterId: 'cone',
    tab: MainTab.LAUNCHER,
    targetAnchorId: 'launcher_apps',
    startNormalized: { x: 0.82, y: 0.68 },
    customSpeechText:
      'Unten stehen deine Apps & Lernportale wieder nach den alten Kategorien sortiert: Lernwerkzeug, Fachliteratur, Produktivität sowie Medien & Freizeit.',
  },

  // 12-15: Lernworkspace (Klinge / edge)
  {
    stepId: 'tut_ws_folders',
    title: 'CE-Ordner, Editor & Dateien',
    characterId: 'edge',
    tab: MainTab.WORKSPACE,
    workspaceSection: WorkspaceSection.FOLDERS,
    targetAnchorId: 'ws_tabs',
    startNormalized: { x: 0.18, y: 0.65 },
    customSpeechText:
      'Klinge übernimmt den Lernworkspace! Hier wechselst du zwischen CE-Ringordnern (1er- bis 4er-Reihe mit Editor & Textmarker) und deinem Dateimanager für Handy-Scans.',
  },
  {
    stepId: 'tut_ws_pflegias',
    title: 'Pflegias Fachbücher & Planer',
    characterId: 'edge',
    tab: MainTab.WORKSPACE,
    workspaceSection: WorkspaceSection.PFLEGIAS,
    targetAnchorId: 'ws_content',
    startNormalized: { x: 0.82, y: 0.55 },
    customSpeechText:
      'In Pflegias liest du interaktive Pflege-Fachbücher mit Kapiteln und Splitscreen zum Mitschreiben – im Planer daneben pflegst du deinen ganzen Wochen-Stundenplan.',
  },
  {
    stepId: 'tut_ws_learning',
    title: 'KI-Tutor, Scanner & PowerPoint',
    characterId: 'edge',
    tab: MainTab.WORKSPACE,
    workspaceSection: WorkspaceSection.LEARNING,
    learningToolTab: LearningToolTab.AI,
    targetAnchorId: 'ws_learning_tabs',
    startNormalized: { x: 0.18, y: 0.65 },
    customSpeechText:
      'Unter KI & Lernen findest du den Gemini KI-Tutor (Shankzz), den Arbeitsblatt-Scanner mit OCR, den PowerPoint-Generator mit .pptx-Export, Lernkarten und Aufgaben.',
  },
  {
    stepId: 'tut_ws_calc',
    title: 'Pflege- & Dosierungsrechner',
    characterId: 'edge',
    tab: MainTab.WORKSPACE,
    workspaceSection: WorkspaceSection.CALCULATOR,
    targetAnchorId: 'ws_content',
    startNormalized: { x: 0.82, y: 0.58 },
    customSpeechText:
      'Und im Pflege-Rechner kalkulierst du Infusions- und Tropfgeschwindigkeit, Dosierung nach Körpergewicht sowie schnelle Formeln direkt für die Ausbildung.',
  },

  // 16-17: Design (Spark / spark)
  {
    stepId: 'tut_design_smoke',
    title: 'Bunter Rauch & 6 Aura-Verläufe',
    characterId: 'spark',
    tab: MainTab.DESIGN,
    targetAnchorId: 'design_smoke',
    startNormalized: { x: 0.18, y: 0.68 },
    customSpeechText:
      'Zack, Spark im Design-Studio! Hier schaltest du den bunten Rauch-Hintergrund ein oder aus und regelst die Smoke-Intensität samt 6 Aura-Farbverläufen.',
  },
  {
    stepId: 'tut_design_themes',
    title: '11 Cross-Device Themes',
    characterId: 'spark',
    tab: MainTab.DESIGN,
    targetAnchorId: 'design_themes',
    startNormalized: { x: 0.82, y: 0.55 },
    customSpeechText:
      'Hier unten wählst du aus 11 Themes ohne Dunkelblau – jedes Design synchronisiert Tablet, Handy und Smartwatch auf einmal!',
  },

  // 18-19: Freigaben & System (Shankzz / shankzz)
  {
    stepId: 'tut_perm_os',
    title: 'Shankzz Haupt-OS Umbau & Auto-Rechte',
    characterId: 'shankzz',
    tab: MainTab.PERMISSIONS,
    targetAnchorId: 'perm_shankzz_os',
    startNormalized: { x: 0.18, y: 0.68 },
    customSpeechText:
      'Shankzz in der Systemzentrale: Hier aktiviere ich den kompletten Haupt-OS Umbau und hole automatisch Kamera, Audio, Mitteilungen und Zwischenablage vom Tablet.',
  },
  {
    stepId: 'tut_perm_security',
    title: 'Schulmodus, PIN, Apps & Cloud-Backup',
    characterId: 'shankzz',
    tab: MainTab.PERMISSIONS,
    targetAnchorId: 'perm_security',
    startNormalized: { x: 0.82, y: 0.58 },
    customSpeechText:
      'Darunter steuerst du Schulmodus mit 6-stelliger PIN, System-Start-Check, App-Freigaben inklusive eigener Kategorien, Firebase Cloud Sync, JSON-Backup und Fehlerprotokoll.',
  },
];

export function areaTutorialSteps(tab: MainTab): CompanionGuideStep[] {
  const matched = skoolzTutorialSteps.filter((step) => step.tab === tab);
  return matched.length > 0 ? matched : skoolzTutorialSteps;
}

export const tutorialStations: TutorialStation[] = [
  MainTab.GMAIL,
  MainTab.PHONE,
  MainTab.WATCH,
  MainTab.LAUNCHER,
  MainTab.WORKSPACE,
  MainTab.DESIGN,
  MainTab.PERMISSIONS,
].map((tab) => {
  const idx = skoolzTutorialSteps.findIndex((s) => s.tab === tab);
  const step = skoolzTutorialSteps[idx];
  return {
    tab,
    characterId: step?.characterId ?? 'cone',
    label: tab,
    firstStepIndex: Math.max(0, idx),
  };
});
