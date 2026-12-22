import type {ChatMessage, QuizAttempt, SavedSummary} from '../types';

const CHAT_KEY = 'ai-study-buddy:chat-history:v1';
const SUMMARIES_KEY = 'ai-study-buddy:summaries:v1';
const QUIZZES_KEY = 'ai-study-buddy:quiz-attempts:v1';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      return fallback;
    }
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function loadChatHistory(): ChatMessage[] {
  const data = readJson<unknown>(CHAT_KEY, []);
  return Array.isArray(data) ? (data as ChatMessage[]) : [];
}

export function saveChatHistory(messages: ChatMessage[]): void {
  writeJson(CHAT_KEY, messages.slice(-60));
}

export function loadSavedSummaries(): SavedSummary[] {
  const data = readJson<unknown>(SUMMARIES_KEY, []);
  return Array.isArray(data) ? (data as SavedSummary[]) : [];
}

export function saveSavedSummaries(summaries: SavedSummary[]): void {
  writeJson(SUMMARIES_KEY, summaries.slice(0, 12));
}

export function loadQuizAttempts(): QuizAttempt[] {
  const data = readJson<unknown>(QUIZZES_KEY, []);
  return Array.isArray(data) ? (data as QuizAttempt[]) : [];
}

export function saveQuizAttempts(attempts: QuizAttempt[]): void {
  writeJson(QUIZZES_KEY, attempts.slice(0, 20));
}
