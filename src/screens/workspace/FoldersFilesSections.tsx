import React, { useEffect, useState } from 'react';
import { BookOpen, FileDown, FileText, Plus, Save, Search, Trash2 } from 'lucide-react';
import { useSkoolz } from '../../context/SkoolzContext';
import { SkoolzCard } from '../../components/SkoolzCard';
import { SkoolzBadge, SkoolzModalFrame } from '../../components/SkoolzUi';
import { HighlightColors } from '../../themes/skoolzThemes';
import { SubjectFolder } from '../../types/skoolz';
import { exportTextAsPdf } from '../../utils/exportUtils';

export const WorkspaceFoldersSection: React.FC = () => {
  const {
    theme,
    subjects,
    documents,
    localBundle,
    selectedSubjectId,
    selectedDocId,
    selectSubject,
    selectDocument,
    createSubject,
    saveDocument,
    deleteDocument,
    toggleHighlight,
    showToast,
  } = useSkoolz();

  const docsInSubject = documents.filter((d) => d.subjectId === selectedSubjectId);
  const activeDoc = docsInSubject.find((d) => d.id === selectedDocId) ?? docsInSubject[0] ?? null;
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId) ?? subjects[0];

  const [showNewFolder, setShowNewFolder] = useState(false);
  const [splitPflegiasOpen, setSplitPflegiasOpen] = useState(false);
  const [editTitle, setEditTitle] = useState(activeDoc?.title ?? '');
  const [editContent, setEditContent] = useState(activeDoc?.content ?? '');
  const [highlightText, setHighlightText] = useState('');
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'mint' | 'teal' | 'pink'>('yellow');

  const [newName, setNewName] = useState('');
  const [newReihe, setNewReihe] = useState<SubjectFolder['ceReihe']>('1er-Reihe');
  const [newTeacher, setNewTeacher] = useState('');
  const [newRoom, setNewRoom] = useState('');

  useEffect(() => {
    setEditTitle(activeDoc?.title ?? '');
    setEditContent(activeDoc?.content ?? '');
  }, [activeDoc?.id, activeDoc?.title, activeDoc?.content]);

  const matchedBook =
    localBundle.books.find((b) => b.subjectId === activeDoc?.subjectId) ?? localBundle.books[0];

  return (
    <div className="space-y-4">
      {/* CE Folder Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {subjects.map((subj) => {
          const sel = subj.id === selectedSubjectId;
          return (
            <button
              key={subj.id}
              type="button"
              onClick={() => selectSubject(subj.id)}
              className="shrink-0 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition cursor-pointer"
              style={{
                backgroundColor: sel ? theme.accentSoft : theme.surface,
                borderColor: sel ? theme.accent : theme.border,
                color: sel ? theme.accent : theme.text,
              }}
            >
              {subj.name}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setShowNewFolder(true)}
          className="shrink-0 inline-flex items-center gap-1 rounded-2xl border px-3.5 py-2 text-xs font-semibold cursor-pointer hover:brightness-110"
          style={{ borderColor: theme.border, color: theme.text }}
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Ordner</span>
        </button>
      </div>

      {/* Documents List */}
      <SkoolzCard theme={theme}>
        <div className="flex items-center justify-between gap-3 mb-3">
          <div>
            <div className="font-bold text-base">{activeSubject?.name ?? 'Ordner'}</div>
            <div className="text-xs" style={{ color: theme.textMuted }}>
              {docsInSubject.length} Einträge · {activeSubject?.teacher ?? ''}
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              saveDocument({
                subjectId: selectedSubjectId || 'sub-ce01',
                title: 'Neuer Hefteintrag',
                kind: 'Hefteintrag',
                content: 'Datum: Heute\nThema:\n\n• ',
              })
            }
            className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
            style={{ backgroundColor: theme.accent, color: theme.onAccent }}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Blatt</span>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {docsInSubject.map((doc) => {
            const sel = doc.id === activeDoc?.id;
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => selectDocument(doc.id)}
                className="shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: sel ? theme.accent : theme.surfaceMuted,
                  color: sel ? theme.onAccent : theme.text,
                }}
              >
                {doc.title}
              </button>
            );
          })}
        </div>
      </SkoolzCard>

      {activeDoc && (
        <>
          {/* Ring Binder Editor */}
          <SkoolzCard theme={theme} className="space-y-3">
            <div className="flex justify-evenly py-1">
              {[0, 1, 2, 3].map((r) => (
                <span key={r} className="h-3.5 w-3.5 rounded-full border" style={{ backgroundColor: theme.surfaceMuted, borderColor: theme.border }} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <SkoolzBadge theme={theme} text={activeDoc.kind} />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSplitPflegiasOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  style={{ borderColor: theme.border, color: theme.text }}
                >
                  <BookOpen className="h-3.5 w-3.5" style={{ color: theme.accent }} />
                  <span>{splitPflegiasOpen ? 'Splitscreen zu' : 'Pflegias dazu'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const file = exportTextAsPdf(
                      editTitle,
                      `${activeSubject?.name ?? '$koolZZ HS'} · ${activeDoc.kind}`,
                      editContent
                    );
                    showToast(`PDF erstellt: ${file}`);
                  }}
                  className="rounded-xl p-2 hover:bg-white/10 cursor-pointer"
                  style={{ color: theme.accent }}
                  title="Als PDF exportieren"
                >
                  <FileDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteDocument(activeDoc.id)}
                  className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  title="Dokument löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              placeholder="Titel"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm font-semibold"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={7}
              placeholder="Heft-Inhalt / Notizen"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm leading-relaxed"
              style={{ borderColor: theme.border, color: theme.text }}
            />

            {activeDoc.aiSummary && (
              <div className="rounded-xl p-3 text-xs" style={{ backgroundColor: theme.accentSoft, color: theme.text }}>
                <strong>KI-Kurzfassung:</strong> {activeDoc.aiSummary}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                saveDocument({
                  docId: activeDoc.id,
                  subjectId: activeDoc.subjectId,
                  title: editTitle,
                  kind: activeDoc.kind,
                  content: editContent,
                  aiSummary: activeDoc.aiSummary,
                })
              }
              className="w-full flex items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              <Save className="h-4 w-4" />
              <span>Änderungen speichern</span>
            </button>
          </SkoolzCard>

          {/* Highlighter */}
          <SkoolzCard theme={theme} className="space-y-3">
            <div className="text-sm font-bold">Textmarker & Merksätze</div>
            <div className="flex flex-wrap items-center gap-2">
              {(['yellow', 'mint', 'teal', 'pink'] as const).map((colorKey) => (
                <button
                  key={colorKey}
                  type="button"
                  onClick={() => setHighlightColor(colorKey)}
                  className="h-7 w-7 rounded-full border-2 cursor-pointer"
                  style={{
                    backgroundColor: HighlightColors[colorKey],
                    borderColor: highlightColor === colorKey ? theme.text : 'transparent',
                  }}
                  aria-label={`Farbe ${colorKey}`}
                />
              ))}
              <input
                value={highlightText}
                onChange={(e) => setHighlightText(e.target.value)}
                placeholder="Wichtigen Merksatz markieren..."
                className="flex-1 min-w-[180px] rounded-xl border bg-transparent px-3 py-1.5 text-sm"
                style={{ borderColor: theme.border, color: theme.text }}
              />
              <button
                type="button"
                onClick={() => {
                  if (highlightText.trim()) {
                    toggleHighlight(activeDoc.id, highlightText.trim(), highlightColor);
                    setHighlightText('');
                  }
                }}
                className="rounded-xl px-4 py-1.5 text-sm font-bold cursor-pointer"
                style={{ backgroundColor: theme.accent, color: theme.onAccent }}
              >
                +
              </button>
            </div>

            {localBundle.highlights
              .filter((h) => h.docId === activeDoc.id)
              .map((hl) => (
                <button
                  key={hl.id}
                  type="button"
                  onClick={() => toggleHighlight(activeDoc.id, hl.text, hl.color)}
                  className="w-full rounded-xl p-2.5 text-left text-xs font-medium text-slate-950 cursor-pointer"
                  style={{ backgroundColor: HighlightColors[hl.color] }}
                >
                  {hl.text}
                </button>
              ))}
          </SkoolzCard>

          {splitPflegiasOpen && matchedBook && (
            <SkoolzCard theme={theme} muted>
              <div className="text-sm font-bold" style={{ color: theme.accent }}>
                Splitscreen: {matchedBook.title}
              </div>
              {matchedBook.chapters[0] && (
                <div className="mt-2 space-y-1 text-xs">
                  <div className="font-semibold">{matchedBook.chapters[0].title}</div>
                  <p className="whitespace-pre-line leading-relaxed" style={{ color: theme.text }}>
                    {matchedBook.chapters[0].studyContent}
                  </p>
                </div>
              )}
            </SkoolzCard>
          )}
        </>
      )}

      {showNewFolder && (
        <SkoolzModalFrame theme={theme} title="Neuen CE-Ordner anlegen" onClose={() => setShowNewFolder(false)}>
          <div className="space-y-3">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ordnername (z.B. CE 05)"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <div className="flex gap-2">
              {(['1er-Reihe', '2er-Reihe', '3er-Reihe', '4er-Reihe'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setNewReihe(r)}
                  className="flex-1 rounded-xl border py-1.5 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: newReihe === r ? theme.accentSoft : theme.surfaceMuted,
                    borderColor: newReihe === r ? theme.accent : theme.border,
                  }}
                >
                  {r.slice(0, 3)}
                </button>
              ))}
            </div>
            <input
              value={newTeacher}
              onChange={(e) => setNewTeacher(e.target.value)}
              placeholder="Lehrkraft"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <input
              value={newRoom}
              onChange={(e) => setNewRoom(e.target.value)}
              placeholder="Raum"
              className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
              style={{ borderColor: theme.border }}
            />
            <button
              type="button"
              onClick={() => {
                if (newName.trim()) {
                  createSubject(newName, newReihe, newTeacher, newRoom);
                  setNewName('');
                  setNewTeacher('');
                  setNewRoom('');
                  setShowNewFolder(false);
                }
              }}
              className="w-full rounded-2xl py-2.5 text-sm font-bold cursor-pointer"
              style={{ backgroundColor: theme.accent, color: theme.onAccent }}
            >
              Anlegen
            </button>
          </div>
        </SkoolzModalFrame>
      )}
    </div>
  );
};

export const WorkspaceFilesSection: React.FC = () => {
  const { theme, subjects, selectedSubjectId, localBundle, addOsFile, deleteOsFile, showToast } = useSkoolz();
  const [query, setQuery] = useState('');
  const [fileName, setFileName] = useState('');
  const [fileContent, setFileContent] = useState('');

  const filtered = localBundle.files.filter(
    (f) => !query.trim() || f.name.toLowerCase().includes(query.toLowerCase()) || f.folder.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3.5 top-3 h-4 w-4" style={{ color: theme.textMuted }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Dateien im Ordner suchen..."
          className="w-full rounded-2xl border bg-transparent pl-10 pr-4 py-2.5 text-sm"
          style={{ borderColor: theme.border, backgroundColor: theme.surface, color: theme.text }}
        />
      </div>

      <SkoolzCard theme={theme} className="space-y-2.5">
        <div className="text-sm font-bold">Neue Datei ablegen</div>
        <input
          value={fileName}
          onChange={(e) => setFileName(e.target.value)}
          placeholder="Dateiname (z.B. Zusammenfassung.txt)"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <textarea
          value={fileContent}
          onChange={(e) => setFileContent(e.target.value)}
          rows={3}
          placeholder="Inhalt"
          className="w-full rounded-xl border bg-transparent px-3 py-2 text-sm"
          style={{ borderColor: theme.border }}
        />
        <button
          type="button"
          onClick={() => {
            if (fileName.trim()) {
              const folder = subjects.find((s) => s.id === selectedSubjectId)?.name ?? 'Allgemein';
              addOsFile(fileName, folder, fileContent);
              setFileName('');
              setFileContent('');
              showToast('Datei im Dateimanager gespeichert');
            }
          }}
          className="rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          style={{ backgroundColor: theme.accent, color: theme.onAccent }}
        >
          Datei speichern
        </button>
      </SkoolzCard>

      <div className="space-y-2.5">
        {filtered.map((file) => (
          <SkoolzCard key={file.id} theme={theme}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <FileText className="h-5 w-5 shrink-0" style={{ color: theme.accent }} />
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{file.name}</div>
                  <div className="text-[11px]" style={{ color: theme.textMuted }}>
                    {file.folder} · {file.sizeLabel} · {file.updatedAt}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const saved = exportTextAsPdf(file.name, file.folder, file.content);
                    showToast(`PDF erstellt: ${saved}`);
                  }}
                  className="rounded-xl p-2 hover:bg-white/10 cursor-pointer"
                  style={{ color: theme.accent }}
                  title="Als PDF exportieren"
                >
                  <FileDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteOsFile(file.id)}
                  className="rounded-xl p-2 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                  title="Löschen"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            {file.content && (
              <p className="mt-2 text-xs line-clamp-3 whitespace-pre-line" style={{ color: theme.textMuted }}>
                {file.content}
              </p>
            )}
          </SkoolzCard>
        ))}
      </div>
    </div>
  );
};
