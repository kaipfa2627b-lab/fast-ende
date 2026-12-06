import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Folder,
  FolderOpen,
  Globe,
  ImagePlus,
  Lock,
  MessageSquare,
  Presentation,
  QrCode,
  Send,
  Sparkles,
} from 'lucide-react';
import { characterById } from '../data/initialData';
import { useSkoolz } from '../context/SkoolzContext';
import { SkoolzCard } from '../components/SkoolzCard';
import { SkoolzBadge, SkoolzTickRulerProgress } from '../components/SkoolzUi';
import { APP_CATEGORIES, LearningToolTab, WorkspaceSection } from '../types/skoolz';

export const LauncherScreen: React.FC = () => {
  const {
    theme,
    settings,
    subjects,
    documents,
    flashcards,
    tasks,
    planner,
    localBundle,
    selectedSubjectId,
    companion,
    openWorkspaceSection,
    selectSubject,
    toggleTaskDone,
    setTimetableImageUri,
    sendTutorMessage,
    showToast,
  } = useSkoolz();

  const [quickPrompt, setQuickPrompt] = useState('');
  const [messageFilter, setMessageFilter] = useState<'Alle' | 'Kurse' | 'Hinweise'>('Alle');
  const [appCategoryFilter, setAppCategoryFilter] = useState<string>('Alle');
  const [clockBadgeText, setClockBadgeText] = useState('');
  const timetableInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      setClockBadgeText(
        `${d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })} · ${d.toLocaleDateString('de-DE', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
        })}`
      );
    };
    fmt();
    const id = setInterval(fmt, 15000);
    return () => clearInterval(id);
  }, []);

  const masteredCards = flashcards.filter((c) => c.mastered).length;
  const totalCards = flashcards.length;
  const cardPercent = totalCards > 0 ? Math.round((masteredCards * 100) / totalCards) : 0;
  const openTasksCount = tasks.filter((t) => !t.done).length;
  const avgProgress =
    subjects.length > 0 ? Math.round(subjects.reduce((acc, s) => acc + s.progress, 0) / subjects.length) : 0;
  const activeSubjectName =
    subjects.find((s) => s.id === selectedSubjectId)?.name ?? subjects[0]?.name ?? 'CE-Ordner';

  const shankzzChar = characterById('shankzz');

  const handleTimetableUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setTimetableImageUri(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickAsk = () => {
    if (!quickPrompt.trim()) {
      openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.AI);
      return;
    }
    const q = quickPrompt.trim();
    setQuickPrompt('');
    openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.AI);
    void sendTutorMessage(q);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 pt-4 pb-28">
      {/* Top Welcome Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <img
            src="/assets/skoolz/images/img_bone31_icon.jpg"
            alt="$koolZZ HS"
            className="h-12 w-12 rounded-2xl object-cover border"
            style={{ borderColor: theme.border }}
          />
          <div>
            <div className="text-xs font-medium" style={{ color: theme.textMuted }}>
              Willkommen zurück · {settings.className}
            </div>
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: theme.text }}>
              {settings.name}
            </h1>
          </div>
        </div>

        <div
          className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium"
          style={{ backgroundColor: theme.surface, borderColor: theme.border, color: theme.text }}
        >
          <Calendar className="h-3.5 w-3.5" style={{ color: theme.accent }} />
          <span>{clockBadgeText || 'Bereit'}</span>
        </div>
      </div>

      {/* Main 2-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 space-y-4">
          {/* Summary Pair */}
          <div
            ref={(el) => companion.anchorRegistry.register('launcher_progress', el)}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            <SkoolzCard theme={theme} onClick={() => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.CARDS)}>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl border"
                  style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border, color: theme.accent }}
                >
                  <Sparkles className="h-4 w-4" />
                </div>
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border }}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
              <div className="font-bold text-base">Lernfortschritt</div>
              <div className="text-xs mt-0.5 mb-3 truncate" style={{ color: theme.textMuted }}>
                {masteredCards} von {totalCards} Lernkarten sicher
              </div>
              <SkoolzTickRulerProgress theme={theme} progressPercent={cardPercent} segments={18} />
              <div className="mt-2 flex justify-between font-mono text-[11px]">
                <span style={{ color: theme.textMuted }}>0%</span>
                <span className="font-bold">{cardPercent}%</span>
              </div>
            </SkoolzCard>

            <SkoolzCard theme={theme} onClick={() => openWorkspaceSection(WorkspaceSection.FOLDERS)}>
              <div className="flex items-center justify-between mb-3">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl border"
                  style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border, color: theme.accent }}
                >
                  <FolderOpen className="h-4 w-4" />
                </div>
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full border"
                  style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border }}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </div>
              </div>
              <div className="font-bold text-base">CE-Ordner & Material</div>
              <div className="text-xs mt-0.5 mb-3 truncate" style={{ color: theme.textMuted }}>
                {documents.length} Notizen · {localBundle.files.length} Dateien · {openTasksCount} Aufgaben offen
              </div>
              <SkoolzTickRulerProgress theme={theme} progressPercent={avgProgress} segments={18} />
              <div className="mt-2 flex justify-between font-mono text-[11px]">
                <span style={{ color: theme.textMuted }}>0</span>
                <span className="font-bold">{subjects.length} Fächer</span>
              </div>
            </SkoolzCard>
          </div>

          {/* Quick AI Card (Shankzz System-KI) */}
          <div ref={(el) => companion.anchorRegistry.register('launcher_ai_quick', el)}>
          <SkoolzCard theme={theme}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-3 min-w-0">
                <img src={shankzzChar.imageSrc} alt="Shankzz" className="h-10 w-10 object-contain shrink-0" />
                <div className="min-w-0">
                  <div className="font-bold text-base truncate">Shankzz KI-Schnellfrage</div>
                  <div className="text-xs truncate" style={{ color: theme.textMuted }}>
                    Interne App-KI · Fachbezug: {activeSubjectName}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.AI)}
                className="flex h-8 w-8 items-center justify-center rounded-full border shrink-0 cursor-pointer"
                style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border }}
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-2">
              <input
                value={quickPrompt}
                onChange={(e) => setQuickPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleQuickAsk()}
                placeholder="Begriff oder Lernfrage an Shankzz stellen …"
                className="flex-1 rounded-2xl border bg-transparent px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-cyan-400/50"
                style={{ borderColor: theme.border, color: theme.text }}
              />
              <button
                type="button"
                onClick={handleQuickAsk}
                className="inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-sm font-bold transition hover:brightness-110 cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                <Send className="h-4 w-4" />
                <span>Fragen</span>
              </button>
            </div>
          </SkoolzCard>
          </div>

          {/* Tasks Check Card */}
          <SkoolzCard theme={theme}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-base">Aufgaben-Schnellcheck</div>
              <button
                type="button"
                onClick={() => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.TASKS)}
                className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer"
                style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border }}
              >
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
            {tasks.length === 0 ? (
              <p className="text-xs" style={{ color: theme.textMuted }}>
                Keine Aufgaben hinterlegt.
              </p>
            ) : (
              <div className="space-y-2">
                {tasks.slice(0, 4).map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleTaskDone(task.id)}
                    className="w-full flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition hover:brightness-110 cursor-pointer"
                    style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
                  >
                    {task.done ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0" style={{ color: theme.textMuted }} />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-semibold truncate ${task.done ? 'line-through opacity-60' : ''}`}>
                        {task.title}
                      </div>
                      <div className="text-[11px] truncate" style={{ color: theme.textMuted }}>
                        {task.subject}
                      </div>
                    </div>
                    <span className="font-mono text-[11px] shrink-0" style={{ color: theme.textMuted }}>
                      {task.dueDate}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </SkoolzCard>
        </div>

        {/* Right Column: Timetable + Message Center */}
        <div className="lg:col-span-5 space-y-4">
          <div ref={(el) => companion.anchorRegistry.register('launcher_schedule', el)}>
          <SkoolzCard theme={theme}>
            <div className="flex items-center justify-between mb-3">
              <div className="font-bold text-base">Stundenplan</div>
              <input
                ref={timetableInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleTimetableUpload}
              />
              <button
                type="button"
                onClick={() => timetableInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer hover:brightness-110"
                style={{ borderColor: theme.border, color: theme.text }}
              >
                <ImagePlus className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                <span>Foto</span>
              </button>
            </div>

            {localBundle.timetableImageUri && (
              <img
                src={localBundle.timetableImageUri}
                alt="Stundenplan Foto"
                className="mb-3 h-36 w-full rounded-2xl object-cover border"
                style={{ borderColor: theme.border }}
              />
            )}

            <div
              className="rounded-2xl border p-3 space-y-2"
              style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
            >
              {planner.slice(0, 4).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold truncate">
                    {entry.day.slice(0, 2)} · {entry.subject}
                  </span>
                  <span className="font-mono shrink-0" style={{ color: theme.textMuted }}>
                    {entry.timeRange}
                  </span>
                </div>
              ))}
            </div>
          </SkoolzCard>
          </div>

          <SkoolzCard theme={theme}>
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="h-4 w-4" style={{ color: theme.accent }} />
              <div className="font-bold text-base truncate">Mitteilungs-Center · Bong Bridge</div>
            </div>

            <div className="flex gap-2 mb-3 overflow-x-auto">
              {(['Alle', 'Kurse', 'Hinweise'] as const).map((label) => {
                const sel = messageFilter === label;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setMessageFilter(label)}
                    className="rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition"
                    style={{
                      backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                      borderColor: sel ? theme.accent : theme.border,
                      color: sel ? theme.onAccent : theme.text,
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {(messageFilter === 'Alle' || messageFilter === 'Kurse') &&
                localBundle.whatsAppChats.map((chat) => {
                  const blocked = settings.schoolModeActive && !chat.allowedInSchoolMode;
                  return (
                    <div
                      key={chat.id}
                      className="flex items-center gap-2.5 rounded-2xl border px-3 py-2 text-xs"
                      style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
                    >
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: blocked ? theme.textMuted : '#10B981' }}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-bold truncate" style={{ color: blocked ? theme.textMuted : theme.text }}>
                          {chat.sender}
                        </div>
                        <div className="truncate" style={{ color: theme.textMuted }}>
                          {blocked ? 'Im Schulmodus pausiert' : chat.preview}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono text-[10px]" style={{ color: theme.textMuted }}>
                          {chat.time}
                        </div>
                        {!blocked && chat.unread > 0 && <SkoolzBadge theme={theme} text={String(chat.unread)} />}
                      </div>
                    </div>
                  );
                })}

              {(messageFilter === 'Alle' || messageFilter === 'Hinweise') &&
                localBundle.notifications.slice(0, 3).map((n) => (
                  <div
                    key={n.id}
                    className="flex items-center gap-2.5 rounded-2xl border px-3 py-2 text-xs"
                    style={{ backgroundColor: theme.canvas, borderColor: theme.border }}
                  >
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: theme.accent }} />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold truncate">
                        {n.appName} · {n.category}
                      </div>
                      <div className="truncate" style={{ color: theme.textMuted }}>
                        {n.title}: {n.body}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] shrink-0" style={{ color: theme.textMuted }}>
                      {n.time}
                    </span>
                  </div>
                ))}
            </div>
          </SkoolzCard>
        </div>
      </div>

      {/* Quick Tools Row */}
      <div className="grid grid-cols-3 gap-3">
        <SkoolzCard theme={theme} onClick={() => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.SCANNER)}>
          <QrCode className="h-5 w-5 mb-2" style={{ color: theme.accent }} />
          <div className="text-sm font-bold">Scanner</div>
          <div className="text-xs" style={{ color: theme.textMuted }}>
            Foto → Lernblatt
          </div>
        </SkoolzCard>

        <SkoolzCard theme={theme} onClick={() => openWorkspaceSection(WorkspaceSection.LEARNING, LearningToolTab.SLIDES)}>
          <Presentation className="h-5 w-5 mb-2" style={{ color: theme.accent }} />
          <div className="text-sm font-bold">PowerPoint</div>
          <div className="text-xs" style={{ color: theme.textMuted }}>
            5 Folien (.pptx)
          </div>
        </SkoolzCard>

        <SkoolzCard theme={theme} onClick={() => openWorkspaceSection(WorkspaceSection.PFLEGIAS)}>
          <BookOpen className="h-5 w-5 mb-2" style={{ color: theme.accent }} />
          <div className="text-sm font-bold">Pflegias</div>
          <div className="text-xs" style={{ color: theme.textMuted }}>
            {localBundle.books.length} Bände
          </div>
        </SkoolzCard>
      </div>

      {/* CE Folders Carousel */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Deine CE-Ordner</h2>
          <span className="font-mono text-xs font-semibold" style={{ color: theme.accent }}>
            {documents.length} Dokumente
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {subjects.map((subj) => (
            <div key={subj.id} className="w-60 shrink-0">
              <SkoolzCard
                theme={theme}
                onClick={() => {
                  selectSubject(subj.id);
                  openWorkspaceSection(WorkspaceSection.FOLDERS);
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Folder className="h-4 w-4" style={{ color: theme.accent }} />
                  <SkoolzBadge theme={theme} text={subj.ceReihe} />
                </div>
                <div className="text-sm font-bold line-clamp-2 min-h-[2.5rem]">{subj.name}</div>
                <div className="text-xs mt-1 mb-3" style={{ color: theme.textMuted }}>
                  {subj.teacher} · {subj.room}
                </div>
                <SkoolzTickRulerProgress theme={theme} progressPercent={subj.progress} segments={16} />
                <div className="font-mono text-[11px] mt-1.5" style={{ color: theme.textMuted }}>
                  Fortschritt {subj.progress}%
                </div>
              </SkoolzCard>
            </div>
          ))}
        </div>
      </div>

      {/* Apps Launcher nach alten Kategorien */}
      <div ref={(el) => companion.anchorRegistry.register('launcher_apps', el)}>
      <SkoolzCard theme={theme}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="text-base font-bold">Apps & Lernportale</div>
          <SkoolzBadge theme={theme} text={settings.schoolModeActive ? 'Schulmodus' : 'Frei'} />
        </div>

        <div className="flex gap-2 mb-3 overflow-x-auto pb-1">
          {(['Alle', ...APP_CATEGORIES] as const).map((cat) => {
            const sel = appCategoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setAppCategoryFilter(cat)}
                className="shrink-0 rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition"
                style={{
                  backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                  borderColor: sel ? theme.accent : theme.border,
                  color: sel ? theme.onAccent : theme.text,
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {localBundle.apps
            .filter((app) => appCategoryFilter === 'Alle' || app.category === appCategoryFilter)
            .map((app) => {
              const blocked = settings.schoolModeActive && !app.allowedInSchoolMode;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => {
                    if (blocked) {
                      showToast(`${app.name} ist im Schulmodus gesperrt`);
                    } else if (app.url === 'internal://pflegias') {
                      openWorkspaceSection(WorkspaceSection.PFLEGIAS);
                    } else {
                      const a = document.createElement('a');
                      a.href = app.url;
                      a.target = '_blank';
                      a.rel = 'noopener noreferrer';
                      a.click();
                    }
                  }}
                  className="flex items-center gap-3 rounded-2xl border p-3 text-left transition hover:brightness-110 cursor-pointer"
                  style={{
                    backgroundColor: blocked ? theme.surfaceMuted : theme.canvas,
                    borderColor: theme.border,
                  }}
                >
                  {blocked ? (
                    <Lock className="h-4 w-4 shrink-0" style={{ color: theme.textMuted }} />
                  ) : (
                    <Globe className="h-4 w-4 shrink-0" style={{ color: theme.accent }} />
                  )}
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate" style={{ color: blocked ? theme.textMuted : theme.text }}>
                      {app.name}
                    </div>
                    <div className="text-[11px]" style={{ color: theme.textMuted }}>
                      {blocked ? 'Gesperrt' : app.category}
                    </div>
                  </div>
                </button>
              );
            })}
        </div>
      </SkoolzCard>
      </div>
    </div>
  );
};
