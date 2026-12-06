import React, { useEffect, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  FolderOpen,
  Home,
  LayoutGrid,
  Lock,
  LockOpen,
  LogOut,
  Mail,
  MonitorSmartphone,
  Palette,
  Play,
  Power,
  QrCode,
  School,
  Shield,
  Smartphone,
  Sparkles,
  Sun,
  Volume2,
  Watch,
} from 'lucide-react';
import { characterById, defaultCharacterForTab } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { LearningToolTab, MainTab, WorkspaceSection } from '../types/skoolz';
import { SkoolzCard } from './SkoolzCard';
import { PinKeypad, SkoolzBadge, SkoolzModalFrame } from './SkoolzUi';

export const SkoolzTopBar: React.FC = () => {
  const {
    theme,
    settings,
    activeTab,
    companion,
    tutorialActive,
    startFullTutorial,
    stopTutorial,
    setShowControlCenter,
    setShowDevicePairingDialog,
    setShowDirectAccess,
    setSchoolModeActive,
  } = useSkoolz();

  const [clockText, setClockText] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const day = now.toLocaleDateString('de-DE', { weekday: 'short' });
      const time = now.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
      setClockText(`${day}, ${time}`);
    };
    update();
    const id = setInterval(update, 15000);
    return () => clearInterval(id);
  }, []);

  const activeCrew = characterById(defaultCharacterForTab(activeTab));

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-xl"
      style={{
        backgroundColor: theme.isDark ? 'rgba(13, 13, 22, 0.84)' : 'rgba(255, 255, 255, 0.92)',
        borderColor: theme.border,
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5">
        <button
          type="button"
          ref={(el) => companion.anchorRegistry.register('control_center', el)}
          onClick={() => setShowControlCenter(true)}
          className="flex items-center gap-2.5 rounded-2xl px-2 py-1 text-left transition hover:bg-white/5 cursor-pointer"
        >
          <img
            src="/assets/skoolz/images/img_bone31_icon.jpg"
            alt="$koolZZ HS"
            className="h-8 w-8 rounded-xl object-cover border"
            style={{ borderColor: theme.accent }}
          />
          <div>
            <div className="text-sm font-bold leading-tight" style={{ color: theme.text }}>
              $koolZZ HS
            </div>
            <div className="font-mono text-[11px] leading-tight" style={{ color: theme.textMuted }}>
              {settings.className} · {clockText || 'Bereit'}
            </div>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-2 rounded-full border px-3 py-1 text-xs"
             style={{ backgroundColor: theme.surfaceMuted, borderColor: `${activeCrew.accentColor}55` }}>
          <img src={activeCrew.imageSrc} alt={activeCrew.name} className="h-4 w-4 object-contain" />
          <span className="font-semibold" style={{ color: activeCrew.accentColor }}>
            {activeCrew.crewAlias}
          </span>
          <span style={{ color: theme.textMuted }}>· {activeCrew.assignedArea}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => (tutorialActive ? stopTutorial(false) : startFullTutorial())}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition hover:brightness-110 cursor-pointer"
            style={{
              backgroundColor: tutorialActive ? theme.accent : theme.accentSoft,
              borderColor: theme.accent,
              color: tutorialActive ? theme.onAccent : theme.accent,
            }}
            title="Interaktives Crew-Tutorial starten"
          >
            <Play className="h-3 w-3" />
            <span className="hidden sm:inline">{tutorialActive ? 'Tutorial aktiv' : 'Tutorial'}</span>
          </button>

          <button
            type="button"
            ref={(el) => companion.anchorRegistry.register('school_mode', el)}
            onClick={() => setSchoolModeActive(!settings.schoolModeActive)}
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition hover:brightness-110 cursor-pointer"
            style={{
              backgroundColor: settings.schoolModeActive ? theme.accentSoft : 'rgba(16,185,129,0.16)',
              borderColor: theme.border,
              color: settings.schoolModeActive ? theme.accent : '#10B981',
            }}
          >
            {settings.schoolModeActive ? <Lock className="h-3.5 w-3.5" /> : <LockOpen className="h-3.5 w-3.5" />}
            <span>{settings.schoolModeActive ? 'Schule' : 'Frei'}</span>
          </button>

          <button
            type="button"
            ref={(el) => companion.anchorRegistry.register('devices', el)}
            onClick={() => setShowDevicePairingDialog(true)}
            className="rounded-full p-2 transition hover:bg-white/10 cursor-pointer"
            style={{ color: settings.phoneConnected || settings.watchConnected ? theme.accent : theme.textMuted }}
            title="Geräte koppeln"
          >
            <MonitorSmartphone className="h-5 w-5" />
          </button>

          <button
            type="button"
            ref={(el) => companion.anchorRegistry.register('direct_access', el)}
            onClick={() => setShowDirectAccess(true)}
            className="rounded-full p-2 transition hover:bg-white/10 cursor-pointer"
            style={{ color: theme.text }}
            title="Direktzugriff"
          >
            <LayoutGrid className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
};

export const FloatingTabletDock: React.FC = () => {
  const { theme, activeTab, selectTab, companion } = useSkoolz();

  const items: Array<{ tab: MainTab; label: string; anchor: string; Icon: React.ComponentType<{ className?: string }> }> = [
    { tab: MainTab.GMAIL, label: 'Gmail', anchor: 'dock_gmail', Icon: Mail },
    { tab: MainTab.WATCH, label: 'Uhr', anchor: 'dock_watch', Icon: Watch },
    { tab: MainTab.LAUNCHER, label: 'Launcher', anchor: 'dock_launcher', Icon: Home },
    { tab: MainTab.PHONE, label: 'Handy', anchor: 'dock_phone', Icon: Smartphone },
    { tab: MainTab.WORKSPACE, label: 'Lernworkspace', anchor: 'dock_workspace', Icon: FolderOpen },
    { tab: MainTab.DESIGN, label: 'Design', anchor: 'dock_design', Icon: Palette },
    { tab: MainTab.PERMISSIONS, label: 'Freigaben', anchor: 'dock_permissions', Icon: Shield },
  ];

  return (
    <nav className="pointer-events-none fixed bottom-3 inset-x-0 z-30 flex justify-center px-3">
      <div
        className="pointer-events-auto flex w-full max-w-2xl items-center justify-around gap-1 overflow-x-auto rounded-3xl border px-2 py-1.5 shadow-2xl backdrop-blur-xl"
        style={{
          backgroundColor: theme.isDark ? 'rgba(18, 18, 30, 0.90)' : 'rgba(255, 255, 255, 0.95)',
          borderColor: theme.border,
        }}
      >
        {items.map(({ tab, label, anchor, Icon }) => {
          const selected = tab === activeTab;
          return (
            <button
              key={tab}
              type="button"
              ref={(el) => companion.anchorRegistry.register(anchor, el)}
              onClick={() => selectTab(tab)}
              className="flex flex-col items-center rounded-2xl px-3 py-1.5 transition cursor-pointer"
              style={{
                backgroundColor: selected ? theme.accentSoft : 'transparent',
                color: selected ? theme.accent : theme.textMuted,
              }}
            >
              <Icon className="h-4 w-4" />
              <span className="mt-0.5 text-[11px] font-semibold">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const ControlCenterModal: React.FC = () => {
  const {
    theme,
    settings,
    localBundle,
    isCloudAuthenticated,
    firebaseEmail,
    signInWithGoogle,
    signOutGoogle,
    showControlCenter,
    setShowControlCenter,
    updateSettings,
    setSchoolModeActive,
    selectTab,
    triggerPowerOff,
    signOutSession,
    activateShankzzOsAndPermissions,
    startFullTutorial,
  } = useSkoolz();

  if (!showControlCenter) return null;

  return (
    <SkoolzModalFrame theme={theme} title="Kontrollzentrum" onClose={() => setShowControlCenter(false)}>
      <div className="space-y-3">
        <SkoolzCard theme={theme} muted>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold">{settings.name}</span>
                <SkoolzBadge
                  theme={theme}
                  text={isCloudAuthenticated ? 'Cloud Sync' : 'Lokal'}
                  tone={isCloudAuthenticated ? 'success' : 'neutral'}
                />
              </div>
              <div className="text-xs" style={{ color: theme.textMuted }}>
                {firebaseEmail ?? settings.email} · {settings.className}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {isCloudAuthenticated ? (
                <button
                  type="button"
                  onClick={() => void signOutGoogle()}
                  className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{ borderColor: theme.border, color: theme.text }}
                >
                  Google trennen
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
                >
                  Google Sync
                </button>
              )}
              <button
                type="button"
                onClick={signOutSession}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{ borderColor: theme.border, color: theme.text }}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sperren</span>
              </button>
            </div>
          </div>
        </SkoolzCard>

        <SkoolzCard theme={theme}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img src="/assets/skoolz/images/char_shankzz.png" alt="Shankzz" className="h-8 w-8 object-contain" />
              <div>
                <div className="text-sm font-bold">Shankzz Haupt-OS Umbau</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {localBundle.bootSetup.shankzzOsActivated
                    ? 'Alle Tablet-Rechte aktiv & OS umgebaut'
                    : 'Auto-Rechte & OS-Module aktivieren'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void activateShankzzOsAndPermissions()}
              className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{localBundle.bootSetup.shankzzOsActivated ? 'Prüfen' : 'Aktivieren'}</span>
            </button>
          </div>
        </SkoolzCard>

        <SkoolzCard theme={theme}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <School className="h-5 w-5" style={{ color: theme.accent }} />
              <div>
                <div className="text-sm font-semibold">Schulmodus (PIN-Schutz)</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {settings.schoolModeActive ? 'Freizeit-Apps gesperrt' : 'Alle Apps freigegeben'}
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.schoolModeActive}
              onChange={(e) => setSchoolModeActive(e.target.checked)}
              className="h-5 w-5 accent-cyan-400 cursor-pointer"
            />
          </div>
        </SkoolzCard>

        <SkoolzCard theme={theme} className="space-y-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold mb-1">
              <Sun className="h-4 w-4" style={{ color: theme.accent }} />
              <span>Display-Helligkeit: {settings.brightness}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={settings.brightness}
              onChange={(e) => updateSettings({ brightness: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold mb-1">
              <Volume2 className="h-4 w-4" style={{ color: theme.accent }} />
              <span>Medien & TTS Lautstärke: {settings.volume}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={settings.volume}
              onChange={(e) => updateSettings({ volume: Number(e.target.value) })}
              className="w-full cursor-pointer"
            />
          </div>
        </SkoolzCard>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              setShowControlCenter(false);
              selectTab(MainTab.DESIGN);
            }}
            className="flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <Palette className="h-4 w-4" style={{ color: theme.accent }} />
            <span>Themes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowControlCenter(false);
              startFullTutorial();
            }}
            className="flex items-center justify-center gap-1.5 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.accent, backgroundColor: theme.accentSoft, color: theme.accent }}
          >
            <Play className="h-3.5 w-3.5" />
            <span>Tutorial</span>
          </button>
          <button
            type="button"
            onClick={triggerPowerOff}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-rose-600 py-2.5 text-xs font-bold text-white cursor-pointer hover:bg-rose-500"
          >
            <Power className="h-4 w-4" />
            <span>Aus</span>
          </button>
        </div>
      </div>
    </SkoolzModalFrame>
  );
};

export const DirectAccessModal: React.FC = () => {
  const {
    theme,
    localBundle,
    showDirectAccess,
    setShowDirectAccess,
    openWorkspaceSection,
    selectTab,
  } = useSkoolz();

  if (!showDirectAccess) return null;

  const shortcuts = [
    {
      label: 'CE-Ordner öffnen (Klinge)',
      Icon: FolderOpen,
      action: () => openWorkspaceSection(WorkspaceSection.FOLDERS),
    },
    {
      label: 'Shankzz KI-Tutor',
      Icon: Bot,
      action: () => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.AI),
    },
    {
      label: 'Arbeitsblatt-Scanner',
      Icon: QrCode,
      action: () => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.SCANNER),
    },
    {
      label: 'Pflegias Bibliothek',
      Icon: School,
      action: () => openWorkspaceSection(WorkspaceSection.PFLEGIAS),
    },
    {
      label: 'Galaxy Watch Spicker (Ratte & Shankzz)',
      Icon: Watch,
      action: () => selectTab(MainTab.WATCH),
    },
  ];

  return (
    <SkoolzModalFrame theme={theme} title="Direktzugriff" onClose={() => setShowDirectAccess(false)}>
      <div className="space-y-2.5">
        {shortcuts.map(({ label, Icon, action }) => (
          <button
            key={label}
            type="button"
            onClick={() => {
              setShowDirectAccess(false);
              action();
            }}
            className="w-full flex items-center gap-3 rounded-2xl border p-3.5 text-left transition hover:brightness-110 cursor-pointer"
            style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border, color: theme.text }}
          >
            <Icon className="h-5 w-5" style={{ color: theme.accent }} />
            <span className="text-sm font-semibold">{label}</span>
          </button>
        ))}

        {localBundle.notifications.length > 0 && (
          <div className="pt-2 space-y-2">
            <div className="text-xs font-semibold" style={{ color: theme.textMuted }}>
              Letzte Mitteilungen
            </div>
            {localBundle.notifications.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="rounded-2xl border p-3 text-xs"
                style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
              >
                <div className="font-semibold" style={{ color: theme.accent }}>
                  {n.appName} · {n.time}
                </div>
                <div className="font-bold mt-0.5">{n.title}</div>
                <div style={{ color: theme.textMuted }}>{n.body}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SkoolzModalFrame>
  );
};

export const PinModalDialog: React.FC = () => {
  const { theme, pinModalPurpose, openPinModal, handlePinModalSubmit } = useSkoolz();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!pinModalPurpose) return null;

  const isUnlock = pinModalPurpose === 'UNLOCK_SCHOOL_MODE';

  const handleDigit = async (digit: string) => {
    setError(null);
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 6) {
      const ok = await handlePinModalSubmit(next);
      if (!ok) {
        setError('PIN stimmt nicht.');
        setPin('');
      } else {
        setPin('');
      }
    }
  };

  return (
    <SkoolzModalFrame
      theme={theme}
      title={isUnlock ? 'Schulmodus mit PIN beenden' : 'Neue 6-stellige PIN setzen'}
      onClose={() => {
        setPin('');
        setError(null);
        openPinModal(null);
      }}
      maxWidthClass="max-w-sm"
    >
      <p className="text-xs" style={{ color: theme.textMuted }}>
        {isUnlock
          ? 'Bitte gib deine 6-stellige PIN ein (oder 123 Test für App-Test).'
          : 'Gib deine neue 6-stellige PIN ein.'}
      </p>
      <PinKeypad
        theme={theme}
        pin={pin}
        errorText={error}
        onDigit={(d) => void handleDigit(d)}
        onBackspace={() => {
          setError(null);
          setPin((p) => p.slice(0, -1));
        }}
        onTestBypass={
          isUnlock
            ? () => {
                void handlePinModalSubmit('123123');
              }
            : undefined
        }
      />
    </SkoolzModalFrame>
  );
};

export const DevicePairingModal: React.FC = () => {
  const {
    theme,
    settings,
    showDevicePairingDialog,
    setShowDevicePairingDialog,
    pairPhoneDevice,
    disconnectPhoneDevice,
    pairWatchDevice,
    disconnectWatchDevice,
  } = useSkoolz();

  const [phoneName, setPhoneName] = useState('Samsung Galaxy S25');
  const [watchName, setWatchName] = useState('Galaxy Watch 7');

  if (!showDevicePairingDialog) return null;

  return (
    <SkoolzModalFrame theme={theme} title="Geräte-Kopplung" onClose={() => setShowDevicePairingDialog(false)}>
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Skoolz Companion Handy (Bong)</span>
            <SkoolzBadge theme={theme} text={settings.phoneConnected ? 'Verbunden' : 'Getrennt'} tone={settings.phoneConnected ? 'success' : 'neutral'} />
          </div>
          {settings.phoneConnected ? (
            <div className="flex items-center justify-between rounded-2xl border p-3" style={{ borderColor: theme.border }}>
              <span className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {settings.phoneDeviceName}
              </span>
              <button
                type="button"
                onClick={disconnectPhoneDevice}
                className="rounded-xl border px-3 py-1 text-xs font-semibold cursor-pointer"
                style={{ borderColor: theme.border }}
              >
                Trennen
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                value={phoneName}
                onChange={(e) => setPhoneName(e.target.value)}
                placeholder="Handy-Name"
                className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                style={{ borderColor: theme.border }}
              />
              <button
                type="button"
                onClick={() => pairPhoneDevice(phoneName)}
                className="w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                Handy jetzt koppeln
              </button>
            </div>
          )}
        </div>

        <hr style={{ borderColor: theme.border }} />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold">Galaxy Watch Companion (Ratte & Shankzz)</span>
            <SkoolzBadge theme={theme} text={settings.watchConnected ? 'Verbunden' : 'Getrennt'} tone={settings.watchConnected ? 'success' : 'neutral'} />
          </div>
          {settings.watchConnected ? (
            <div className="flex items-center justify-between rounded-2xl border p-3" style={{ borderColor: theme.border }}>
              <span className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                {settings.watchDeviceName}
              </span>
              <button
                type="button"
                onClick={disconnectWatchDevice}
                className="rounded-xl border px-3 py-1 text-xs font-semibold cursor-pointer"
                style={{ borderColor: theme.border }}
              >
                Trennen
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <input
                value={watchName}
                onChange={(e) => setWatchName(e.target.value)}
                placeholder="Uhr-Name"
                className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
                style={{ borderColor: theme.border }}
              />
              <button
                type="button"
                onClick={() => pairWatchDevice(watchName)}
                className="w-full rounded-xl py-2.5 text-sm font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                Galaxy Watch koppeln
              </button>
            </div>
          )}
        </div>
      </div>
    </SkoolzModalFrame>
  );
};
