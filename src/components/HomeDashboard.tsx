import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  MessageSquareText,
} from 'lucide-react';
import type {QuizAttempt, SavedSummary, ViewId} from '../types';
import {ResilientImage} from './ResilientImage';

const HERO_IMAGE = '/src/assets/images/hero_study_desk_1797950738008.jpg';

interface HomeDashboardProps {
  onNavigate: (view: ViewId) => void;
  questionsAsked: number;
  savedSummaries: SavedSummary[];
  quizAttempts: QuizAttempt[];
}

export function HomeDashboard({
  onNavigate,
  questionsAsked,
  savedSummaries,
  quizAttempts,
}: HomeDashboardProps) {
  const averageScore =
    quizAttempts.length > 0
      ? Math.round(
          (quizAttempts.reduce((sum, item) => sum + item.score / item.total, 0) /
            quizAttempts.length) *
            100,
        )
      : null;

  const hasActivity =
    questionsAsked > 0 || savedSummaries.length > 0 || quizAttempts.length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Hero Banner */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7">
            <p className="mb-3 text-xs font-medium text-blue-700">
              UN SDG 4 · Quality Education
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12] [text-wrap:balance]">
              Welcome to AI Study Buddy
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
              Understand complex lectures, turn lengthy notes into clear study guides,
              and test your recall with instant multiple-choice quizzes designed for
              college learners.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('tutor')}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                Ask the AI Tutor
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('sdg')}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:text-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0"
              >
                Learn about SDG 4
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="relative min-h-[240px] lg:col-span-5 lg:min-h-[340px]">
            <ResilientImage
              src={HERO_IMAGE}
              alt="Clean sunlit college study desk with open notebook, laptop, and textbooks"
              fallbackLabel="Focused academic workspace"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Primary Feature Cards */}
      <section aria-labelledby="study-tools-heading">
        <div className="mb-4 flex items-baseline justify-between gap-4">
          <h2
            id="study-tools-heading"
            className="font-display text-xl font-semibold tracking-tight text-slate-900"
          >
            Study Tools
          </h2>
          <p className="text-xs text-slate-500">
            Choose a tool to begin
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {/* AI Chat Tutor Card */}
          <button
            type="button"
            onClick={() => onNavigate('tutor')}
            className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all duration-150 hover:border-blue-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold text-slate-900">
              AI Chat Tutor
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
              Ask any academic question and get step-by-step explanations, worked
              examples, and follow-up guidance.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 whitespace-nowrap">
              Open Tutor
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>

          {/* Notes Summarizer Card */}
          <button
            type="button"
            onClick={() => onNavigate('summarizer')}
            className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all duration-150 hover:border-violet-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600 transition-colors group-hover:bg-violet-600 group-hover:text-white">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold text-slate-900">
              Notes Summarizer
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
              Paste raw lecture or textbook notes to generate a structured overview,
              important points, and key concepts.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 whitespace-nowrap">
              Summarize Notes
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>

          {/* Quiz Generator Card */}
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 text-left transition-all duration-150 hover:border-indigo-300 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-display text-lg font-semibold text-slate-900">
              Quiz Generator
            </h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
              Enter any subject topic to create 5 multiple-choice questions with
              instant scoring and clear explanations.
            </p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 whitespace-nowrap">
              Start a Quiz
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </section>

      {/* Real Session Snapshot */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-4">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Session Activity
          </h2>
          <p className="text-xs text-slate-500">
            Saved locally in this browser
          </p>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500">Tutor Questions</dt>
            <dd className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {questionsAsked}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Notes Summarized</dt>
            <dd className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {savedSummaries.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Quizzes Taken</dt>
            <dd className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {quizAttempts.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Average Quiz Score</dt>
            <dd className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {averageScore !== null ? `${averageScore}%` : '—'}
            </dd>
          </div>
        </dl>

        {hasActivity ? (
          <div className="mt-6 border-t border-slate-100 pt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="text-xs font-medium text-slate-500">Recent Quiz Results</h3>
              {quizAttempts.length > 0 ? (
                <ul className="mt-2.5 divide-y divide-slate-100">
                  {quizAttempts.slice(0, 3).map((attempt) => (
                    <li key={attempt.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span className="truncate font-medium text-slate-800">{attempt.topic}</span>
                      <span className="shrink-0 font-mono text-xs text-slate-600 tabular-nums">
                        {attempt.score}/{attempt.total}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-sm text-slate-500">No quizzes completed yet.</p>
              )}
            </div>
            <div>
              <h3 className="text-xs font-medium text-slate-500">Recent Note Summaries</h3>
              {savedSummaries.length > 0 ? (
                <ul className="mt-2.5 divide-y divide-slate-100">
                  {savedSummaries.slice(0, 3).map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span className="truncate font-medium text-slate-800">{item.summary.title}</span>
                      <span className="shrink-0 text-xs text-slate-500 capitalize">
                        {item.detailLevel}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2.5 text-sm text-slate-500">No summaries saved yet.</p>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-6 flex flex-col items-start justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3 text-sm text-slate-600">
              <BookOpen className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
              <span>Your tutor questions, summaries, and quiz scores will appear here as you study.</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-sm font-semibold text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
            >
              Take your first quiz
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
