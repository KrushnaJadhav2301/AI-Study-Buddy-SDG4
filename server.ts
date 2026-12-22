import 'dotenv/config';
import express, {type Request, type Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-helium';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

function ensureApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return key;
}

function getHttpStatusFromError(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    const maybeStatus =
      (err as {status?: unknown; statusCode?: unknown; code?: unknown}).status ??
      (err as {statusCode?: unknown}).statusCode;
    if (typeof maybeStatus === 'number' && maybeStatus >= 400 && maybeStatus < 600) {
      return maybeStatus;
    }
  }
  return 500;
}

function extractErrorMessage(err: unknown): {status: number; message: string} {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const status = getHttpStatusFromError(err);

  if (
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED') ||
    status === 403
  ) {
    return {
      status: 403,
      message:
        'Unable to authenticate with Gemini AI. Please verify the API key configured in Settings > Secrets.',
    };
  }

  if (rawMessage.includes('RESOURCE_EXHAUSTED') || status === 429) {
    return {
      status: 429,
      message:
        'The AI service is temporarily rate-limited. Please wait a few seconds and try again.',
    };
  }

  if (rawMessage.includes('NOT_FOUND') || status === 404) {
    return {
      status: 404,
      message: 'The configured AI model could not be reached. Please try again shortly.',
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage || 'An unexpected error occurred while contacting Gemini AI.',
  };
}

async function callWithRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const status = getHttpStatusFromError(err);
      const isTransient = status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
    }
  }
  throw lastError;
}

function parseJsonPayload<T>(rawText: string | undefined): T {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    throw new Error('Gemini returned an empty response.');
  }
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(withoutFences) as T;
}

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface SummaryResponse {
  title: string;
  overview: string;
  importantPoints: string[];
  keyConcepts: Array<{term: string; definition: string}>;
  studyTip: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizResponse {
  topic: string;
  questions: QuizQuestion[];
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '1mb'}));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ok: true});
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    if (!ensureApiKey()) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use AI Study Buddy.',
      });
      return;
    }

    const body = req.body as {message?: unknown; history?: unknown};
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (!message) {
      res.status(400).json({error: 'Please enter a question before sending.'});
      return;
    }
    if (message.length > 4000) {
      res.status(400).json({error: 'Your question is too long. Please keep it under 4,000 characters.'});
      return;
    }

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const safeHistory: ChatHistoryTurn[] = rawHistory
      .filter(
        (item): item is ChatHistoryTurn =>
          typeof item === 'object' &&
          item !== null &&
          ((item as ChatHistoryTurn).role === 'user' || (item as ChatHistoryTurn).role === 'assistant') &&
          typeof (item as ChatHistoryTurn).text === 'string' &&
          (item as ChatHistoryTurn).text.trim().length > 0,
      )
      .slice(-12)
      .map((item) => ({
        role: item.role,
        text: item.text.trim().slice(0, 3000),
      }));

    const conversationContext =
      safeHistory.length > 0
        ? [
            'Previous conversation for context:',
            ...safeHistory.map((turn) => `${turn.role === 'user' ? 'Student' : 'Tutor'}: ${turn.text}`),
            '',
            `Student's new question: ${message}`,
          ].join('\n')
        : message;

    const systemInstruction =
      'You are AI Study Buddy, a supportive, knowledgeable college-level academic tutor advancing UN SDG 4: Quality Education. Explain concepts clearly, accurately, and step by step using approachable language suitable for undergraduate students. Structure longer explanations with clean Markdown headings, bullet points, examples, and short code blocks or formulas when relevant. End complex explanations with a brief takeaway or quick self-check prompt. Never refuse harmless academic questions.';

    try {
      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: conversationContext,
          system_instruction: systemInstruction,
          store: false,
        }),
      );

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({error: 'Gemini returned an empty answer. Please try asking again.'});
        return;
      }

      res.json({reply});
    } catch (err) {
      const {status, message: errorMessage} = extractErrorMessage(err);
      res.status(status).json({error: errorMessage});
    }
  });

  app.post('/api/summarize', async (req: Request, res: Response) => {
    if (!ensureApiKey()) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use Notes Summarizer.',
      });
      return;
    }

    const body = req.body as {notes?: unknown; detailLevel?: unknown};
    const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
    const detailLevel =
      body.detailLevel === 'concise' || body.detailLevel === 'detailed' ? body.detailLevel : 'standard';

    if (notes.length < 30) {
      res.status(400).json({error: 'Please paste at least 30 characters of study notes to summarize.'});
      return;
    }
    if (notes.length > 30000) {
      res.status(400).json({error: 'Notes exceed the 30,000-character limit. Please shorten or split them.'});
      return;
    }

    const detailGuidance =
      detailLevel === 'concise'
        ? 'Keep the overview to 2 sentences, provide 3-4 crisp important points, and 3-4 key concepts.'
        : detailLevel === 'detailed'
          ? 'Write a thorough 4-5 sentence overview, provide 7-9 detailed important points, and 6-8 key concepts with clear definitions and context.'
          : 'Write a clear 3 sentence overview, provide 5-6 important points, and 4-6 key concepts with concise definitions.';

    const systemInstruction = `You are an expert college study coach helping students distill lecture notes into memorable study guides. ${detailGuidance} Extract only information accurately grounded in the provided notes (with brief clarifying context only where helpful for understanding). Return strictly valid JSON matching the requested schema.`;

    try {
      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: `Summarize these study notes for a college student:\n\n${notes}`,
          system_instruction: systemInstruction,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                title: {
                  type: 'string',
                  description: 'A clear, concise academic title for these notes.',
                },
                overview: {
                  type: 'string',
                  description: 'A cohesive paragraph summarizing the main theme and core arguments.',
                },
                importantPoints: {
                  type: 'array',
                  items: {type: 'string'},
                  description: 'Bullet-ready key takeaways from the notes.',
                },
                keyConcepts: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      term: {type: 'string', description: 'The core concept, theory, or term.'},
                      definition: {
                        type: 'string',
                        description: 'A clear, student-friendly explanation of the concept.',
                      },
                    },
                    required: ['term', 'definition'],
                  },
                  description: 'Important terms and definitions extracted from the notes.',
                },
                studyTip: {
                  type: 'string',
                  description: 'One actionable tip on how to review or remember this material for an exam.',
                },
              },
              required: ['title', 'overview', 'importantPoints', 'keyConcepts', 'studyTip'],
            },
          },
        }),
      );

      const parsed = parseJsonPayload<SummaryResponse>(interaction.output_text);
      if (
        !parsed.title ||
        !parsed.overview ||
        !Array.isArray(parsed.importantPoints) ||
        !Array.isArray(parsed.keyConcepts)
      ) {
        res.status(502).json({error: 'Could not format the generated summary. Please try again.'});
        return;
      }

      res.json({summary: parsed});
    } catch (err) {
      const {status, message: errorMessage} = extractErrorMessage(err);
      res.status(status).json({error: errorMessage});
    }
  });

  app.post('/api/quiz', async (req: Request, res: Response) => {
    if (!ensureApiKey()) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets to use Quiz Generator.',
      });
      return;
    }

    const body = req.body as {topic?: unknown; difficulty?: unknown};
    const topic = typeof body.topic === 'string' ? body.topic.trim() : '';
    const difficulty =
      body.difficulty === 'beginner' || body.difficulty === 'advanced' ? body.difficulty : 'intermediate';

    if (topic.length < 2) {
      res.status(400).json({error: 'Please enter a study topic (at least 2 characters).'});
      return;
    }
    if (topic.length > 200) {
      res.status(400).json({error: 'Please keep the topic under 200 characters.'});
      return;
    }

    const difficultyDesc =
      difficulty === 'beginner'
        ? 'introductory college level focusing on foundational definitions and core ideas'
        : difficulty === 'advanced'
          ? 'upper-division college level focusing on analysis, edge cases, and multi-step reasoning'
          : 'standard undergraduate exam level blending conceptual understanding and application';

    const systemInstruction = `You are a college professor designing a fair, accurate multiple-choice quiz at the ${difficultyDesc}. Generate strictly 5 distinct questions. Every question must have exactly 4 plausible answer options with exactly 1 unambiguously correct answer. Distribute the correctIndex fairly across 0, 1, 2, and 3. Provide a clear 1-2 sentence explanation for why the correct answer is right. Return strictly valid JSON matching the requested schema.`;

    try {
      const interaction = await callWithRetry(() =>
        ai.interactions.create({
          model: GEMINI_MODEL,
          input: `Create a 5-question multiple-choice quiz on the topic: "${topic}".`,
          system_instruction: systemInstruction,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                topic: {type: 'string', description: 'Clean formatted title of the quiz topic.'},
                questions: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      question: {type: 'string', description: 'The multiple-choice question text.'},
                      options: {
                        type: 'array',
                        items: {type: 'string'},
                        description: 'Exactly 4 distinct answer choices without letter prefixes.',
                      },
                      correctIndex: {
                        type: 'integer',
                        description: 'Zero-based index (0, 1, 2, or 3) of the correct option.',
                      },
                      explanation: {
                        type: 'string',
                        description: 'Short, helpful explanation of the correct answer.',
                      },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation'],
                  },
                  description: 'Exactly 5 multiple-choice questions.',
                },
              },
              required: ['topic', 'questions'],
            },
          },
        }),
      );

      const parsed = parseJsonPayload<QuizResponse>(interaction.output_text);
      const validQuestions = Array.isArray(parsed.questions)
        ? parsed.questions
            .filter(
              (q) =>
                typeof q?.question === 'string' &&
                Array.isArray(q.options) &&
                q.options.length === 4 &&
                typeof q.correctIndex === 'number' &&
                q.correctIndex >= 0 &&
                q.correctIndex <= 3 &&
                typeof q.explanation === 'string',
            )
            .slice(0, 5)
            .map((q) => ({
              question: q.question.trim(),
              options: q.options.map((opt) => String(opt).replace(/^[A-D][).:]\s*/i, '').trim()),
              correctIndex: Math.floor(q.correctIndex),
              explanation: q.explanation.trim(),
            }))
        : [];

      if (validQuestions.length !== 5) {
        res.status(502).json({
          error: 'Could not generate a complete 5-question quiz. Please try again.',
        });
        return;
      }

      res.json({
        quiz: {
          topic: parsed.topic?.trim() || topic,
          questions: validQuestions,
        },
      });
    } catch (err) {
      const {status, message: errorMessage} = extractErrorMessage(err);
      res.status(status).json({error: errorMessage});
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd && fs.existsSync(path.resolve(__dirname, 'dist'))) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Study Buddy server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start AI Study Buddy server:', err);
  process.exit(1);
});
