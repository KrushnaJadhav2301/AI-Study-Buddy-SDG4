export type ViewId = 'home' | 'tutor' | 'summarizer' | 'quiz' | 'sdg';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export type SummaryDetailLevel = 'concise' | 'standard' | 'detailed';

export interface SummaryResult {
  title: string;
  overview: string;
  importantPoints: string[];
  keyConcepts: Array<{
    term: string;
    definition: string;
  }>;
  studyTip: string;
}

export interface SavedSummary {
  id: string;
  createdAt: string;
  detailLevel: SummaryDetailLevel;
  summary: SummaryResult;
  sourcePreview: string;
}

export type QuizDifficulty = 'beginner' | 'intermediate' | 'advanced';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizData {
  topic: string;
  questions: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  topic: string;
  difficulty: QuizDifficulty;
  score: number;
  total: number;
  completedAt: string;
}

export interface StudyState {
  chatMessages: ChatMessage[];
  savedSummaries: SavedSummary[];
  quizAttempts: QuizAttempt[];
}
