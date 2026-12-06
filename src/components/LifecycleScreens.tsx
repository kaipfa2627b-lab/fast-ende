import React, { useEffect, useState } from 'react';
import { Bell, Camera, CheckCircle2, ClipboardCheck, Lock, Mic, Power, ShieldAlert, Sparkles } from 'lucide-react';
import { useSkoolz } from '../context/SkoolzContext';
import { SkoolzCard } from './SkoolzCard';
import { PinKeypad, SkoolzBadge } from './SkoolzUi';

export const SkoolzPinAuthScreen: React.FC = () => {
  const {
    theme,
    settings,
    hasPinConfigured,
    isCloudAuthenticated,
    firebaseEmail,
    signInWithGoogle,
    signOutGoogle,
    createPinAndUnlock,
    verifyPinAndUnlock,
    unlockWithTestBypass,
  } = useSkoolz();
  const [pin, setPin] = useState('');
  const [firstEntry, setFirstEntry] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const title = !hasPinConfigured
    ? firstEntry === null
      ? '6-stellige PIN festlegen'
      : 'PIN zur Sicherheit bestätigen'
    : '$koolZZ HS entsperren';

  const handleDigit = async (digit: string) => {
    setErrorMsg(null);
    if (pin.length >= 6) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 6) {
      if (!hasPinConfigured) {
        if (firstEntry === null) {
          setFirstEntry(next);
          setPin('');
        } else if (firstEntry === next) {
          await createPinAndUnlock(next, false);
          setPin('');
          setFirstEntry(null);
        } else {
          setErrorMsg('PINs stimmen nicht überein. Bitte neu eingeben.');
          setFirstEntry(null);
          setPin('');
        }
      } else {
        const ok = await verifyPinAndUnlock(next);
        if (!ok) {
          setErrorMsg('Falsche PIN. Bitte erneut versuchen.');
          setPin('');
        }
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <SkoolzCard theme={theme} className="w-full max-w-md p-6 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2">
          <div className="relative">
            <img
              src="/assets/skoolz/images/img_bone31_icon.jpg"
              alt="$koolZZ HS"
              className="h-16 w-16 rounded-2xl object-cover border shadow-lg"
              style={{ borderColor: theme.accent }}
            />
            <span
              className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border"
              style={{ backgroundColor: theme.accentSoft, borderColor: theme.accent, color: theme.accent }}
            >
              <Lock className="h-3.5 w-3.5" />
            </span>
          </div>
          <SkoolzBadge theme={theme} text="$koolZZ HS · Sicherheits-PIN" />
          <h1 className="text-xl font-bold" style={{ color: theme.text }}>
            {title}
          </h1>
          <p className="text-xs" style={{ color: theme.textMuted }}>
            Konto: {settings.name} · {settings.className}
          </p>
        </div>

        <PinKeypad
          theme={theme}
          pin={pin}
          errorText={errorMsg}
          onDigit={(d) => void handleDigit(d)}
          onBackspace={() => {
            setErrorMsg(null);
            setPin((p) => p.slice(0, -1));
          }}
          onTestBypass={() => void unlockWithTestBypass()}
        />

        <div className="border-t pt-3 flex items-center justify-between gap-2 text-xs" style={{ borderColor: theme.border }}>
          <span className="truncate" style={{ color: theme.textMuted }}>
            {isCloudAuthenticated ? `Cloud: ${firebaseEmail}` : 'Cloud Sync optional (Google)'}
          </span>
          {isCloudAuthenticated ? (
            <button
              type="button"
              onClick={() => void signOutGoogle()}
              className="shrink-0 rounded-xl border px-3 py-1.5 font-semibold cursor-pointer"
              style={{ borderColor: theme.border, color: theme.text }}
            >
              Trennen
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="shrink-0 rounded-xl px-3 py-1.5 font-semibold cursor-pointer"
              style={{ backgroundColor: theme.accentSoft, color: theme.accent }}
            >
              Mit Google anmelden
            </button>
          )}
        </div>
      </SkoolzCard>
    </div>
  );
};

export const SkoolzBootScreen: React.FC = () => {
  const { theme, localBundle, activateShankzzOsAndPermissions, completeBootSetup } = useSkoolz();
  const [progress, setProgress] = useState(0);
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return Math.min(100, p + 5);
      });
    }, 45);
    return () => clearInterval(timer);
  }, []);

  const handleShankzzAutoSetup = async () => {
    setIsActivating(true);
    try {
      await activateShankzzOsAndPermissions();
    } finally {
      setIsActivating(false);
    }
  };

  const permChips = [
    { label: 'Kamera', status: localBundle.bootSetup.cameraGranted, icon: Camera },
    { label: 'Mitteilungen', status: localBundle.bootSetup.notificationsGranted, icon: Bell },
    { label: 'Audio/Stimme', status: localBundle.bootSetup.audioGranted ?? 'pending', icon: Mic },
    { label: 'Zwischenablage', status: localBundle.bootSetup.clipboardGranted ?? 'pending', icon: ClipboardCheck },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (progress / 100) * circumference;

  return (
    <div className="min-h-screen flex items-center justify-center p-5">
      <SkoolzCard theme={theme} className="w-full max-w-lg p-6 space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="relative h-36 w-36 flex items-center justify-center">
            <svg className="h-36 w-36 -rotate-90" viewBox="0 0 132 132">
              <circle cx="66" cy="66" r={radius} fill="none" stroke={theme.surfaceMuted} strokeWidth="10" />
              <circle
                cx="66"
                cy="66"
                r={radius}
                fill="none"
                stroke={theme.accent}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-100"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-2xl font-bold" style={{ color: theme.text }}>
                {progress}%
              </span>
              <span className="text-[11px]" style={{ color: theme.textMuted }}>
                Systemcheck
              </span>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2">
            <img
              src="/assets/skoolz/images/char_shankzz.png"
              alt="Shankzz OS"
              className="h-9 w-9 object-contain"
            />
            <SkoolzBadge theme={theme} text="Shankzz OS-Umbau & Einrichtung" />
          </div>

          <h1 className="mt-2 text-xl font-bold" style={{ color: theme.text }}>
            $koolZZ HS Tablet-Einrichtung
          </h1>
          <p className="mt-1 text-xs leading-relaxed" style={{ color: theme.textMuted }}>
            Shankzz übernimmt den Hauptapp-Betriebssystem-Umbau und holt automatisch alle benötigten Rechte vom Tablet.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {permChips.map((item) => {
            const Icon = item.icon;
            const granted = item.status === 'granted';
            return (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                style={{
                  backgroundColor: theme.surfaceMuted,
                  borderColor: granted ? '#10B981' : theme.border,
                }}
              >
                <span className="flex items-center gap-2 font-medium" style={{ color: theme.text }}>
                  <Icon className="h-4 w-4" style={{ color: granted ? '#10B981' : theme.accent }} />
                  {item.label}
                </span>
                {granted ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="h-4 w-4 text-amber-400" />
                )}
              </div>
            );
          })}
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            disabled={progress < 100 || isActivating}
            onClick={() => void handleShankzzAutoSetup()}
            className="w-full h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Sparkles className="h-4 w-4" />
            <span>
              {isActivating
                ? 'Shankzz holt Tablet-Rechte...'
                : 'Shankzz OS aktivieren & alle Rechte automatisch holen'}
            </span>
          </button>

          <button
            type="button"
            disabled={progress < 100}
            onClick={() =>
              completeBootSetup({
                cameraGranted: localBundle.bootSetup.cameraGranted,
                notificationsGranted: localBundle.bootSetup.notificationsGranted,
              })
            }
            className="w-full h-10 rounded-xl border text-xs font-semibold transition hover:bg-white/5 disabled:opacity-40 cursor-pointer"
            style={{ borderColor: theme.border, color: theme.textMuted }}
          >
            Ohne Auto-Check direkt öffnen
          </button>
        </div>
      </SkoolzCard>
    </div>
  );
};

export const OutroScreen: React.FC = () => {
  const { theme, finishOutroLock } = useSkoolz();

  useEffect(() => {
    const timer = setTimeout(() => {
      finishOutroLock();
    }, 1500);
    return () => clearTimeout(timer);
  }, [finishOutroLock]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6 text-center"
      style={{ backgroundColor: theme.watchFace }}
    >
      <Power className="h-16 w-16 animate-pulse" style={{ color: theme.accent }} />
      <p className="mt-4 text-base font-semibold" style={{ color: theme.text }}>
        $koolZZ HS wird gesperrt...
      </p>
    </div>
  );
};
