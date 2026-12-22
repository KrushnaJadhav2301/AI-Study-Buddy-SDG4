import {useEffect, useRef, useState} from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  GraduationCap,
  Loader2,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import type {ChatMessage} from '../types';
import {MarkdownText} from './MarkdownText';

const SUGGESTED_QUESTIONS = [
  'Explain Big-O notation with simple examples for sorting algorithms.',
  'How does cellular respiration convert glucose into ATP?',
  'What is the difference between fiscal policy and monetary policy?',
  'Walk me through solving a separable differential equation step by step.',
  'Compare TCP and UDP and explain when each protocol is preferred.',
  'Summarize the main causes and consequences of the Industrial Revolution.',
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

interface ChatTutorProps {
  messages: ChatMessage[];
  onMessagesChange: (next: ChatMessage[]) => void;
}

export function ChatTutor({messages, onMessagesChange}: ChatTutorProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const endOfChatRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    endOfChatRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length, loading]);

  const sendQuestion = async (rawQuestion: string, isRetry = false) => {
    const question = rawQuestion.trim();
    if (!question || loading) {
      return;
    }

    setError(null);
    setFailedPrompt(null);
    setConfirmClear(false);

    let historyForApi = messages;
    let updatedMessages = messages;

    if (!isRetry) {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: question,
        timestamp: new Date().toISOString(),
      };
      updatedMessages = [...messages, userMsg];
      onMessagesChange(updatedMessages);
      setInput('');
      historyForApi = messages;
    } else {
      historyForApi = messages.slice(0, -1);
    }

    setLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          message: question,
          history: historyForApi.slice(-10).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error || 'Could not get an answer right now. Please try again.',
        );
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: new Date().toISOString(),
      };

      onMessagesChange([...updatedMessages, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Network error while contacting the tutor.';
      setError(message);
      setFailedPrompt(question);
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  const handleClear = () => {
    onMessagesChange([]);
    setError(null);
    setFailedPrompt(null);
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-8.5rem)] min-h-[560px] max-w-5xl flex-col rounded-3xl border border-slate-200 bg-white overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-slate-900">
            AI Chat Tutor
          </h1>
          <p className="text-xs text-slate-500">
            Ask any college-level question · Conversation saved locally
          </p>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 0 ? (
            confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 whitespace-nowrap shrink-0"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Chat
              </button>
            )
          ) : null}
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-7">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col justify-center">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="font-display text-2xl font-semibold text-slate-900">
                What would you like to learn today?
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Type any question below or choose a suggested prompt to start a guided explanation.
              </p>
            </div>

            <div className="mx-auto mt-7 grid w-full max-w-3xl grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUGGESTED_QUESTIONS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendQuestion(prompt)}
                  disabled={loading}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-left text-sm leading-snug text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50/60 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-60"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[90%] sm:max-w-[82%] ${
                      isUser
                        ? 'rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-white'
                        : 'rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50/70 px-5 py-4 text-slate-800'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap text-[15px] leading-relaxed">
                        {msg.text}
                      </p>
                    ) : (
                      <MarkdownText content={msg.text} />
                    )}
                    <div
                      className={`mt-2 flex items-center justify-between gap-4 text-[11px] ${
                        isUser ? 'text-blue-100' : 'text-slate-400'
                      }`}
                    >
                      <span className="tabular-nums">
                        {isUser ? 'You' : 'AI Study Buddy'} · {formatTime(msg.timestamp)}
                      </span>
                      {!isUser ? (
                        <button
                          type="button"
                          onClick={() => void handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy
                            </>
                          )}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}

            {loading ? (
              <div className="flex justify-start" aria-live="polite">
                <div className="inline-flex items-center gap-2.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" aria-hidden="true" />
                  Thinking through your question...
                </div>
              </div>
            ) : null}

            {error ? (
              <div
                role="alert"
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <span>{error}</span>
                </div>
                {failedPrompt ? (
                  <button
                    type="button"
                    onClick={() => void sendQuestion(failedPrompt, true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-100 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Retry
                  </button>
                ) : null}
              </div>
            ) : null}

            <div ref={endOfChatRef} />
          </div>
        )}
      </div>

      {/* Quick suggestions bar when chatting */}
      {messages.length > 0 && messages.length < 4 ? (
        <div className="flex items-center gap-2 overflow-x-auto border-t border-slate-100 bg-slate-50/50 px-5 py-2.5 sm:px-7">
          <span className="shrink-0 text-xs text-slate-400">Follow up:</span>
          {[
            'Give me a real-world example of that.',
            'Explain this more simply.',
            'Give me a quick practice question.',
          ].map((followUp) => (
            <button
              key={followUp}
              type="button"
              onClick={() => void sendQuestion(followUp)}
              disabled={loading}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 whitespace-nowrap shrink-0 disabled:opacity-50"
            >
              {followUp}
            </button>
          ))}
        </div>
      ) : null}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendQuestion(input);
        }}
        className="border-t border-slate-200 bg-white p-4 sm:px-6"
      >
        <div className="mx-auto flex max-w-3xl items-end gap-3">
          <label htmlFor="tutor-question" className="sr-only">
            Ask an academic question
          </label>
          <textarea
            id="tutor-question"
            ref={textareaRef}
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendQuestion(input);
              }
            }}
            placeholder="Ask any academic question (press Enter to send, Shift+Enter for new line)..."
            className="min-h-[52px] max-h-40 flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 whitespace-nowrap shrink-0"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
