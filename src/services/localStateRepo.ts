import {
  initialApps,
  initialFiles,
  initialFunctions,
  initialNotifications,
  initialPflegiasBooks,
  initialWhatsAppChats,
} from '../data/initialData';
import { LocalWorkspaceBundle } from '../types/skoolz';

const BUNDLE_PREFIX = 'skoolz_bundle_';
const SMOKE_PREFIX = 'skoolz_smoke_';

export interface SmokeDesignPrefs {
  smokeBackgroundEnabled: boolean;
  smokeIntensity: number;
  smokeAuraKey: string;
}

export function defaultLocalBundle(): LocalWorkspaceBundle {
  return {
    books: initialPflegiasBooks,
    files: initialFiles,
    apps: initialApps,
    functions: initialFunctions,
    notifications: initialNotifications,
    whatsAppChats: initialWhatsAppChats,
    highlights: [],
    slideDecks: {},
    bootSetup: {
      setupCompleted: false,
      tabletStartEnabled: true,
      cameraGranted: 'pending',
      notificationsGranted: 'pending',
      clipboardGranted: 'pending',
      audioGranted: 'pending',
      shankzzOsActivated: false,
    },
    errorLogs: [],
  };
}

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  Lernbuch: 'Fachliteratur',
  Medizin: 'Fachliteratur',
  Lexikon: 'Fachliteratur',
  Leitlinien: 'Lernwerkzeug',
  Lernportal: 'Lernwerkzeug',
  Video: 'Medien & Freizeit',
  Freizeit: 'Medien & Freizeit',
  Spiele: 'Medien & Freizeit',
};

function migrateApps(apps: LocalWorkspaceBundle['apps'], defaults: LocalWorkspaceBundle['apps']) {
  const mapped = apps.map((app) => ({
    ...app,
    category: LEGACY_CATEGORY_MAP[app.category] ?? app.category,
  }));
  const hasGmail = mapped.some((a) => a.id === 'app-gmail');
  if (!hasGmail) {
    const gmailDefault = defaults.find((d) => d.id === 'app-gmail');
    if (gmailDefault) mapped.splice(4, 0, gmailDefault);
  }
  return mapped;
}

export function loadLocalBundle(uid: string): LocalWorkspaceBundle {
  const raw = localStorage.getItem(`${BUNDLE_PREFIX}${uid}`);
  if (!raw) return defaultLocalBundle();
  try {
    const parsed = JSON.parse(raw) as Partial<LocalWorkspaceBundle>;
    const defaults = defaultLocalBundle();
    return {
      books: parsed.books && parsed.books.length > 0 ? parsed.books : defaults.books,
      files: parsed.files && parsed.files.length > 0 ? parsed.files : defaults.files,
      apps: parsed.apps && parsed.apps.length > 0 ? migrateApps(parsed.apps, defaults.apps) : defaults.apps,
      functions: parsed.functions && parsed.functions.length > 0 ? parsed.functions : defaults.functions,
      notifications:
        parsed.notifications && parsed.notifications.length > 0 ? parsed.notifications : defaults.notifications,
      whatsAppChats:
        parsed.whatsAppChats && parsed.whatsAppChats.length > 0 ? parsed.whatsAppChats : defaults.whatsAppChats,
      highlights: parsed.highlights ?? [],
      slideDecks: parsed.slideDecks ?? {},
      timetableImageUri: parsed.timetableImageUri,
      bootSetup: { ...defaults.bootSetup, ...(parsed.bootSetup ?? {}) },
      errorLogs: parsed.errorLogs ?? [],
    };
  } catch {
    return defaultLocalBundle();
  }
}

export function saveLocalBundle(uid: string, bundle: LocalWorkspaceBundle): void {
  localStorage.setItem(`${BUNDLE_PREFIX}${uid}`, JSON.stringify(bundle));
}

export function clearLocalBundle(uid: string): void {
  localStorage.removeItem(`${BUNDLE_PREFIX}${uid}`);
}

export function loadSmokePrefs(uid: string): SmokeDesignPrefs {
  const raw = localStorage.getItem(`${SMOKE_PREFIX}${uid}`);
  if (!raw) {
    return { smokeBackgroundEnabled: true, smokeIntensity: 0.72, smokeAuraKey: 'SPECTRUM' };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<SmokeDesignPrefs>;
    return {
      smokeBackgroundEnabled: parsed.smokeBackgroundEnabled ?? true,
      smokeIntensity: typeof parsed.smokeIntensity === 'number' ? parsed.smokeIntensity : 0.72,
      smokeAuraKey: parsed.smokeAuraKey ?? 'SPECTRUM',
    };
  } catch {
    return { smokeBackgroundEnabled: true, smokeIntensity: 0.72, smokeAuraKey: 'SPECTRUM' };
  }
}

export function saveSmokePrefs(uid: string, prefs: SmokeDesignPrefs): void {
  localStorage.setItem(`${SMOKE_PREFIX}${uid}`, JSON.stringify(prefs));
}
