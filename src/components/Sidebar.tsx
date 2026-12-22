import {
  BookOpen,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Home,
  MessageSquareText,
  X,
} from 'lucide-react';
import type {ComponentType} from 'react';
import type {ViewId} from '../types';

interface NavItem {
  id: ViewId;
  label: string;
  description: string;
  icon: ComponentType<{className?: string}>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: 'home',
    label: 'Home',
    description: 'Dashboard overview',
    icon: Home,
  },
  {
    id: 'tutor',
    label: 'AI Chat Tutor',
    description: 'Ask any question',
    icon: MessageSquareText,
  },
  {
    id: 'summarizer',
    label: 'Notes Summarizer',
    description: 'Distill lecture notes',
    icon: FileText,
  },
  {
    id: 'quiz',
    label: 'Quiz Generator',
    description: 'Practice with 5 MCQs',
    icon: ClipboardCheck,
  },
  {
    id: 'sdg',
    label: 'About SDG 4',
    description: 'Quality Education',
    icon: BookOpen,
  },
];

interface SidebarProps {
  activeView: ViewId;
  onSelectView: (view: ViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  questionsAsked: number;
  summariesCreated: number;
  quizzesCompleted: number;
}

export function Sidebar({
  activeView,
  onSelectView,
  mobileOpen,
  onCloseMobile,
  questionsAsked,
  summariesCreated,
  quizzesCompleted,
}: SidebarProps) {
  const handleSelect = (view: ViewId) => {
    onSelectView(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200/80">
      {/* Brand Lockup */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-lg"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
            AI Study Buddy
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-xs font-medium text-slate-400">Workspace</p>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    }`}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold whitespace-nowrap">
                      {item.label}
                    </span>
                    <span
                      className={`block truncate text-xs ${
                        isActive ? 'text-blue-600/80' : 'text-slate-400'
                      }`}
                    >
                      {item.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Real Session Activity Summary */}
      <div className="border-t border-slate-100 p-4">
        <p className="mb-3 text-xs font-medium text-slate-500">Your Session</p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-slate-50 px-2 py-2.5">
            <dt className="text-[11px] text-slate-500">Questions</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {questionsAsked}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 px-2 py-2.5">
            <dt className="text-[11px] text-slate-500">Notes</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {summariesCreated}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 px-2 py-2.5">
            <dt className="text-[11px] text-slate-500">Quizzes</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
              {quizzesCompleted}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-[11px] text-slate-400">
          UN SDG 4 · Quality Education
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}
