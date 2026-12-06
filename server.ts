import express from 'express';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT =
  !process.env.NGINX_PORT && process.env.NODE_ENV === 'production'
    ? Number(process.env.PORT || 3000)
    : Number(process.env.DEFAULT_APP_PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const TTS_FLAGSHIP_MODEL = 'gemini-3.8-flash-tts';
const TTS_LITE_MODEL = 'gemini-3.8-flash-lite-tts';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function getAiClient(): GoogleGenAI {
  return ai;
}

function getTtsAiClient(): GoogleGenAI {
  return ttsAi;
}

const TUTOR_SYSTEM_INSTRUCTION =
  'Du bist Shankzz, die allgemeine interne KI und der Skoolz OS Lern-Tutor von $koolZZ HS für Auszubildende und Schüler ' +
  '(besonders Pflegefachausbildung, Anatomie, Pharmakologie, Hygiene und CE-Lernfelder). ' +
  'Antworte auf Deutsch, klar strukturiert, praxisnah, souverän und verständlich mit kurzen Absätzen oder Stichpunkten.';

function isTransientError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  if (/\b(?:400|401|403)\b/.test(msg)) return false;
  return (
    /\b(?:429|503|504)\b/.test(msg) ||
    ['unavailable', 'overloaded', 'resource exhausted', 'resource_exhausted', 'quota', 'rate limit', 'timeout'].some(
      (phrase) => msg.includes(phrase)
    )
  );
}

function normalizePrebuiltVoice(voiceName?: string): 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr' {
  switch ((voiceName || '').trim()) {
    case 'Puck':
    case 'Charon':
    case 'Kore':
    case 'Fenrir':
    case 'Zephyr':
      return voiceName as 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
    case 'Orus':
      return 'Puck';
    case 'Aoede':
      return 'Zephyr';
    default:
      return 'Fenrir';
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: '$koolZZ HS', geminiConfigured: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/ai/tutor', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY ist auf dem Server nicht konfiguriert.' });
      return;
    }

    const { history = [], question = '', folderContext = '' } = req.body ?? {};
    if (typeof question !== 'string' || !question.trim()) {
      res.status(400).json({ error: 'Bitte eine Frage eingeben.' });
      return;
    }

    const promptParts: string[] = [];
    if (typeof folderContext === 'string' && folderContext.trim()) {
      promptParts.push(`Kontext aus aktuellem Lernordner:\n${folderContext.slice(0, 3500)}\n`);
    }
    promptParts.push(`Frage: ${question.trim()}`);
    const prompt = promptParts.join('\n');

    const chatHistory = Array.isArray(history)
      ? history.slice(-8).map((msg: { role?: string; text?: string }) => ({
          role: msg.role === 'user' ? ('user' as const) : ('model' as const),
          parts: [{ text: String(msg.text || '') }],
        }))
      : [];

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const runStream = async (model: string, thinkingLevel: ThinkingLevel) => {
      const chat = getAiClient().chats.create({
        model,
        history: chatHistory,
        config: {
          systemInstruction: TUTOR_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel },
        },
      });
      const stream = await chat.sendMessageStream({ message: prompt });
      let fullText = '';
      for await (const chunk of stream) {
        const delta = chunk.text || '';
        if (delta) {
          fullText += delta;
          res.write(`data: ${JSON.stringify({ delta, text: fullText })}\n\n`);
        }
      }
      return fullText;
    };

    try {
      let full = '';
      try {
        full = await runStream(PRIMARY_MODEL, ThinkingLevel.LOW);
      } catch (err) {
        if (!isTransientError(err)) throw err;
        full = await runStream(FALLBACK_MODEL, ThinkingLevel.MINIMAL);
      }
      res.write(`data: ${JSON.stringify({ done: true, text: full })}\n\n`);
      res.end();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'KI-Tutor Fehler';
      res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
      res.end();
    }
  });

  app.post('/api/ai/scan', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY ist auf dem Server nicht konfiguriert.' });
      return;
    }

    const { imageBase64 = '', mimeType = 'image/jpeg', fallbackText = '', subjectName = 'Pflegefach' } = req.body ?? {};
    const textPrompt = [
      `Analysiere dieses Arbeitsblatt / diese Buchseite für das Fach '${String(subjectName)}' auf Deutsch.`,
      'Extrahiere den Inhalt strukturiert, fasse ihn verständlich zusammen und nenne 3-5 Prüfungs-Kernpunkte.',
      typeof fallbackText === 'string' && fallbackText.trim()
        ? `\n\nZusätzlicher Text / Notizen des Schülers:\n${fallbackText.slice(0, 5000)}`
        : '',
    ].join(' ');

    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];
    if (typeof imageBase64 === 'string' && imageBase64.trim()) {
      parts.push({
        inlineData: {
          mimeType: typeof mimeType === 'string' && mimeType ? mimeType : 'image/jpeg',
          data: imageBase64.replace(/^data:[^;]+;base64,/, ''),
        },
      });
    }
    parts.push({ text: textPrompt });

    const runScan = async (model: string, thinkingLevel: ThinkingLevel) => {
      const response = await getAiClient().models.generateContent({
        model,
        contents: { parts },
        config: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedTitle: { type: Type.STRING, description: 'Kurzer passender Titel für das Arbeitsblatt' },
              extractedText: { type: Type.STRING, description: 'Vollständiger erkannter bzw. strukturierter Text' },
              aiAnalysis: { type: Type.STRING, description: 'Verständliche Lern-Erklärung und Zusammenfassung auf Deutsch' },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 bis 5 wichtigste Prüfungspunkte',
              },
            },
            required: ['suggestedTitle', 'extractedText', 'aiAnalysis', 'keyPoints'],
          },
        },
      });
      return JSON.parse((response.text ?? '{}').trim());
    };

    try {
      try {
        const result = await runScan(PRIMARY_MODEL, ThinkingLevel.LOW);
        res.json(result);
      } catch (err) {
        if (!isTransientError(err)) throw err;
        const result = await runScan(FALLBACK_MODEL, ThinkingLevel.MINIMAL);
        res.json(result);
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Scanner-Auswertung fehlgeschlagen.' });
    }
  });

  app.post('/api/ai/flashcards', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY ist auf dem Server nicht konfiguriert.' });
      return;
    }

    const { subjectName = 'Pflege', sourceText = '', count = 5 } = req.body ?? {};
    const safeCount = Math.max(1, Math.min(10, Number(count) || 5));
    const prompt = `Erstelle genau ${safeCount} kompakte Lernkarten für das Fach '${String(subjectName)}' auf Deutsch basierend auf diesem Lernstoff:\n\n${String(sourceText).slice(0, 6000)}`;

    const runCards = async (model: string, thinkingLevel: ThinkingLevel) => {
      const response = await getAiClient().models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              cards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING, description: 'Kurze Prüfungsfrage auf Deutsch' },
                    back: { type: Type.STRING, description: 'Präzise Antwort auf Deutsch' },
                  },
                  required: ['front', 'back'],
                },
              },
            },
            required: ['cards'],
          },
        },
      });
      return JSON.parse((response.text ?? '{"cards":[]}').trim());
    };

    try {
      try {
        res.json(await runCards(PRIMARY_MODEL, ThinkingLevel.LOW));
      } catch (err) {
        if (!isTransientError(err)) throw err;
        res.json(await runCards(FALLBACK_MODEL, ThinkingLevel.MINIMAL));
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Lernkarten-Generierung fehlgeschlagen.' });
    }
  });

  app.post('/api/ai/slides', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY ist auf dem Server nicht konfiguriert.' });
      return;
    }

    const { subjectName = 'Pflegefach', topic = '', referenceText = '' } = req.body ?? {};
    const prompt = `Erstelle eine strukturierte 5-Folien PowerPoint-Präsentation auf Deutsch für das Fach '${String(subjectName)}' zum Thema '${String(topic)}'. Nutze folgenden Lernkontext falls vorhanden:\n${String(referenceText).slice(0, 4000)}`;

    const runSlides = async (model: string, thinkingLevel: ThinkingLevel) => {
      const response = await getAiClient().models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          thinkingConfig: { thinkingLevel },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Titel der Präsentation' },
              subtitle: { type: Type.STRING, description: 'Untertitel / Fach' },
              slides: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    heading: { type: Type.STRING, description: 'Folien-Überschrift' },
                    bullets: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: '3 bis 4 Stichpunkte',
                    },
                    speakerNotes: { type: Type.STRING, description: 'Kurze Vortragsnotiz' },
                  },
                  required: ['heading', 'bullets', 'speakerNotes'],
                },
              },
            },
            required: ['title', 'subtitle', 'slides'],
          },
        },
      });
      return JSON.parse((response.text ?? '{}').trim());
    };

    try {
      try {
        res.json(await runSlides(PRIMARY_MODEL, ThinkingLevel.LOW));
      } catch (err) {
        if (!isTransientError(err)) throw err;
        res.json(await runSlides(FALLBACK_MODEL, ThinkingLevel.MINIMAL));
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Präsentations-Generierung fehlgeschlagen.' });
    }
  });

  app.post('/api/ai/tts', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY ist auf dem Server nicht konfiguriert.' });
      return;
    }

    const { text = '', voiceName = 'Fenrir', styleHint = '' } = req.body ?? {};
    if (typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text für Sprachausgabe fehlt.' });
      return;
    }

    const selectedVoice = normalizePrebuiltVoice(voiceName);
    const enrichedStyle = [
      'Sprich natürliches, akzentfreies, lebendiges Deutsch mit klarer Betonung.',
      typeof styleHint === 'string' ? styleHint.trim() : '',
    ]
      .filter(Boolean)
      .join(' ');

    const runTts = async (model: string) => {
      const response = await getTtsAiClient().models.generateContent({
        model,
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.trim().slice(0, 750),
                speechMetadata: { style: enrichedStyle },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: selectedVoice },
            },
          },
        },
      });

      const part = response.candidates?.[0]?.content?.parts?.[0];
      const base64Audio = part?.inlineData?.data;
      const mimeType = part?.inlineData?.mimeType || 'audio/wav';
      if (!base64Audio) {
        throw new Error('Keine Audiodaten von Gemini TTS erhalten.');
      }
      return { audioBase64: base64Audio, mimeType };
    };

    try {
      try {
        res.json(await runTts(TTS_FLAGSHIP_MODEL));
      } catch (err) {
        if (!isTransientError(err)) {
          // Fallback to lite TTS if flagship fails on style/model constraints
          res.json(await runTts(TTS_LITE_MODEL));
          return;
        }
        res.json(await runTts(TTS_LITE_MODEL));
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'TTS-Synthese fehlgeschlagen.' });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`$koolZZ HS server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start $koolZZ HS server:', err);
  process.exit(1);
});
