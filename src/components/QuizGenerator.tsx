import {useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type {QuizAttempt, QuizData, QuizDifficulty} from '../types';

const SUGGESTED_TOPICS = [
  'Data Structures and Algorithms',
  'Macroeconomics',
  'Cell Biology',
  'Operating Systems',
  'World War II History',
  'Linear Algebra',
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface QuizGeneratorProps {
  quizAttempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
}

export function QuizGenerator({
  quizAttempts,
  onRecordAttempt,
}: QuizGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('intermediate');
  const [quiz, setQuiz] = useState<QuizData | null>(null);
  const [activeDifficulty, setActiveDifficulty] = useState<QuizDifficulty>('intermediate');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generateQuiz = async (requestedTopic?: string) => {
    const cleanTopic = (requestedTopic ?? topic).trim();
    if (cleanTopic.length < 2) {
      setError('Please enter a topic to generate a quiz.');
      return;
    }

    if (requestedTopic) {
      setTopic(requestedTopic);
    }

    setError(null);
    setLoading(true);
    setSubmitted(false);
    setAnswers({});

    try {
      const response = await fetch('/api/quiz', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({topic: cleanTopic, difficulty}),
      });

      const data = (await response.json().catch(() => ({}))) as {
        quiz?: QuizData;
        error?: string;
      };

      if (!response.ok || !data.quiz || data.quiz.questions.length !== 5) {
        throw new Error(
          data.error || 'Could not generate a 5-question quiz right now. Please try again.',
        );
      }

      setQuiz(data.quiz);
      setActiveDifficulty(difficulty);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Network error while generating quiz.',
      );
    } finally {
      setLoading(false);
    }
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = quiz?.questions.length ?? 0;

  const score = quiz
    ? quiz.questions.reduce(
        (acc, q, idx) => (answers[idx] === q.correctIndex ? acc + 1 : acc),
        0,
      )
    : 0;

  const handleSelectOption = (questionIndex: number, optionIndex: number) => {
    if (submitted) {
      return;
    }
    setAnswers((prev) => ({...prev, [questionIndex]: optionIndex}));
  };

  const handleSubmitQuiz = () => {
    if (!quiz || answeredCount < quiz.questions.length) {
      return;
    }
    setSubmitted(true);
    onRecordAttempt({
      id: `quiz-${Date.now()}`,
      topic: quiz.topic,
      difficulty: activeDifficulty,
      score,
      total: quiz.questions.length,
      completedAt: new Date().toISOString(),
    });
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const getScoreMessage = (earned: number, total: number): string => {
    const ratio = earned / total;
    if (ratio === 1) return 'Perfect score — strong mastery of this topic.';
    if (ratio >= 0.8) return 'Great work — review the explanation below for anything missed.';
    if (ratio >= 0.6) return 'Solid progress — revisit the highlighted concepts and try again.';
    return 'Good practice round — read each explanation closely and retake the quiz.';
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Quiz Generator
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter any academic topic to generate 5 multiple-choice questions with instant grading and explanations.
        </p>
      </div>

      {/* Topic Setup Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void generateQuiz();
          }}
          className="space-y-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex-1">
              <label htmlFor="quiz-topic-input" className="sr-only">
                Study topic
              </label>
              <input
                id="quiz-topic-input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Enter a topic (e.g., Photosynthesis, Binary Trees, Keynesian Economics)..."
                disabled={loading}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <button
              type="submit"
              disabled={loading || topic.trim().length < 2}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  Generate 5-Question Quiz
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400">Try:</span>
              {SUGGESTED_TOPICS.slice(0, 4).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void generateQuiz(item)}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-blue-700 whitespace-nowrap disabled:opacity-50"
                >
                  {item}
                </button>
              ))}
            </div>

            <div
              role="group"
              aria-label="Quiz difficulty"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1"
            >
              {(['beginner', 'intermediate', 'advanced'] as QuizDifficulty[]).map(
                (level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 ${
                      difficulty === level
                        ? 'bg-white text-indigo-700 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level}
                  </button>
                ),
              )}
            </div>
          </div>
        </form>

        {error ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}
      </section>

      {/* Loading State */}
      {loading ? (
        <div className="space-y-4" aria-live="polite" aria-label="Generating quiz questions">
          {[1, 2, 3].map((n) => (
            <div key={n} className="rounded-2xl border border-slate-200 bg-white p-6 animate-pulse">
              <div className="h-5 w-3/4 rounded bg-slate-100" />
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="h-11 rounded-xl bg-slate-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
                <div className="h-11 rounded-xl bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : quiz ? (
        <div className="space-y-5">
          {/* Progress / Score Banner */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4">
            <div>
              <p className="text-xs text-slate-500 capitalize">
                {activeDifficulty} level · 5 multiple-choice questions
              </p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-slate-900">
                {quiz.topic}
              </h2>
            </div>

            {submitted ? (
              <div className="flex flex-wrap items-center gap-4">
                <div className="text-right">
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                    {score} / {totalQuestions}
                  </p>
                  <p className="text-xs font-medium text-blue-700 tabular-nums">
                    {Math.round((score / totalQuestions) * 100)}% score
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retake Quiz
                </button>
              </div>
            ) : (
              <div className="text-sm font-medium text-slate-600 tabular-nums">
                {answeredCount} of {totalQuestions} answered
              </div>
            )}
          </div>

          {submitted ? (
            <div
              role="status"
              className={`rounded-2xl border px-5 py-4 text-sm font-medium ${
                score >= 4
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : score >= 3
                    ? 'border-blue-200 bg-blue-50 text-blue-900'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
              }`}
            >
              {getScoreMessage(score, totalQuestions)}
            </div>
          ) : null}

          {/* Question Cards */}
          <div className="space-y-4">
            {quiz.questions.map((q, qIdx) => {
              const selected = answers[qIdx];
              const isCorrect = selected === q.correctIndex;

              return (
                <article
                  key={qIdx}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="font-display text-base font-semibold leading-snug text-slate-900">
                      <span className="mr-2 font-mono text-sm text-indigo-600 tabular-nums">
                        {qIdx + 1}.
                      </span>
                      {q.question}
                    </h3>

                    {submitted ? (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold whitespace-nowrap ${
                          isCorrect ? 'text-emerald-700' : 'text-red-700'
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Correct
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Incorrect
                          </>
                        )}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {q.options.map((opt, oIdx) => {
                      const isChosen = selected === oIdx;
                      const isAnswer = oIdx === q.correctIndex;

                      let optionClasses =
                        'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40';

                      if (submitted) {
                        if (isAnswer) {
                          optionClasses =
                            'border-emerald-400 bg-emerald-50 text-emerald-950 font-medium';
                        } else if (isChosen && !isAnswer) {
                          optionClasses =
                            'border-red-300 bg-red-50 text-red-900';
                        } else {
                          optionClasses =
                            'border-slate-200 bg-slate-50/60 text-slate-500';
                        }
                      } else if (isChosen) {
                        optionClasses =
                          'border-blue-600 bg-blue-50 text-blue-900 font-medium ring-1 ring-blue-600';
                      }

                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => handleSelectOption(qIdx, oIdx)}
                          disabled={submitted}
                          className={`flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${optionClasses}`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold ${
                              submitted && isAnswer
                                ? 'bg-emerald-600 text-white'
                                : submitted && isChosen && !isAnswer
                                  ? 'bg-red-600 text-white'
                                  : isChosen && !submitted
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {OPTION_LETTERS[oIdx]}
                          </span>
                          <span className="flex-1 leading-snug">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {submitted ? (
                    <div className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">
                        Correct answer ({OPTION_LETTERS[q.correctIndex]}):{' '}
                      </span>
                      {q.explanation}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          {/* Submit Footer */}
          {!submitted ? (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-4">
              <p className="text-sm text-slate-600">
                {answeredCount < totalQuestions
                  ? `Select an answer for all ${totalQuestions} questions to submit.`
                  : 'All questions answered. Ready to check your score!'}
              </p>
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={answeredCount < totalQuestions}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0"
              >
                Submit Quiz
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
            <ClipboardCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Ready to test your knowledge?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Type any subject above or click one of the suggested topics to generate a custom 5-question multiple-choice quiz.
          </p>
        </section>
      )}

      {/* Recent Quiz History */}
      {quizAttempts.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Recent Quiz History
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="py-2 pr-4">Topic</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quizAttempts.slice(0, 6).map((attempt) => (
                  <tr key={attempt.id}>
                    <td className="py-2.5 pr-4 font-medium text-slate-800">
                      {attempt.topic}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-500 capitalize">
                      {attempt.difficulty}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-500 tabular-nums">
                      {new Date(attempt.completedAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {attempt.score}/{attempt.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
