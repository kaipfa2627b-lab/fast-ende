export enum MainTab {
  GMAIL = 'Gmail',
  WATCH = 'Uhr',
  LAUNCHER = 'Launcher',
  PHONE = 'Handy',
  WORKSPACE = 'Lernworkspace',
  DESIGN = 'Design',
  PERMISSIONS = 'Freigaben',
}

export const SWIPE_TAB_ORDER: MainTab[] = [
  MainTab.GMAIL,
  MainTab.WATCH,
  MainTab.LAUNCHER,
  MainTab.PHONE,
  MainTab.WORKSPACE,
];

export const APP_CATEGORIES = [
  'Lernwerkzeug',
  'Fachliteratur',
  'Produktivität',
  'Medien & Freizeit',
] as const;

export enum WorkspaceSection {
  FOLDERS = 'Ordner',
  FILES = 'Dateien',
  PFLEGIAS = 'Pflegias',
  PLANNER = 'Planer',
  LEARNING = 'KI & Lernen',
  CALCULATOR = 'Rechner',
}

export enum LearningToolTab {
  AI = 'Gemini KI-Tutor',
  SCANNER = 'Buch-/Arbeitsblatt-Scanner',
  SLIDES = 'PowerPoint (.pptx)',
  CARDS = 'Lernkarten',
  TASKS = 'Aufgaben',
}

export enum LifecycleStage {
  PIN_AUTH = 'PIN_AUTH',
  BOOT = 'BOOT',
  APP = 'APP',
  OUTRO = 'OUTRO',
}

export enum WatchStickerId {
  SHANKZZ = 'shankzz',
  CONE = 'cone',
  BLUB = 'blub',
  SPARK = 'spark',
  MOUSE = 'mouse',
  EDGE = 'edge',
  BONE31 = 'bone31',
  NONE = 'none',
}

export interface UserProfile {
  name: string;
  email: string;
  className: string;
  role: 'Schüler' | 'Eltern/Admin';
}

export interface UserSettingsDoc {
  id?: string;
  userId: string;
  name: string;
  email: string;
  className: string;
  role: 'Schüler' | 'Eltern/Admin';
  themeId: string;
  schoolModeActive: boolean;
  brightness: number;
  volume: number;
  introStyle: 'hauptschule' | 'comic3panel';
  tutorialCompleted: boolean;
  tutorialAudioMode: 'sound' | 'silent';
  bootModeEnabled: boolean;
  watchStickerId: string;
  watchStickerNote: string;
  phoneConnected: boolean;
  phoneDeviceName: string;
  watchConnected: boolean;
  watchDeviceName: string;
}

export interface SubjectFolder {
  id: string;
  userId: string;
  name: string;
  ceReihe: '1er-Reihe' | '2er-Reihe' | '3er-Reihe' | '4er-Reihe';
  teacher: string;
  room: string;
  progress: number;
}

export interface StudyDocument {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  kind: 'Hefteintrag' | 'Arbeitsblatt' | 'Buchseite' | 'Spickzettel' | 'Präsentation';
  content: string;
  aiSummary?: string;
  updatedLabel: string;
}

export interface FlashcardItem {
  id: string;
  userId: string;
  subject: string;
  front: string;
  back: string;
  mastered: boolean;
}

export interface StudyTask {
  id: string;
  userId: string;
  subject: string;
  title: string;
  dueDate: string;
  done: boolean;
}

export interface PlannerEntry {
  id: string;
  userId: string;
  day: string;
  timeRange: string;
  subject: string;
  room: string;
  teacher: string;
  ceReihe: string;
  completed: boolean;
}

export interface TextHighlight {
  id: string;
  docId: string;
  text: string;
  color: 'yellow' | 'mint' | 'teal' | 'pink';
}

export interface SlidePage {
  heading: string;
  bullets: string[];
  speakerNotes: string;
}

export interface SlideDeck {
  title: string;
  subtitle: string;
  slides: SlidePage[];
}

export interface PflegiasChapter {
  id: string;
  title: string;
  pages: string;
  summary: string;
  studyContent: string;
  linkedCeId: string;
}

export interface PflegiasBook {
  id: string;
  title: string;
  subtitle: string;
  edition: string;
  subjectId: string;
  coverKey: string;
  chapters: PflegiasChapter[];
}

export interface OsAppItem {
  id: string;
  name: string;
  category: string;
  url: string;
  allowedInSchoolMode: boolean;
}

export interface OsFunctionToggle {
  key: string;
  label: string;
  description: string;
  allowedInSchoolMode: boolean;
}

export interface OsFileItem {
  id: string;
  name: string;
  folder: string;
  sizeLabel: string;
  updatedAt: string;
  content: string;
  kind: string;
}

export interface PairedDeviceInfo {
  deviceName: string;
  connected: boolean;
  appInstalled: boolean;
  pairedAt?: string;
  lastSynced: string;
}

export interface NotificationItem {
  id: string;
  appName: string;
  title: string;
  body: string;
  time: string;
  category: 'Schule' | 'System' | 'Handy';
}

export interface WhatsAppChatItem {
  id: string;
  sender: string;
  preview: string;
  time: string;
  unread: number;
  allowedInSchoolMode: boolean;
}

export interface WatchSticker {
  id: WatchStickerId;
  label: string;
  subtitle: string;
  imageSrc?: string;
}

export interface SystemErrorLog {
  id: string;
  time: string;
  source: string;
  message: string;
}

export interface TabletBootSetupState {
  setupCompleted: boolean;
  tabletStartEnabled: boolean;
  cameraGranted: 'granted' | 'denied' | 'pending';
  notificationsGranted: 'granted' | 'denied' | 'pending';
  clipboardGranted?: 'granted' | 'denied' | 'pending';
  audioGranted?: 'granted' | 'denied' | 'pending';
  shankzzOsActivated?: boolean;
  lastCheckedAt?: string;
}

export interface LocalWorkspaceBundle {
  books: PflegiasBook[];
  files: OsFileItem[];
  apps: OsAppItem[];
  functions: OsFunctionToggle[];
  notifications: NotificationItem[];
  whatsAppChats: WhatsAppChatItem[];
  highlights: TextHighlight[];
  slideDecks: Record<string, SlideDeck>;
  timetableImageUri?: string;
  bootSetup: TabletBootSetupState;
  errorLogs: SystemErrorLog[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface ScanResultData {
  suggestedTitle: string;
  extractedText: string;
  aiAnalysis: string;
  keyPoints: string[];
}

export interface CharacterVoiceProfile {
  voiceName: string;
  geminiVoiceName: string;
  speakingStyleHint: string;
  pitch: number;
  speechRate: number;
  introLine: string;
  exitLine: string;
  roamLines: string[];
}

export interface CharacterProfile {
  id: string;
  name: string;
  crewAlias: string;
  assignedArea: string;
  role: string;
  tagline: string;
  bio: string;
  accentColor: string;
  traits: string[];
  imageSrc: string;
  voiceProfile: CharacterVoiceProfile;
}

export enum CompanionPhase {
  HIDDEN = 'HIDDEN',
  POPUP_IDLE = 'POPUP_IDLE',
  WALKING = 'WALKING',
  POINTING_AND_SPEAKING = 'POINTING_AND_SPEAKING',
  FREE_ROAM = 'FREE_ROAM',
}

export interface CompanionGuideStep {
  stepId: string;
  title?: string;
  characterId: string;
  targetAnchorId: string;
  startNormalized: { x: number; y: number };
  fallbackTargetNormalized?: { x: number; y: number };
  customSpeechText?: string;
  tab?: MainTab;
  workspaceSection?: WorkspaceSection;
  learningToolTab?: LearningToolTab;
  watchMode?: 0 | 1 | 2 | 3;
  useWatchOverlay?: boolean;
}

export interface CompanionOverlayState {
  isVisible: boolean;
  activeCharacterId: string;
  phase: CompanionPhase;
  startNormalized: { x: number; y: number };
  targetAnchorId: string | null;
  manualTargetNormalized: { x: number; y: number } | null;
  speechText: string;
  isMuted: boolean;
  isSpeaking: boolean;
  isFreeRoamActive: boolean;
  showControlPanel: boolean;
  stepQueue: CompanionGuideStep[];
  stepIndex: number;
  actionNonce: number;
}
