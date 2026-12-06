import React, { useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { coverImageForKey } from '../../data/initialData';
import { useSkoolz } from '../../context/SkoolzContext';
import { SkoolzCard } from '../../components/SkoolzCard';
import { SkoolzBadge, SkoolzModalFrame } from '../../components/SkoolzUi';

export const PflegiasSection: React.FC = () => {
  const { theme, localBundle, selectedSubjectId, addPflegiasBook, addPflegiasChapter } = useSkoolz();
  const books = localBundle.books;

  const [selectedBookId, setSelectedBookId] = useState(books[0]?.id ?? '');
  const activeBook = books.find((b) => b.id === selectedBookId) ?? books[0];
  const [selectedChapterId, setSelectedChapterId] = useState(activeBook?.chapters[0]?.id ?? '');
  const activeChapter =
    activeBook?.chapters.find((c) => c.id === selectedChapterId) ?? activeBook?.chapters[0];

  const [showAddBook, setShowAddBook] = useState(false);
  const [showAddChapter, setShowAddChapter] = useState(false);
  const [bookTitle, setBookTitle] = useState('');
  const [bookSub, setBookSub] = useState('');
  const [bookCover, setBookCover] = useState('anatomy');

  const [chapTitle, setChapTitle] = useState('');
  const [chapPages, setChapPages] = useState('S. 60–68');
  const [chapSummary, setChapSummary] = useState('');
  const [chapBody, setChapBody] = useState('');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">Pflegias Schulbuch-Regal</h2>
        <button
          type="button"
          onClick={() => setShowAddBook(true)}
          className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
          style={{ borderColor: theme.border, color: theme.text }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Band</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {books.map((book) => {
          const selected = book.id === activeBook?.id;
          return (
            <SkoolzCard
              key={book.id}
              theme={theme}
              highlightBorder={selected}
              onClick={() => {
                setSelectedBookId(book.id);
                setSelectedChapterId(book.chapters[0]?.id ?? '');
              }}
            >
              <div className="flex items-center gap-3">
                <img
                  src={coverImageForKey(book.coverKey)}
                  alt={book.title}
                  className="h-20 w-16 rounded-xl object-cover shrink-0 border"
                  style={{ borderColor: theme.border }}
                />
                <div className="min-w-0">
                  <SkoolzBadge theme={theme} text={book.edition} />
                  <div className="font-bold text-sm mt-1 line-clamp-2">{book.title}</div>
                  <div className="text-xs mt-0.5 line-clamp-2" style={{ color: theme.textMuted }}>
                    {book.subtitle}
                  </div>
                </div>
              </div>
            </SkoolzCard>
          );
        })}
      </div>

      {activeBook && (
        <SkoolzCard theme={theme} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="font-bold text-base">Kapitel in {activeBook.title}</div>
            <button
              type="button"
              onClick={() => setShowAddChapter(true)}
              className="text-xs font-semibold cursor-pointer"
              style={{ color: theme.accent }}
            >
              + Kapitel
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {activeBook.chapters.map((ch) => {
              const sel = ch.id === activeChapter?.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedChapterId(ch.id)}
                  className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                    color: sel ? theme.onAccent : theme.text,
                  }}
                >
                  {ch.title}
                </button>
              );
            })}
          </div>

          {activeChapter && (
            <div className="pt-2 space-y-2">
              <SkoolzBadge theme={theme} text={activeChapter.pages} />
              <div className="text-base font-bold">{activeChapter.title}</div>
              <div className="text-xs font-semibold" style={{ color: theme.accent }}>
                {activeChapter.summary}
              </div>
              <p className="text-sm whitespace-pre-line leading-relaxed" style={{ color: theme.text }}>
                {activeChapter.studyContent}
              </p>
            </div>
          )}
        </SkoolzCard>
      )}

      {showAddBook && (
        <SkoolzModalFrame theme={theme} title="Neuen Pflegias-Band anlegen" onClose={() => setShowAddBook(false)}>
          <div className="space-y-3">
            <input
              value={bookTitle}
              onChange={(e) => setBookTitle(e.target.value)}
              placeholder="Buchtitel"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={bookSub}
              onChange={(e) => setBookSub(e.target.value)}
              placeholder="Untertitel / Themen"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <div className="flex gap-2">
              {['anatomy', 'pharma', 'hygiene'].map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBookCover(key)}
                  className="flex-1 rounded-xl border py-2 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: bookCover === key ? theme.accentSoft : theme.surfaceMuted,
                    borderColor: bookCover === key ? theme.accent : theme.border,
                  }}
                >
                  {key}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (bookTitle.trim()) {
                  addPflegiasBook(bookTitle, bookSub, selectedSubjectId || 'sub-ce02', bookCover);
                  setBookTitle('');
                  setBookSub('');
                  setShowAddBook(false);
                }
              }}
              className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Hinzufügen
            </button>
          </div>
        </SkoolzModalFrame>
      )}

      {showAddChapter && activeBook && (
        <SkoolzModalFrame theme={theme} title={`Kapitel zu ${activeBook.title}`} onClose={() => setShowAddChapter(false)}>
          <div className="space-y-3">
            <input
              value={chapTitle}
              onChange={(e) => setChapTitle(e.target.value)}
              placeholder="Kapitelname"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={chapPages}
              onChange={(e) => setChapPages(e.target.value)}
              placeholder="Seiten"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={chapSummary}
              onChange={(e) => setChapSummary(e.target.value)}
              placeholder="Kurzfassung"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <textarea
              value={chapBody}
              onChange={(e) => setChapBody(e.target.value)}
              rows={3}
              placeholder="Lerninhalt"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              onClick={() => {
                if (chapTitle.trim()) {
                  addPflegiasChapter(activeBook.id, chapTitle, chapPages, chapSummary, chapBody);
                  setChapTitle('');
                  setChapSummary('');
                  setChapBody('');
                  setShowAddChapter(false);
                }
              }}
              className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Speichern
            </button>
          </div>
        </SkoolzModalFrame>
      )}
    </div>
  );
};

export const PlannerSection: React.FC = () => {
  const { theme, planner, subjects, createPlannerEntry, togglePlannerCompleted, deletePlannerEntry } = useSkoolz();
  const days = ['Alle', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
  const [selectedDay, setSelectedDay] = useState('Alle');
  const [newDay, setNewDay] = useState('Freitag');
  const [newTime, setNewTime] = useState('08:00–09:30');
  const [newSubject, setNewSubject] = useState(subjects[0]?.name ?? 'CE 01 · Ausbildungsstart');
  const [newRoom, setNewRoom] = useState('R-108');

  const filtered = planner.filter(
    (p) => selectedDay === 'Alle' || p.day.toLowerCase() === selectedDay.toLowerCase()
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {days.map((d) => {
          const sel = d === selectedDay;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelectedDay(d)}
              className="shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: sel ? theme.accent : theme.surface,
                borderColor: sel ? theme.accent : theme.border,
                color: sel ? theme.onAccent : theme.text,
              }}
            >
              {d}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {filtered.map((entry) => (
          <SkoolzCard key={entry.id} theme={theme}>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => togglePlannerCompleted(entry.id)} className="cursor-pointer">
                {entry.completed ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                ) : (
                  <Circle className="h-5 w-5" style={{ color: theme.accent }} />
                )}
              </button>
              <div className="flex-1 min-w-0">
                <div className="font-mono text-xs" style={{ color: theme.accent }}>
                  {entry.day} · {entry.timeRange}
                </div>
                <div className={`font-bold text-sm ${entry.completed ? 'line-through opacity-60' : ''}`}>
                  {entry.subject}
                </div>
                <div className="text-xs" style={{ color: theme.textMuted }}>
                  {entry.teacher} · {entry.room} ({entry.ceReihe})
                </div>
              </div>
              <button
                type="button"
                onClick={() => deletePlannerEntry(entry.id)}
                className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </SkoolzCard>
        ))}
      </div>

      <SkoolzCard theme={theme} className="space-y-2.5">
        <div className="font-bold text-sm">Unterrichtseinheit hinzufügen</div>
        <div className="grid grid-cols-2 gap-2">
          <input
            value={newDay}
            onChange={(e) => setNewDay(e.target.value)}
            placeholder="Tag"
            className="rounded-xl border bg-transparent px-3 py-2 text-sm"
            style={{ borderColor: theme.border }}
          />
          <input
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            placeholder="Uhrzeit"
            className="rounded-xl border bg-transparent px-3 py-2 text-sm"
            style={{ borderColor: theme.border }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <input
            value={newSubject}
            onChange={(e) => setNewSubject(e.target.value)}
            placeholder="Fach"
            className="col-span-2 rounded-xl border bg-transparent px-3 py-2 text-sm"
            style={{ borderColor: theme.border }}
          />
          <input
            value={newRoom}
            onChange={(e) => setNewRoom(e.target.value)}
            placeholder="Raum"
            className="rounded-xl border bg-transparent px-3 py-2 text-sm"
            style={{ borderColor: theme.border }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            if (newSubject.trim()) {
              createPlannerEntry({
                day: newDay,
                timeRange: newTime,
                subject: newSubject,
                room: newRoom,
                teacher: 'Lehrkraft',
                ceReihe: '1er-Reihe',
              });
            }
          }}
          className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          In Stundenplan speichern
        </button>
      </SkoolzCard>
    </div>
  );
};

export const NursingCalculatorSection: React.FC = () => {
  const { theme } = useSkoolz();
  const [mode, setMode] = useState<0 | 1 | 2>(0);
  const [volumeMl, setVolumeMl] = useState('500');
  const [hours, setHours] = useState('4');
  const [dropFactor, setDropFactor] = useState('20');

  const [weightKg, setWeightKg] = useState('70');
  const [dosePerKg, setDosePerKg] = useState('15');

  const [calcA, setCalcA] = useState('');
  const [calcB, setCalcB] = useState('');
  const [calcOp, setCalcOp] = useState<'+' | '-' | '×' | '÷'>('+');

  const parseNum = (s: string) => {
    const n = Number(s.replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['Infusion & Tropfen', 'Dosierung mg/kg', 'Taschenrechner'] as const).map((label, idx) => {
          const sel = mode === idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setMode(idx as 0 | 1 | 2)}
              className="rounded-2xl border px-3.5 py-2 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: sel ? theme.accent : theme.surface,
                borderColor: sel ? theme.accent : theme.border,
                color: sel ? theme.onAccent : theme.text,
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {mode === 0 && (
        <SkoolzCard theme={theme} className="space-y-3">
          <div className="font-bold text-base">Infusionsrate & Tropfengeschwindigkeit</div>
          <label className="block text-xs" style={{ color: theme.textMuted }}>
            Volumen (ml)
            <input
              value={volumeMl}
              onChange={(e) => setVolumeMl(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
          </label>
          <label className="block text-xs" style={{ color: theme.textMuted }}>
            Laufdauer (Stunden)
            <input
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
          </label>
          <label className="block text-xs" style={{ color: theme.textMuted }}>
            Tropffaktor (Standard 20, Blut 15, Mikro 60)
            <input
              value={dropFactor}
              onChange={(e) => setDropFactor(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
          </label>
          {(() => {
            const v = parseNum(volumeMl);
            const h = parseNum(hours);
            const df = parseNum(dropFactor) || 20;
            const mlPerHour = h > 0 ? v / h : 0;
            const dropsPerMin = h > 0 ? (v * df) / (h * 60) : 0;
            return (
              <div className="rounded-2xl p-4" style={{ backgroundColor: theme.accentSoft }}>
                <div className="font-mono text-2xl font-bold" style={{ color: theme.accent }}>
                  {mlPerHour.toFixed(1).replace('.', ',')} ml/h
                </div>
                <div className="font-mono text-base font-semibold" style={{ color: theme.text }}>
                  {dropsPerMin.toFixed(1).replace('.', ',')} Tropfen / Minute
                </div>
              </div>
            );
          })()}
        </SkoolzCard>
      )}

      {mode === 1 && (
        <SkoolzCard theme={theme} className="space-y-3">
          <div className="font-bold text-base">Gewichtsbezogene Dosierung</div>
          <label className="block text-xs" style={{ color: theme.textMuted }}>
            Patientengewicht (kg)
            <input
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
          </label>
          <label className="block text-xs" style={{ color: theme.textMuted }}>
            Verordnung (mg pro kg)
            <input
              value={dosePerKg}
              onChange={(e) => setDosePerKg(e.target.value)}
              className="mt-1 w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border, color: theme.text }}
            />
          </label>
          <div className="rounded-2xl p-4" style={{ backgroundColor: theme.accentSoft }}>
            <div className="text-xs" style={{ color: theme.textMuted }}>
              Einzeldosis gesamt
            </div>
            <div className="font-mono text-2xl font-bold" style={{ color: theme.accent }}>
              {(parseNum(weightKg) * parseNum(dosePerKg)).toFixed(2).replace('.', ',')} mg
            </div>
          </div>
        </SkoolzCard>
      )}

      {mode === 2 && (
        <SkoolzCard theme={theme} className="space-y-3">
          <div className="font-bold text-base">Schnellrechner</div>
          <div className="grid grid-cols-2 gap-2">
            <input
              value={calcA}
              onChange={(e) => setCalcA(e.target.value)}
              placeholder="Wert A"
              className="rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={calcB}
              onChange={(e) => setCalcB(e.target.value)}
              placeholder="Wert B"
              className="rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(['+', '-', '×', '÷'] as const).map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setCalcOp(op)}
                className="rounded-xl py-2 font-bold cursor-pointer"
                style={{
                  backgroundColor: calcOp === op ? theme.accent : theme.surfaceMuted,
                  color: calcOp === op ? theme.onAccent : theme.text,
                }}
              >
                {op}
              </button>
            ))}
          </div>
          {(() => {
            const a = parseNum(calcA);
            const b = parseNum(calcB);
            const res =
              calcOp === '+' ? a + b : calcOp === '-' ? a - b : calcOp === '×' ? a * b : b !== 0 ? a / b : NaN;
            return (
              <div className="rounded-2xl p-4 font-mono text-xl font-bold" style={{ backgroundColor: theme.accentSoft, color: theme.accent }}>
                {Number.isNaN(res) ? 'Nicht definiert (÷ 0)' : `Ergebnis: ${res.toFixed(4).replace('.', ',')}`}
              </div>
            );
          })()}
        </SkoolzCard>
      )}
    </div>
  );
};
