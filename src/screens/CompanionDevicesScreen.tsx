import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  EyeOff,
  FileUp,
  FlipHorizontal,
  Lock,
  Mail,
  MessageCircle,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  Smartphone,
  Trash2,
  Watch,
} from 'lucide-react';
import { characterById, watchStickers } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { CompanionOverlay } from '../components/CompanionOverlay';
import { SkoolzCard } from '../components/SkoolzCard';
import { SkoolzBadge } from '../components/SkoolzUi';
import { MainTab } from '../types/skoolz';

export const GmailCompanionScreen: React.FC = () => {
  const {
    theme,
    settings,
    localBundle,
    companion,
    syncBongGmailAndWhatsApp,
    sendWhatsAppCourseMessage,
  } = useSkoolz();

  const [replyChatId, setReplyChatId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [channelTab, setChannelTab] = useState<'all' | 'gmail' | 'whatsapp'>('gmail');

  const bong = characterById('blub');
  const filteredChats = localBundle.whatsAppChats.filter((c) => {
    if (channelTab === 'gmail') return c.sender.toLowerCase().includes('gmail');
    if (channelTab === 'whatsapp') return !c.sender.toLowerCase().includes('gmail');
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28">
      {/* Bong Gmail & Kurs-Postfach Header */}
      <div ref={(el) => companion.anchorRegistry.register('gmail_actions', el)}>
      <SkoolzCard theme={theme}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={bong.imageSrc} alt={bong.name} className="h-12 w-12 object-contain" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base">Gmail · Kurs-Postfach</span>
                <SkoolzBadge theme={theme} text="Bong · Mail & WhatsApp" />
              </div>
              <div className="text-xs" style={{ color: theme.textMuted }}>
                Getrennt vom Handy-Scanner · Mails & Lerngruppen im Schulmodus gefiltert
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="https://mail.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold hover:brightness-110"
              style={{ borderColor: theme.border, color: theme.text }}
            >
              <Mail className="h-3.5 w-3.5" style={{ color: theme.accent }} />
              <span>Gmail öffnen</span>
            </a>
            <button
              type="button"
              onClick={syncBongGmailAndWhatsApp}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Postfach abgleichen</span>
            </button>
          </div>
        </div>
      </SkoolzCard>
      </div>

      {/* Gmail & WhatsApp Kurse */}
      <div ref={(el) => companion.anchorRegistry.register('gmail_inbox', el)}>
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-base">Eingang · Gmail & Kurse</div>
          <div className="flex gap-1.5">
            {([
              { key: 'gmail', label: 'Gmail' },
              { key: 'whatsapp', label: 'WhatsApp' },
              { key: 'all', label: 'Alle' },
            ] as const).map((tab) => {
              const sel = channelTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setChannelTab(tab.key)}
                  className="rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                    borderColor: sel ? theme.accent : theme.border,
                    color: sel ? theme.onAccent : theme.text,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          {filteredChats.map((chat) => {
            const blocked = settings.schoolModeActive && !chat.allowedInSchoolMode;
            const isGmail = chat.sender.toLowerCase().includes('gmail');
            const isReplying = replyChatId === chat.id;
            return (
              <div
                key={chat.id}
                className="rounded-2xl border p-3 space-y-2"
                style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isGmail ? (
                      <Mail className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                    ) : (
                      <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate" style={{ color: blocked ? theme.textMuted : theme.text }}>
                        {chat.sender}
                      </div>
                      <div className="text-xs truncate" style={{ color: theme.textMuted }}>
                        {blocked ? 'Im Schulmodus pausiert (Privat-Filter)' : chat.preview}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {blocked ? (
                      <Lock className="h-4 w-4" style={{ color: theme.textMuted }} />
                    ) : (
                      <>
                        {chat.unread > 0 && <SkoolzBadge theme={theme} text={`${chat.unread} neu`} />}
                        <button
                          type="button"
                          onClick={() => setReplyChatId(isReplying ? null : chat.id)}
                          className="rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer"
                          style={{ borderColor: theme.border, color: theme.text }}
                        >
                          Antworten
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {isReplying && !blocked && (
                  <div className="flex gap-2">
                    <input
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Nachricht über Bong senden..."
                      className="flex-1 rounded-xl border bg-transparent px-3 py-1.5 text-xs"
                      style={{ borderColor: theme.border, color: theme.text }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (replyText.trim()) {
                          sendWhatsAppCourseMessage(chat.id, replyText);
                          setReplyText('');
                          setReplyChatId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
                      style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                    >
                      <Send className="h-3 w-3" />
                      <span>Senden</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </SkoolzCard>
      </div>
    </div>
  );
};

export const PhoneCompanionScreen: React.FC = () => {
  const {
    theme,
    settings,
    subjects,
    selectedSubjectId,
    localBundle,
    companion,
    setShowDevicePairingDialog,
    uploadPhonePdfScan,
  } = useSkoolz();

  const [scanSubjectId, setScanSubjectId] = useState(selectedSubjectId || 'sub-ce02');
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const ratte = characterById('mouse');
  const phoneFiles = localBundle.files.filter((f) => f.kind === 'pdf');

  const handleRealFileScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadPhonePdfScan(
      scanSubjectId,
      file.name,
      `Vom Skoolz Handy hochgeladen (${file.name}, ${Math.max(1, Math.round(file.size / 1024))} KB).\nAutomatisch an Tablet-Ordner übertragen.`
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28">
      {/* Handy Companion Header */}
      <SkoolzCard theme={theme}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src={ratte.imageSrc} alt={ratte.name} className="h-12 w-12 object-contain" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-base">Skoolz Companion Handy</span>
                <SkoolzBadge theme={theme} text="Getrennt von Gmail" />
              </div>
              <div className="text-xs" style={{ color: settings.phoneConnected ? '#10B981' : theme.textMuted }}>
                {settings.phoneConnected ? `Verbunden: ${settings.phoneDeviceName}` : 'Nicht gekoppelt'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowDevicePairingDialog(true)}
            className="rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            {settings.phoneConnected ? 'Geräte-Status' : 'Handy koppeln'}
          </button>
        </div>
      </SkoolzCard>

      {/* Schnell PDF Scan */}
      <div ref={(el) => companion.anchorRegistry.register('phone_scanner', el)}>
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="h-5 w-5" style={{ color: theme.accent }} />
          <div className="font-bold text-base">Schnell-PDF-Scan vom Handy</div>
        </div>
        <p className="text-xs" style={{ color: theme.textMuted }}>
          Sendet ein gescanntes Arbeitsblatt direkt an den gewählten CE-Ordner und Dateimanager.
        </p>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {subjects.map((subj) => {
            const sel = subj.id === scanSubjectId;
            return (
              <button
                key={subj.id}
                type="button"
                onClick={() => setScanSubjectId(subj.id)}
                className="shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: sel ? theme.accentSoft : theme.surfaceMuted,
                  borderColor: sel ? theme.accent : theme.border,
                  color: sel ? theme.accent : theme.text,
                }}
              >
                {subj.name.slice(0, 24)}
              </button>
            );
          })}
        </div>

        <input ref={fileInputRef} type="file" accept=".pdf,image/*" className="hidden" onChange={handleRealFileScan} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => uploadPhonePdfScan(scanSubjectId)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-bold cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <FileUp className="h-4 w-4" />
            <span>Arbeitsblatt als PDF an Tablet senden</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <FileUp className="h-4 w-4" style={{ color: theme.accent }} />
            <span>Lokale Datei / Foto übertragen</span>
          </button>
        </div>
      </SkoolzCard>
      </div>

      {/* Übertragene Handy-Scans */}
      <div ref={(el) => companion.anchorRegistry.register('phone_files', el)}>
      <SkoolzCard theme={theme} className="space-y-2.5">
        <div className="font-bold text-base">Übertragene PDF-Scans ({phoneFiles.length})</div>
        {phoneFiles.map((file) => (
          <div
            key={file.id}
            className="flex items-center justify-between gap-3 rounded-2xl border px-3 py-2.5 text-xs"
            style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
          >
            <div className="min-w-0">
              <div className="font-semibold truncate">{file.name}</div>
              <div style={{ color: theme.textMuted }}>
                {file.folder} · {file.sizeLabel}
              </div>
            </div>
            <span className="font-mono text-[11px] shrink-0" style={{ color: theme.accent }}>
              {file.updatedAt}
            </span>
          </div>
        ))}
      </SkoolzCard>
      </div>
    </div>
  );
};

export const WatchCompanionScreen: React.FC = () => {
  const {
    theme,
    settings,
    planner,
    flashcards,
    documents,
    selectedSubjectId,
    watchMode,
    setWatchMode,
    watchTimerSecondsRemaining,
    watchTimerRunning,
    watchStealthCloaked,
    watchCompanion,
    tutorialActive,
    tutorialSteps,
    tutorialStepIndex,
    nextTutorialStep,
    prevTutorialStep,
    stopTutorial,
    startAreaTutorial,
    startFullTutorial,
    setShowDevicePairingDialog,
    setWatchStealthCloaked,
    toggleWatchTimer,
    resetWatchTimer,
    setWatchSticker,
    saveDocument,
    deleteDocument,
  } = useSkoolz();

  const [cardIndex, setCardIndex] = useState(0);
  const [flippedCardIdx, setFlippedCardIdx] = useState(-1);
  const [spickerTitle, setSpickerTitle] = useState('');
  const [spickerText, setSpickerText] = useState('');

  const activeTutorialStep = tutorialActive ? tutorialSteps[tutorialStepIndex] : undefined;
  const watchExternalTour =
    tutorialActive && activeTutorialStep?.useWatchOverlay
      ? {
          active: true,
          stepIndex: tutorialStepIndex,
          totalSteps: tutorialSteps.length,
          title: activeTutorialStep.title,
          onNext: nextTutorialStep,
          onPrev: prevTutorialStep,
          onStop: () => stopTutorial(false),
        }
      : undefined;

  const cheatDocs = documents.filter((d) => d.kind === 'Spickzettel');
  const activeSticker = watchStickers.find((s) => s.id === settings.watchStickerId) ?? watchStickers[0];
  const ratte = characterById('mouse');
  const shankzz = characterById('shankzz');

  const timerTotal = 25 * 60;
  const timerFraction = Math.max(0, Math.min(1, watchTimerSecondsRemaining / timerTotal));
  const timerRadius = 128;
  const timerCirc = 2 * Math.PI * timerRadius;
  const timerDashOffset = timerCirc * (1 - timerFraction);

  const min = Math.floor(watchTimerSecondsRemaining / 60);
  const sec = watchTimerSecondsRemaining % 60;
  const nextPlan = planner.find((p) => !p.completed) ?? planner[0];
  const currentCard = flashcards[Math.min(cardIndex, Math.max(0, flashcards.length - 1))];
  const showCloak = watchMode === 3 && watchStealthCloaked;

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 pt-4 pb-28">
      {/* Interactive Watch Area + Embedded 3D CompanionOverlay (Ratte & Shankzz) */}
      <div className="relative space-y-4">
        {/* Watch Header */}
        <SkoolzCard theme={theme} className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Watch className="h-6 w-6" style={{ color: theme.accent }} />
              <div>
                <div className="font-bold text-base">Galaxy Watch Companion · Ratte & Shankzz</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {settings.watchDeviceName} · Dieselben 3D-Animationen der Haupt-App
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  watchCompanion.walkToPoint(
                    { x: 0.72, y: 0.34 },
                    'Ratte auf der Smartwatch: Alle 3D-Animationen der Haupt-App laufen hier mit!',
                    'mouse'
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                style={{ borderColor: `${ratte.accentColor}66`, color: ratte.accentColor }}
              >
                <img src={ratte.imageSrc} alt="Ratte" className="h-4 w-4 object-contain" />
                <span>Ratte</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  watchCompanion.walkToPoint(
                    { x: 0.28, y: 0.36 },
                    'Shankzz auf der Smartwatch: Ich steuere Uhr & allgemeine System-KI parallel!',
                    'shankzz'
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
                style={{ borderColor: `${shankzz.accentColor}66`, color: shankzz.accentColor }}
              >
                <img src={shankzz.imageSrc} alt="Shankzz" className="h-4 w-4 object-contain" />
                <span>Shankzz</span>
              </button>
              <button
                type="button"
                onClick={() => setShowDevicePairingDialog(true)}
                className="rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{ borderColor: theme.border, color: theme.text }}
              >
                {settings.watchConnected ? 'Gekoppelt' : 'Koppeln'}
              </button>
            </div>
          </div>

          <div ref={(el) => watchCompanion.anchorRegistry.register('watch_modes', el)} className="grid grid-cols-4 gap-2">
            {(['Plan', 'Timer', 'Karten', 'Spicker'] as const).map((label, idx) => {
              const sel = watchMode === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setWatchMode(idx as 0 | 1 | 2 | 3);
                    if (idx !== 3) setWatchStealthCloaked(false);
                  }}
                  className="rounded-xl py-2 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                    color: sel ? theme.onAccent : theme.text,
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </SkoolzCard>

        {/* Interactive Watch Stage */}
        <SkoolzCard theme={theme} className="py-6">
          <div className="flex justify-center">
            <div
              ref={(el) => watchCompanion.anchorRegistry.register('watch_dial', el)}
              className="relative flex h-72 w-72 items-center justify-center rounded-full border-8 p-6 text-center shadow-2xl"
            style={{
              backgroundColor: theme.watchFace,
              borderColor: theme.bezel,
              color: theme.text,
            }}
          >
            {watchMode === 1 && (
              <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 280 280">
                <circle cx="140" cy="140" r={timerRadius} fill="none" stroke={theme.border} strokeWidth="9" />
                <circle
                  cx="140"
                  cy="140"
                  r={timerRadius}
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={timerCirc}
                  strokeDashoffset={timerDashOffset}
                />
              </svg>
            )}

            {(watchMode === 0 || showCloak) && (
              <div className="relative z-10 flex flex-col items-center space-y-1.5">
                {activeSticker.imageSrc && (
                  <img
                    src={activeSticker.imageSrc}
                    alt={activeSticker.label}
                    className="h-12 w-12 rounded-full object-contain p-1"
                    style={{ backgroundColor: theme.surfaceMuted }}
                  />
                )}
                <div className="text-[11px] font-semibold" style={{ color: theme.accent }}>
                  {settings.watchStickerNote}
                </div>
                <div className="text-sm font-bold leading-tight">
                  {nextPlan?.subject.slice(0, 24) ?? 'Stundenplan'}
                </div>
                <div className="font-mono text-[11px]" style={{ color: theme.textMuted }}>
                  {nextPlan?.timeRange ?? '08:00'} · {nextPlan?.room ?? 'R-108'}
                </div>
                {showCloak && (
                  <button
                    type="button"
                    onClick={() => setWatchStealthCloaked(false)}
                    className="mt-1 text-xs font-bold cursor-pointer"
                    style={{ color: theme.accent }}
                  >
                    Zurück
                  </button>
                )}
              </div>
            )}

            {watchMode === 1 && (
              <div className="relative z-10 flex flex-col items-center">
                <div className="text-[11px] font-bold tracking-wider" style={{ color: theme.accent }}>
                  LERN-TIMER
                </div>
                <div className="font-mono text-4xl font-bold my-2">
                  {String(min).padStart(2, '0')}:{String(sec).padStart(2, '0')}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleWatchTimer}
                    className="rounded-full p-2 hover:bg-white/10 cursor-pointer"
                    style={{ color: theme.accent }}
                  >
                    {watchTimerRunning ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => resetWatchTimer(25)}
                    className="rounded-full p-2 hover:bg-white/10 cursor-pointer"
                  >
                    <RotateCcw className="h-5 w-5" />
                  </button>
                </div>
              </div>
            )}

            {watchMode === 2 && (
              <div className="relative z-10 flex flex-col items-center space-y-2">
                <div className="text-[11px] font-bold" style={{ color: theme.accent }}>
                  KARTE {cardIndex + 1}/{Math.max(1, flashcards.length)}
                </div>
                <div className="text-xs leading-snug line-clamp-4 px-2">
                  {!currentCard
                    ? 'Keine Karten'
                    : flippedCardIdx === cardIndex
                      ? currentCard.back
                      : currentCard.front}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setFlippedCardIdx((prev) => (prev === cardIndex ? -1 : cardIndex))}
                    className="rounded-full p-2 hover:bg-white/10 cursor-pointer"
                    style={{ color: theme.accent }}
                  >
                    <FlipHorizontal className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (flashcards.length > 0) {
                        setCardIndex((i) => (i + 1) % flashcards.length);
                        setFlippedCardIdx(-1);
                      }
                    }}
                    className="rounded-full p-2 hover:bg-white/10 cursor-pointer"
                  >
                    <Play className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {watchMode === 3 && !showCloak && (
              <div className="relative z-10 flex flex-col items-center space-y-2 px-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold" style={{ color: theme.accent }}>
                    SPICKER
                  </span>
                  <button
                    type="button"
                    onClick={() => setWatchStealthCloaked(true)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold cursor-pointer"
                    style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                  >
                    <EyeOff className="h-3 w-3" />
                    <span>Tarnen</span>
                  </button>
                </div>
                <div className="text-xs font-bold">{cheatDocs[0]?.title ?? 'Kein Spickzettel'}</div>
                <div className="text-[11px] line-clamp-4" style={{ color: theme.textMuted }}>
                  {cheatDocs[0]?.content ?? 'Unten neuen Spicker anlegen.'}
                </div>
              </div>
            )}
          </div>
        </div>
      </SkoolzCard>

      {/* Watch Sticker Selector */}
      <div ref={(el) => watchCompanion.anchorRegistry.register('watch_stickers', el)}>
      <SkoolzCard theme={theme} className="space-y-2.5">
        <div className="font-bold text-sm">Zifferblatt-Sticker</div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {watchStickers.map((st) => {
            const sel = st.id === settings.watchStickerId;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setWatchSticker(st.id, st.subtitle)}
                className="shrink-0 flex items-center gap-2 rounded-2xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: sel ? theme.accentSoft : theme.surfaceMuted,
                  borderColor: sel ? theme.accent : theme.border,
                  color: theme.text,
                }}
              >
                {st.imageSrc && <img src={st.imageSrc} alt={st.label} className="h-6 w-6 rounded-full object-contain" />}
                <span>{st.label}</span>
              </button>
            );
          })}
        </div>
      </SkoolzCard>
      </div>

        {/* Embedded 2nd-Layer 3D Watch Companion Overlay (Ratte & Shankzz with identical 3D animations) */}
        <CompanionOverlay
          controller={watchCompanion}
          formFactor="watch"
          containerClassName="absolute inset-0 pointer-events-none z-20"
          summonLabel="Ratte & Shankzz"
          allowedCharacterIds={['mouse', 'shankzz']}
          volume={settings.volume / 100}
          externalTour={watchExternalTour}
          onStartAreaTour={() => startAreaTutorial(MainTab.WATCH)}
          onStartFullTutorial={() => startFullTutorial(MainTab.WATCH)}
        />
      </div>

      {/* Spicker CRUD */}
      <SkoolzCard theme={theme} className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="font-bold text-base">Spickzettel verwalten ({cheatDocs.length})</div>
          <button
            type="button"
            onClick={() => {
              setWatchMode(3);
              setWatchStealthCloaked(false);
            }}
            className="rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            Jetzt schummeln
          </button>
        </div>

        <div className="space-y-2">
          {cheatDocs.map((doc) => (
            <div
              key={doc.id}
              className="flex items-center justify-between gap-3 rounded-2xl border p-3"
              style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
            >
              <div className="min-w-0">
                <div className="font-semibold text-sm">{doc.title}</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {doc.content}
                </div>
              </div>
              <button
                type="button"
                onClick={() => deleteDocument(doc.id)}
                className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <input
          value={spickerTitle}
          onChange={(e) => setSpickerTitle(e.target.value)}
          placeholder="Spicker-Titel"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <textarea
          value={spickerText}
          onChange={(e) => setSpickerText(e.target.value)}
          rows={2}
          placeholder="Kurze Formel / Merksatz"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <button
          type="button"
          onClick={() => {
            if (spickerTitle.trim() && spickerText.trim()) {
              saveDocument({
                subjectId: selectedSubjectId || 'sub-ce02',
                title: spickerTitle,
                kind: 'Spickzettel',
                content: spickerText,
              });
              setSpickerTitle('');
              setSpickerText('');
            }
          }}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Spicker auf Uhr speichern</span>
        </button>
      </SkoolzCard>
    </div>
  );
};
