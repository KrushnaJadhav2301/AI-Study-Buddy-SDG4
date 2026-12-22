import {useState} from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  FileText,
  Lightbulb,
  Loader2,
  Trash2,
} from 'lucide-react';
import type {SavedSummary, SummaryDetailLevel, SummaryResult} from '../types';

const SAMPLE_NOTES = `Photosynthesis is the biochemical process by which green plants, algae, and some bacteria convert light energy into chemical energy stored in glucose. It takes place inside chloroplasts, specifically using the pigment chlorophyll, which absorbs blue and red wavelengths of light while reflecting green.

The process happens in two major stages:
1. Light-Dependent Reactions (Thylakoid Membranes): Light strikes Photosystem II and Photosystem I, splitting water molecules (photolysis) to release oxygen gas (O2) as a byproduct. Electrons move down an electron transport chain, creating a proton gradient that drives ATP synthase to produce ATP and reducing NADP+ into NADPH.
2. Calvin Cycle / Light-Independent Reactions (Stroma): Using the ATP and NADPH generated in stage one, the enzyme RuBisCO fixes atmospheric carbon dioxide (CO2) onto RuBP. Through carbon fixation, reduction, and regeneration phases, the cycle synthesizes G3P, which cells combine to form glucose and other carbohydrates.

Factors affecting the rate of photosynthesis include light intensity, carbon dioxide concentration, and temperature. If any single factor is in short supply, it acts as a limiting factor that caps the overall rate regardless of how abundant the other factors are.`;

interface NotesSummarizerProps {
  savedSummaries: SavedSummary[];
  onSaveSummary: (entry: SavedSummary) => void;
  onDeleteSummary: (id: string) => void;
}

export function NotesSummarizer({
  savedSummaries,
  onSaveSummary,
  onDeleteSummary,
}: NotesSummarizerProps) {
  const [notes, setNotes] = useState('');
  const [detailLevel, setDetailLevel] = useState<SummaryDetailLevel>('standard');
  const [currentSummary, setCurrentSummary] = useState<SummaryResult | null>(
    savedSummaries[0]?.summary ?? null,
  );
  const [currentLevel, setCurrentLevel] = useState<SummaryDetailLevel>(
    savedSummaries[0]?.detailLevel ?? 'standard',
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const wordCount = notes.trim() ? notes.trim().split(/\s+/).length : 0;

  const handleSummarize = async () => {
    const trimmed = notes.trim();
    if (trimmed.length < 30) {
      setError('Please paste at least 30 characters of study notes before summarizing.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/summarize', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({notes: trimmed, detailLevel}),
      });

      const data = (await response.json().catch(() => ({}))) as {
        summary?: SummaryResult;
        error?: string;
      };

      if (!response.ok || !data.summary) {
        throw new Error(data.error || 'Could not summarize these notes. Please try again.');
      }

      setCurrentSummary(data.summary);
      setCurrentLevel(detailLevel);

      onSaveSummary({
        id: `sum-${Date.now()}`,
        createdAt: new Date().toISOString(),
        detailLevel,
        summary: data.summary,
        sourcePreview: trimmed.slice(0, 120),
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Network error while summarizing notes.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopySummary = async () => {
    if (!currentSummary) {
      return;
    }
    const plain = [
      currentSummary.title,
      '',
      'Overview:',
      currentSummary.overview,
      '',
      'Important Points:',
      ...currentSummary.importantPoints.map((pt) => `- ${pt}`),
      '',
      'Key Concepts:',
      ...currentSummary.keyConcepts.map((kc) => `- ${kc.term}: ${kc.definition}`),
      '',
      `Study Tip: ${currentSummary.studyTip}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(plain);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable.
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Notes Summarizer
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Paste lecture or textbook notes to extract a clear overview, important points, and key concepts.
          </p>
        </div>

        {/* Interactive Detail Level Control */}
        <div
          role="group"
          aria-label="Summary detail level"
          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"
        >
          {(['concise', 'standard', 'detailed'] as SummaryDetailLevel[]).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDetailLevel(level)}
              className={`min-h-8 rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                detailLevel === level
                  ? 'bg-violet-600 text-white'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Notes Input */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <label htmlFor="study-notes-input" className="text-sm font-semibold text-slate-900">
              Your Study Notes
            </label>
            <div className="flex items-center gap-3 text-xs">
              <button
                type="button"
                onClick={() => {
                  setNotes(SAMPLE_NOTES);
                  setError(null);
                }}
                className="font-medium text-violet-600 hover:text-violet-700 whitespace-nowrap"
              >
                Load sample notes
              </button>
              {notes ? (
                <button
                  type="button"
                  onClick={() => {
                    setNotes('');
                    setError(null);
                  }}
                  className="font-medium text-slate-500 hover:text-slate-800 whitespace-nowrap"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          <textarea
            id="study-notes-input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={13}
            placeholder="Paste your lecture notes, article excerpt, or chapter outline here..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20"
            disabled={loading}
          />

          <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500">
            <span className="tabular-nums">
              {wordCount} words · {notes.length.toLocaleString()} / 30,000 characters
            </span>
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void handleSummarize()}
            disabled={loading || notes.trim().length < 30}
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Summarizing Notes...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" aria-hidden="true" />
                Generate Summary
              </>
            )}
          </button>
        </section>

        {/* Right: Structured Summary Output */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 lg:col-span-7">
          {loading ? (
            <div className="space-y-5 animate-pulse" aria-live="polite" aria-label="Generating summary">
              <div className="h-7 w-2/3 rounded-lg bg-slate-100" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-11/12 rounded bg-slate-100" />
                <div className="h-4 w-4/5 rounded bg-slate-100" />
              </div>
              <div className="space-y-2.5 pt-2">
                <div className="h-4 w-1/3 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-4 w-10/12 rounded bg-slate-100" />
                <div className="h-4 w-11/12 rounded bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
                <div className="h-24 rounded-xl bg-slate-100" />
                <div className="h-24 rounded-xl bg-slate-100" />
              </div>
            </div>
          ) : currentSummary ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-medium text-violet-700 capitalize">
                    {currentLevel} summary
                  </p>
                  <h2 className="mt-1 font-display text-xl font-bold text-slate-900">
                    {currentSummary.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopySummary()}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Summary
                    </>
                  )}
                </button>
              </div>

              {/* Overview */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Overview</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-700">
                  {currentSummary.overview}
                </p>
              </div>

              {/* Important Points */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Important Points</h3>
                <ul className="mt-3 space-y-2.5">
                  {currentSummary.importantPoints.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                      <span className="mt-0.5 font-mono text-xs font-semibold text-violet-600 tabular-nums shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Key Concepts */}
              <div className="border-t border-slate-100 pt-5">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-blue-600" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-slate-900">Key Concepts</h3>
                </div>
                <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  {currentSummary.keyConcepts.map((concept, idx) => (
                    <div key={idx} className="border-t border-slate-100 pt-3">
                      <dt className="font-display text-sm font-semibold text-slate-900">
                        {concept.term}
                      </dt>
                      <dd className="mt-1 text-sm leading-relaxed text-slate-600">
                        {concept.definition}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Study Tip */}
              {currentSummary.studyTip ? (
                <div className="rounded-xl bg-blue-50/70 px-4 py-3.5 text-sm text-slate-700">
                  <div className="flex items-start gap-2.5">
                    <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
                    <div>
                      <span className="font-semibold text-slate-900">Study tip: </span>
                      {currentSummary.studyTip}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Your structured summary will appear here
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Paste any notes on the left or click &ldquo;Load sample notes&rdquo; to see a complete overview, key takeaways, and concept glossary.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* Saved Summaries */}
      {savedSummaries.length > 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Recent Summaries
          </h2>
          <ul className="mt-3 divide-y divide-slate-100">
            {savedSummaries.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCurrentSummary(item.summary);
                    setCurrentLevel(item.detailLevel);
                  }}
                  className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
                >
                  <p className="truncate text-sm font-semibold text-slate-800 hover:text-violet-700">
                    {item.summary.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 capitalize">
                    {item.detailLevel} · {item.summary.keyConcepts.length} key concepts ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteSummary(item.id)}
                  aria-label={`Delete summary ${item.summary.title}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 shrink-0"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
