import React, { useRef, useState } from 'react';
import {
  Bug,
  CheckCircle2,
  Download,
  Key,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { characterById } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { SkoolzCard } from '../components/SkoolzCard';
import { SkoolzBadge } from '../components/SkoolzUi';
import { APP_CATEGORIES } from '../types/skoolz';

export const PermissionsScreen: React.FC = () => {
  const {
    theme,
    settings,
    localBundle,
    companion,
    isCloudAuthenticated,
    firebaseEmail,
    signInWithGoogle,
    signOutGoogle,
    updateProfile,
    setSchoolModeActive,
    openPinModal,
    updateSettings,
    toggleFunctionPermission,
    toggleAppSchoolPermission,
    addCustomOsApp,
    activateShankzzOsAndPermissions,
    exportBackup,
    importBackupJson,
    resetDemoData,
    clearErrorLogs,
    showToast,
  } = useSkoolz();

  const [profileName, setProfileName] = useState(settings.name);
  const [profileClass, setProfileClass] = useState(settings.className);
  const [profileRole, setProfileRole] = useState<'Schüler' | 'Eltern/Admin'>(settings.role);

  const [customAppName, setCustomAppName] = useState('');
  const [customAppCategory, setCustomAppCategory] = useState<string>(APP_CATEGORIES[0]);
  const [customAppUrl, setCustomAppUrl] = useState('');
  const [isActivatingOs, setIsActivatingOs] = useState(false);

  const importRef = useRef<HTMLInputElement | null>(null);
  const shankzz = characterById('shankzz');

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        importBackupJson(reader.result);
      } else {
        showToast('Backup konnte nicht gelesen werden');
      }
    };
    reader.readAsText(file);
  };

  const handleShankzzOsActivation = async () => {
    setIsActivatingOs(true);
    try {
      await activateShankzzOsAndPermissions();
    } finally {
      setIsActivatingOs(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28">
      {/* Firebase Cloud Sync Account */}
      <SkoolzCard theme={theme}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base">Firebase Cloud Sync & Google Konto</span>
              <SkoolzBadge
                theme={theme}
                text={isCloudAuthenticated ? 'Verbunden' : 'Lokal'}
                tone={isCloudAuthenticated ? 'success' : 'neutral'}
              />
            </div>
            <p className="text-xs" style={{ color: theme.textMuted }}>
              {isCloudAuthenticated
                ? `Angemeldet als ${firebaseEmail ?? settings.email} – Ordner, Dokumente, Karten & Planer werden in Echtzeit synchronisiert.`
                : 'Melde dich mit Google an, um Ordner, Lernkarten, Aufgaben und Einstellungen geräteübergreifend in Firestore zu sichern.'}
            </p>
          </div>
          {isCloudAuthenticated ? (
            <button
              type="button"
              onClick={() => void signOutGoogle()}
              className="rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer"
              style={{ borderColor: theme.border, color: theme.text }}
            >
              Abmelden
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Mit Google anmelden
            </button>
          )}
        </div>
      </SkoolzCard>

      {/* Shankzz OS Umbau & Auto-Rechte */}
      <div ref={(el) => companion.anchorRegistry.register('perm_shankzz_os', el)}>
      <SkoolzCard theme={theme} highlightBorder className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={shankzz.imageSrc} alt="Shankzz" className="h-12 w-12 object-contain" />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base">Shankzz · Haupt-OS Umbau & Auto-Rechte</span>
                <SkoolzBadge
                  theme={theme}
                  text={localBundle.bootSetup.shankzzOsActivated ? 'OS Aktiv' : 'Bereit'}
                  tone={localBundle.bootSetup.shankzzOsActivated ? 'success' : 'accent'}
                />
              </div>
              <p className="text-xs" style={{ color: theme.textMuted }}>
                Shankzz übernimmt das Hauptapp-Betriebssystem und holt automatisch alle benötigten Rechte vom Tablet.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isActivatingOs}
            onClick={() => void handleShankzzOsActivation()}
            className="inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-50"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Sparkles className="h-4 w-4" />
            <span>{isActivatingOs ? 'Hole Rechte...' : 'Alle Rechte holen & OS aktivieren'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {[
            { label: 'Kamera', state: localBundle.bootSetup.cameraGranted },
            { label: 'Mitteilungen', state: localBundle.bootSetup.notificationsGranted },
            { label: 'Audio/Stimme', state: localBundle.bootSetup.audioGranted ?? 'pending' },
            { label: 'Zwischenablage', state: localBundle.bootSetup.clipboardGranted ?? 'pending' },
          ].map((p) => (
            <div
              key={p.label}
              className="flex items-center justify-between rounded-xl border px-3 py-2"
              style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
            >
              <span>{p.label}</span>
              <span className="inline-flex items-center gap-1 font-semibold" style={{ color: p.state === 'granted' ? '#10B981' : theme.accent }}>
                {p.state === 'granted' ? <CheckCircle2 className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                {p.state === 'granted' ? 'Aktiv' : 'Offen'}
              </span>
            </div>
          ))}
        </div>
      </SkoolzCard>
      </div>

      {/* Profile & Class */}
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="font-bold text-base">Profil & Klasse</div>
        <input
          value={profileName}
          onChange={(e) => setProfileName(e.target.value)}
          placeholder="Name"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <input
          value={profileClass}
          onChange={(e) => setProfileClass(e.target.value)}
          placeholder="Klasse / Kurs"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <div className="flex gap-2">
          {(['Schüler', 'Eltern/Admin'] as const).map((role) => {
            const sel = profileRole === role;
            return (
              <button
                key={role}
                type="button"
                onClick={() => setProfileRole(role)}
                className="rounded-xl border px-4 py-2 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: sel ? theme.accentSoft : theme.surfaceMuted,
                  borderColor: sel ? theme.accent : theme.border,
                  color: sel ? theme.accent : theme.text,
                }}
              >
                {role}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => updateProfile(profileName, profileClass, profileRole)}
          className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          Profil speichern
        </button>
      </SkoolzCard>

      {/* School Mode & PIN */}
      <div ref={(el) => companion.anchorRegistry.register('perm_security', el)}>
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-base">Schulmodus & PIN-Sperre</div>
            <div className="text-xs" style={{ color: theme.textMuted }}>
              {settings.schoolModeActive ? 'Aktiv · Deaktivierung erfordert 6-stellige PIN' : 'Deaktiviert · Alle Apps frei'}
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.schoolModeActive}
            onChange={(e) => setSchoolModeActive(e.target.checked)}
            className="h-5 w-5 accent-cyan-400 cursor-pointer"
          />
        </div>
        <button
          type="button"
          onClick={() => openPinModal('CHANGE_PIN')}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
          style={{ borderColor: theme.border, color: theme.text }}
        >
          <Key className="h-4 w-4" />
          <span>6-stellige PIN ändern</span>
        </button>
      </SkoolzCard>
      </div>

      {/* System Start */}
      <SkoolzCard theme={theme}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-base">System-Start</div>
            <div className="text-xs" style={{ color: theme.textMuted }}>
              Tablet-Bootcheck & Shankzz OS Check bei Start
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.bootModeEnabled}
            onChange={(e) => updateSettings({ bootModeEnabled: e.target.checked })}
            className="h-5 w-5 accent-cyan-400 cursor-pointer"
          />
        </div>
      </SkoolzCard>

      {/* System Function Toggles */}
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="font-bold text-base">System-Berechtigungen im Schulmodus</div>
        <div className="divide-y" style={{ borderColor: theme.border }}>
          {localBundle.functions.map((fn) => (
            <div key={fn.key} className="flex items-center justify-between gap-3 py-2.5">
              <div>
                <div className="text-sm font-semibold">{fn.label}</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {fn.description}
                </div>
              </div>
              <input
                type="checkbox"
                checked={fn.allowedInSchoolMode}
                onChange={() => toggleFunctionPermission(fn.key)}
                className="h-5 w-5 accent-cyan-400 cursor-pointer shrink-0"
              />
            </div>
          ))}
        </div>
      </SkoolzCard>

      {/* App Permissions */}
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="font-bold text-base">App-Freigaben im Schulmodus</div>
        <div className="space-y-2">
          {localBundle.apps.map((app) => (
            <div key={app.id} className="flex items-center justify-between gap-3 py-1">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{app.name}</div>
                <div className="text-xs truncate" style={{ color: theme.textMuted }}>
                  {app.category} · {app.url}
                </div>
              </div>
              <input
                type="checkbox"
                checked={app.allowedInSchoolMode}
                onChange={() => toggleAppSchoolPermission(app.id)}
                className="h-5 w-5 accent-cyan-400 cursor-pointer shrink-0"
              />
            </div>
          ))}
        </div>

        <div className="pt-2 space-y-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              value={customAppName}
              onChange={(e) => setCustomAppName(e.target.value)}
              placeholder="Neue Lern-Web-App Name"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <select
              value={customAppCategory}
              onChange={(e) => setCustomAppCategory(e.target.value)}
              className="w-full rounded-xl border px-3 py-2 text-sm"
              style={{
                backgroundColor: theme.canvas,
                borderColor: theme.border,
                color: theme.text,
              }}
            >
              {APP_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  Kategorie: {cat}
                </option>
              ))}
            </select>
          </div>
          <input
            value={customAppUrl}
            onChange={(e) => setCustomAppUrl(e.target.value)}
            placeholder="URL (z.B. https://pflegeheute.de)"
            className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
            style={{ borderColor: theme.border }}
          />
          <button
            type="button"
            onClick={() => {
              if (customAppName.trim() && customAppUrl.trim()) {
                addCustomOsApp(customAppName, customAppCategory, customAppUrl, true);
                setCustomAppName('');
                setCustomAppUrl('');
              }
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Plus className="h-4 w-4" />
            <span>App hinzufügen</span>
          </button>
        </div>
      </SkoolzCard>

      {/* Backup & Reset & Logs */}
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="font-bold text-base">Datensicherung & System</div>
        <input ref={importRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={exportBackup}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <Download className="h-4 w-4" />
            <span>Backup Export</span>
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <Upload className="h-4 w-4" />
            <span>Importieren</span>
          </button>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 py-2.5 text-sm font-bold text-white cursor-pointer hover:bg-rose-500"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Demo-Daten zurücksetzen</span>
        </button>

        {localBundle.errorLogs.length > 0 && (
          <div className="pt-2 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                <Bug className="h-4 w-4" style={{ color: theme.accent }} />
                <span>System-Protokoll ({localBundle.errorLogs.length})</span>
              </div>
              <button type="button" onClick={clearErrorLogs} className="text-xs font-semibold cursor-pointer" style={{ color: theme.accent }}>
                Leeren
              </button>
            </div>
            {localBundle.errorLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
                {log.time} [{log.source}] {log.message}
              </div>
            ))}
          </div>
        )}
      </SkoolzCard>
    </div>
  );
};
