import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Download,
  FlipHorizontal,
  ImagePlus,
  Loader2,
  Save,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { characterById } from '../../data/initialData';
import { useSkoolz } from '../../context/SkoolzContext';
import { SkoolzCard } from '../../components/SkoolzCard';
import { SkoolzBadge } from '../../components/SkoolzUi';
import { LearningToolTab } from '../../types/skoolz';
import { exportSlidesAsPptx } from '../../utils/exportUtils';

export const WorkspaceLearningStudio: React.FC = () => {
  const {
    theme,
    subjects,
    flashcards,
    tasks,
    selectedSubjectId,
    learningToolTab,
    companion,
    selectLearningTab,
    chatMessages,
    tutorState,
    scanState,
    slideState,
    cardGenState,
    sendTutorMessage,
    analyzeWorksheetScan,
    saveDocument,
    generateSlidesWithAi,
    generateFlashcardsWithAi,
    toggleFlashcardMastered,
    deleteFlashcard,
    createFlashcard,
    createTask,
    toggleTaskDone,
    deleteTask,
    showToast,
  } = useSkoolz();

  const [tutorInput, setTutorInput] = useState('');
  const [scanImage, setScanImage] = useState<{ dataUrl: string; mimeType: string } | null>(null);
  const [scanNotes, setScanNotes] = useState('');
  const scanFileRef = useRef<HTMLInputElement | null>(null);

  const [slidesTopic, setSlidesTopic] = useState('');
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [cardSourceText, setCardSourceText] = useState('');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDue, setTaskDue] = useState('Morgen');

  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0];
  const activeSubjectName = activeSubject?.name ?? 'Allgemein';
  const shankzz = characterById('shankzz');

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScanImage({ dataUrl: reader.result, mimeType: file.type || 'image/jpeg' });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div
        ref={(el) => companion.anchorRegistry.register('ws_learning_tabs', el)}
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {Object.values(LearningToolTab).map((tab) => {
          const sel = tab === learningToolTab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => selectLearningTab(tab)}
              className="shrink-0 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: sel ? theme.accentSoft : theme.surface,
                borderColor: sel ? theme.accent : theme.border,
                color: sel ? theme.accent : theme.text,
              }}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {learningToolTab === LearningToolTab.AI && (
        <div className="space-y-3">
          <SkoolzCard theme={theme} muted>
            <div className="flex items-center gap-3">
              <img src={shankzz.imageSrc} alt="Shankzz" className="h-10 w-10 object-contain" />
              <div>
                <div className="font-bold text-sm">Shankzz · Interne KI & Lern-Tutor</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  Aktiver Kontext: {activeSubjectName} · Echtzeit-Streaming
                </div>
              </div>
            </div>
          </SkoolzCard>

          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {chatMessages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[86%] rounded-2xl border px-3.5 py-2.5 text-sm whitespace-pre-line"
                    style={{
                      backgroundColor: isUser ? theme.accent : theme.surface,
                      borderColor: isUser ? theme.accent : theme.border,
                      color: isUser ? theme.onAccent : theme.text,
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {tutorState.status === 'loading' && (
              <div className="flex items-center gap-2 text-xs p-2" style={{ color: theme.textMuted }}>
                <Loader2 className="h-4 w-4 animate-spin" style={{ color: theme.accent }} />
                <span>Shankzz denkt nach...</span>
              </div>
            )}

            {tutorState.status === 'streaming' && tutorState.partialText && (
              <SkoolzCard theme={theme}>
                <div className="text-sm whitespace-pre-line">{tutorState.partialText}</div>
              </SkoolzCard>
            )}

            {tutorState.status === 'error' && tutorState.error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-400">
                {tutorState.error}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <input
              value={tutorInput}
              onChange={(e) => setTutorInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && tutorInput.trim()) {
                  void sendTutorMessage(tutorInput);
                  setTutorInput('');
                }
              }}
              placeholder="Frage an Shankzz KI stellen..."
              className="flex-1 rounded-2xl border bg-transparent px-3.5 py-2.5 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
            <button
              type="button"
              disabled={tutorState.status === 'loading' || tutorState.status === 'streaming'}
              onClick={() => {
                if (tutorInput.trim()) {
                  void sendTutorMessage(tutorInput);
                  setTutorInput('');
                }
              }}
              className="rounded-2xl px-4 py-2.5 font-bold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {learningToolTab === LearningToolTab.SCANNER && (
        <div className="space-y-4">
          <SkoolzCard theme={theme} className="space-y-3">
            <div className="font-bold text-base">Buch- & Arbeitsblatt-Scanner</div>
            <p className="text-xs" style={{ color: theme.textMuted }}>
              Bild auswählen oder Notizen eingeben. Die interne KI extrahiert Text & Prüfungs-Kernpunkte.
            </p>
            <input
              ref={scanFileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleImagePick}
            />
            <button
              type="button"
              onClick={() => scanFileRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border py-2.5 text-xs font-semibold cursor-pointer"
              style={{ borderColor: theme.border, color: theme.text }}
            >
              <ImagePlus className="h-4 w-4" style={{ color: theme.accent }} />
              <span>Arbeitsblatt-Foto wählen / aufnehmen</span>
            </button>

            {scanImage && (
              <img
                src={scanImage.dataUrl}
                alt="Gewähltes Arbeitsblatt"
                className="h-44 w-full rounded-2xl object-cover border"
                style={{ borderColor: theme.border }}
              />
            )}

            <textarea
              value={scanNotes}
              onChange={(e) => setScanNotes(e.target.value)}
              rows={3}
              placeholder="Optionaler Arbeitsblatt-Text / Notizen"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />

            <button
              type="button"
              disabled={(!scanImage && !scanNotes.trim()) || scanState.status === 'loading'}
              onClick={() =>
                void analyzeWorksheetScan(
                  scanImage?.dataUrl ?? null,
                  scanImage?.mimeType ?? 'image/jpeg',
                  scanNotes,
                  selectedSubjectId || 'sub-ce02'
                )
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              {scanState.status === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>Mit KI analysieren</span>
            </button>
          </SkoolzCard>

          {scanState.status === 'error' && scanState.error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-400">
              {scanState.error}
            </div>
          )}

          {scanState.status === 'success' && scanState.data && (
            <SkoolzCard theme={theme} className="space-y-2.5">
              <SkoolzBadge theme={theme} text="Analyse bereit" />
              <div className="font-bold text-base">{scanState.data.suggestedTitle}</div>
              <p className="text-sm">{scanState.data.aiAnalysis}</p>
              {scanState.data.keyPoints.map((kp, i) => (
                <div key={i} className="text-xs font-medium" style={{ color: theme.accent }}>
                  • {kp}
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  saveDocument({
                    subjectId: selectedSubjectId || 'sub-ce02',
                    title: scanState.data!.suggestedTitle,
                    kind: 'Arbeitsblatt',
                    content: scanState.data!.extractedText,
                    aiSummary: scanState.data!.aiAnalysis,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                <Save className="h-4 w-4" />
                <span>Als Arbeitsblatt in Ordner speichern</span>
              </button>
            </SkoolzCard>
          )}
        </div>
      )}

      {learningToolTab === LearningToolTab.SLIDES && (
        <div className="space-y-4">
          <SkoolzCard theme={theme} className="space-y-3">
            <div className="font-bold text-base">PowerPoint (.pptx) Generator</div>
            <p className="text-xs" style={{ color: theme.textMuted }}>
              Erzeugt eine 5-Folien Präsentation aus deinem Ordnerstoff als echte .pptx-Datei.
            </p>
            <input
              value={slidesTopic}
              onChange={(e) => setSlidesTopic(e.target.value)}
              placeholder="Thema (z.B. 6R-Regel & Infusionstherapie)"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              disabled={slideState.status === 'loading'}
              onClick={() => void generateSlidesWithAi(selectedSubjectId || 'sub-ce04', slidesTopic)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              {slideState.status === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>5-Folien Präsentation erstellen</span>
            </button>
          </SkoolzCard>

          {slideState.status === 'error' && slideState.error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/15 p-3 text-xs text-rose-400">
              {slideState.error}
            </div>
          )}

          {slideState.status === 'success' && slideState.data && (
            <div className="space-y-2.5">
              <SkoolzCard theme={theme} muted className="space-y-2">
                <div className="font-bold text-base">{slideState.data.title}</div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {slideState.data.subtitle}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void exportSlidesAsPptx(slideState.data!).then((name) =>
                      showToast(`PowerPoint gespeichert: ${name}`)
                    );
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
                  style={{ backgroundColor: theme.accent, color: theme.onAccent }}
                >
                  <Download className="h-4 w-4" />
                  <span>.pptx Datei herunterladen</span>
                </button>
              </SkoolzCard>

              {slideState.data.slides.map((page, idx) => (
                <SkoolzCard key={idx} theme={theme}>
                  <div className="font-bold text-sm mb-1" style={{ color: theme.accent }}>
                    {page.heading}
                  </div>
                  {page.bullets.map((b, bi) => (
                    <div key={bi} className="text-xs leading-relaxed">
                      • {b}
                    </div>
                  ))}
                </SkoolzCard>
              ))}
            </div>
          )}
        </div>
      )}

      {learningToolTab === LearningToolTab.CARDS && (
        <div className="space-y-3">
          <SkoolzCard theme={theme} className="space-y-2.5">
            <div className="font-bold text-sm">KI-Lernkarten generieren ({activeSubjectName})</div>
            <input
              value={cardSourceText}
              onChange={(e) => setCardSourceText(e.target.value)}
              placeholder="Leer lassen für aktuellen Ordner-Inhalt oder Thema eingeben..."
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              disabled={cardGenState.status === 'loading'}
              onClick={() => void generateFlashcardsWithAi(activeSubjectName, cardSourceText, 5)}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              {cardGenState.status === 'loading' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              <span>5 Lernkarten mit KI erstellen</span>
            </button>
            {cardGenState.status === 'error' && cardGenState.error && (
              <div className="text-xs text-rose-400">{cardGenState.error}</div>
            )}
          </SkoolzCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {flashcards.map((card) => {
              const flipped = Boolean(flippedIds[card.id]);
              return (
                <SkoolzCard
                  key={card.id}
                  theme={theme}
                  muted={flipped}
                  onClick={() => setFlippedIds((prev) => ({ ...prev, [card.id]: !prev[card.id] }))}
                >
                  <div className="flex items-center justify-between mb-2">
                    <SkoolzBadge theme={theme} text={flipped ? 'Antwort' : `Frage · ${card.subject.slice(0, 16)}`} />
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => toggleFlashcardMastered(card.id)}
                        className="p-1 cursor-pointer"
                      >
                        {card.mastered ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Circle className="h-4 w-4" style={{ color: theme.textMuted }} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteFlashcard(card.id)}
                        className="p-1 text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="text-sm font-semibold min-h-[2.5rem]">{flipped ? card.back : card.front}</div>
                  <div className="mt-2 flex items-center gap-1 text-[11px]" style={{ color: theme.textMuted }}>
                    <FlipHorizontal className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                    <span>Tippen zum Umdrehen</span>
                  </div>
                </SkoolzCard>
              );
            })}
          </div>

          <SkoolzCard theme={theme} className="space-y-2.5">
            <div className="font-bold text-sm">Eigene Lernkarte anlegen</div>
            <input
              value={newFront}
              onChange={(e) => setNewFront(e.target.value)}
              placeholder="Frage"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={newBack}
              onChange={(e) => setNewBack(e.target.value)}
              placeholder="Antwort"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              onClick={() => {
                if (newFront.trim() && newBack.trim()) {
                  createFlashcard(activeSubjectName, newFront, newBack);
                  setNewFront('');
                  setNewBack('');
                }
              }}
              className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Karte speichern
            </button>
          </SkoolzCard>
        </div>
      )}

      {learningToolTab === LearningToolTab.TASKS && (
        <div className="space-y-3">
          <SkoolzCard theme={theme} className="space-y-2.5">
            <div className="font-bold text-sm">Neue Lernaufgabe</div>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Aufgabe"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={taskDue}
              onChange={(e) => setTaskDue(e.target.value)}
              placeholder="Fällig"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              onClick={() => {
                if (taskTitle.trim()) {
                  createTask(activeSubjectName, taskTitle, taskDue);
                  setTaskTitle('');
                }
              }}
              className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Aufgabe anlegen
            </button>
          </SkoolzCard>

          {tasks.map((task) => (
            <SkoolzCard key={task.id} theme={theme}>
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => toggleTaskDone(task.id)} className="cursor-pointer">
                  {task.done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  ) : (
                    <Circle className="h-5 w-5" style={{ color: theme.accent }} />
                  )}
                </button>
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-sm ${task.done ? 'line-through opacity-60' : ''}`}>
                    {task.title}
                  </div>
                  <div className="text-xs" style={{ color: theme.textMuted }}>
                    {task.subject} · {task.dueDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteTask(task.id)}
                  className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </SkoolzCard>
          ))}
        </div>
      )}
    </div>
  );
};
