import { ChatMessage, ScanResultData, SlideDeck } from '../types/skoolz';

export interface FlashcardDraft {
  front: string;
  back: string;
}

export async function streamTutorReply(
  history: ChatMessage[],
  question: string,
  folderContext: string,
  onPartial: (text: string) => void
): Promise<string> {
  const res = await fetch('/api/ai/tutor', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ history, question, folderContext }),
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `KI-Fehler (${res.status})`);
  }

  const reader = res.body?.getReader();
  if (!reader) {
    throw new Error('Streaming nicht verfügbar.');
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let latestText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      const evt = JSON.parse(payload) as { delta?: string; text?: string; done?: boolean; error?: string };
      if (evt.error) {
        throw new Error(evt.error);
      }
      if (evt.text) {
        latestText = evt.text;
        onPartial(latestText);
      }
    }
  }

  if (!latestText.trim()) {
    throw new Error('KI hat eine leere Antwort zurückgegeben.');
  }
  return latestText;
}

export async function analyzeWorksheet(
  imageBase64: string | null,
  mimeType: string,
  fallbackText: string,
  subjectName: string
): Promise<ScanResultData> {
  const res = await fetch('/api/ai/scan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType, fallbackText, subjectName }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Scanner fehlgeschlagen');
  }
  return {
    suggestedTitle: data.suggestedTitle || 'Arbeitsblatt-Scan',
    extractedText: data.extractedText || '',
    aiAnalysis: data.aiAnalysis || '',
    keyPoints: Array.isArray(data.keyPoints) ? data.keyPoints : [],
  };
}

export async function generateFlashcards(
  subjectName: string,
  sourceText: string,
  count = 5
): Promise<FlashcardDraft[]> {
  const res = await fetch('/api/ai/flashcards', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectName, sourceText, count }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Lernkarten-Generierung fehlgeschlagen');
  }
  return Array.isArray(data.cards) ? data.cards : [];
}

export async function generateSlideDeck(
  subjectName: string,
  topic: string,
  referenceText: string
): Promise<SlideDeck> {
  const res = await fetch('/api/ai/slides', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subjectName, topic, referenceText }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Folien-Generierung fehlgeschlagen');
  }
  return {
    title: data.title || topic,
    subtitle: data.subtitle || subjectName,
    slides: Array.isArray(data.slides) ? data.slides : [],
  };
}

export async function synthesizeSpeech(
  text: string,
  voiceName: string,
  styleHint: string
): Promise<{ audioBase64: string; mimeType: string }> {
  const res = await fetch('/api/ai/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voiceName, styleHint }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'TTS fehlgeschlagen');
  }
  return {
    audioBase64: data.audioBase64,
    mimeType: data.mimeType || 'audio/wav',
  };
}
