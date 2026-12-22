import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileText,
  Globe,
  MessageSquareText,
} from 'lucide-react';
import type {ViewId} from '../types';
import {ResilientImage} from './ResilientImage';

const SDG_IMAGE = '/src/assets/images/sdg_quality_education_1797950737474.jpg';

const SDG_TARGETS = [
  {
    code: '4.3',
    title: 'Equal access to higher education',
    detail:
      'Ensure equal access for all learners to affordable and quality technical, vocational, and university education.',
  },
  {
    code: '4.4',
    title: 'Relevant skills for the future',
    detail:
      'Strengthen analytical, digital, and problem-solving skills that help students succeed in employment and lifelong careers.',
  },
  {
    code: '4.5',
    title: 'Eliminate learning disparities',
    detail:
      'Remove barriers so students regardless of background, language, or geography can study at their own pace with strong support.',
  },
  {
    code: '4.6',
    title: 'Universal literacy and comprehension',
    detail:
      'Help learners read complex academic texts with confidence, extract key ideas, and retain essential knowledge.',
  },
];

interface AboutSdgProps {
  onNavigate: (view: ViewId) => void;
}

export function AboutSdg({onNavigate}: AboutSdgProps) {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Editorial Hero */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white">
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6">
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              United Nations Sustainable Development Goals
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl [text-wrap:balance]">
              SDG 4: Quality Education
            </h1>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              Goal 4 calls on the world to &ldquo;ensure inclusive and equitable quality
              education and promote lifelong learning opportunities for all.&rdquo; Even
              in higher education, students face uneven access to private tutoring,
              dense lecture materials, and timely exam feedback.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              AI Study Buddy brings those essential academic supports together in a
              single, distraction-free workspace available whenever a student needs to
              learn.
            </p>
          </div>

          <div className="relative min-h-[240px] lg:col-span-6 lg:min-h-[340px]">
            <ResilientImage
              src={SDG_IMAGE}
              alt="Diverse college students studying and collaborating around laptops in a bright library"
              fallbackLabel="Inclusive learning community"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* How AI Study Buddy Supports Accessibility */}
      <section className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            How this project makes learning more accessible
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Each tool directly addresses a common friction point college students encounter when studying independently.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="border-t border-slate-200 pt-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
              On-demand tutoring
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Not every student can afford one-on-one tutoring or attend office hours
              outside work shifts. The AI Chat Tutor answers questions patiently at
              any hour, breaking tough ideas into step-by-step explanations.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('tutor')}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Try AI Chat Tutor
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
              Digestible study notes
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Dense readings and fast-paced lectures can overwhelm students learning
              in a second language or balancing jobs. The Notes Summarizer highlights
              core points and defines key terms clearly.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('summarizer')}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-violet-600 hover:text-violet-700"
            >
              Try Notes Summarizer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ClipboardCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
              Active recall practice
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Self-testing is one of the most effective ways to retain knowledge. The
              Quiz Generator builds instant 5-question practice checks with clear
              feedback so learners spot gaps before exams.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Try Quiz Generator
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Key SDG 4 Targets */}
      <section className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8">
        <div className="flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-blue-600" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
            Related SDG 4 Targets
          </h2>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {SDG_TARGETS.map((target) => (
            <div key={target.code} className="border-t border-slate-100 pt-4">
              <dt className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums">
                  Target {target.code}
                </span>
                <span className="font-display text-base font-semibold text-slate-900">
                  {target.title}
                </span>
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {target.detail}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
