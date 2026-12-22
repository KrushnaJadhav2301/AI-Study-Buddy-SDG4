import {useEffect, useState} from 'react';
import {GraduationCap, Menu} from 'lucide-react';
import {AboutSdg} from './components/AboutSdg';
import {ChatTutor} from './components/ChatTutor';
import {HomeDashboard} from './components/HomeDashboard';
import {NotesSummarizer} from './components/NotesSummarizer';
import {QuizGenerator} from './components/QuizGenerator';
import {Sidebar} from './components/Sidebar';
import {
  loadChatHistory,
  loadQuizAttempts,
  loadSavedSummaries,
  saveChatHistory,
  saveQuizAttempts,
  saveSavedSummaries,
} from './lib/storage';
import type {ChatMessage, QuizAttempt, SavedSummary, ViewId} from './types';

const VIEW_TITLES: Record<ViewId, string> = {
  home: 'Home Dashboard',
  tutor: 'AI Chat Tutor',
  summarizer: 'Notes Summarizer',
  quiz: 'Quiz Generator',
  sdg: 'About SDG 4',
};

export default function App() {
  const [activeView, setActiveView] = useState<ViewId>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [savedSummaries, setSavedSummaries] = useState<SavedSummary[]>(() => loadSavedSummaries());
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>(() => loadQuizAttempts());

  useEffect(() => {
    saveChatHistory(chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    saveSavedSummaries(savedSummaries);
  }, [savedSummaries]);

  useEffect(() => {
    saveQuizAttempts(quizAttempts);
  }, [quizAttempts]);

  const handleSelectView = (view: ViewId) => {
    setActiveView(view);
    window.scrollTo({top: 0, behavior: 'auto'});
  };

  const handleSaveSummary = (entry: SavedSummary) => {
    setSavedSummaries((prev) => [entry, ...prev].slice(0, 12));
  };

  const handleDeleteSummary = (id: string) => {
    setSavedSummaries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRecordAttempt = (attempt: QuizAttempt) => {
    setQuizAttempts((prev) => [attempt, ...prev].slice(0, 20));
  };

  const questionsAsked = chatMessages.filter((m) => m.role === 'user').length;

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-900">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectView}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        questionsAsked={questionsAsked}
        summariesCreated={savedSummaries.length}
        quizzesCompleted={quizAttempts.length}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Clean Mobile / Compact Top Header */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <span className="inline-flex items-center gap-2 font-display text-base font-bold text-slate-900 whitespace-nowrap">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 text-white">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
            </span>
            AI Study Buddy
          </span>

          <span className="w-10 text-right text-[11px] font-medium text-slate-400">
            {activeView === 'home' ? '' : ''}
          </span>
        </header>

        {/* Desktop Contextual Breadcrumb Bar */}
        <div className="hidden lg:flex h-16 items-center justify-between border-b border-slate-200/70 bg-white/80 px-8 backdrop-blur-sm">
          <p className="text-sm font-medium text-slate-500">
            <span>AI Study Buddy</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              /
            </span>
            <span className="font-semibold text-slate-900">
              {VIEW_TITLES[activeView]}
            </span>
          </p>
          <p className="text-xs font-medium text-slate-500 whitespace-nowrap">
            SDG 4 · Quality Education
          </p>
        </div>

        {/* Active View Content */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeView === 'home' ? (
            <HomeDashboard
              onNavigate={handleSelectView}
              questionsAsked={questionsAsked}
              savedSummaries={savedSummaries}
              quizAttempts={quizAttempts}
            />
          ) : null}

          {activeView === 'tutor' ? (
            <ChatTutor
              messages={chatMessages}
              onMessagesChange={setChatMessages}
            />
          ) : null}

          {activeView === 'summarizer' ? (
            <NotesSummarizer
              savedSummaries={savedSummaries}
              onSaveSummary={handleSaveSummary}
              onDeleteSummary={handleDeleteSummary}
            />
          ) : null}

          {activeView === 'quiz' ? (
            <QuizGenerator
              quizAttempts={quizAttempts}
              onRecordAttempt={handleRecordAttempt}
            />
          ) : null}

          {activeView === 'sdg' ? (
            <AboutSdg onNavigate={handleSelectView} />
          ) : null}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-slate-200/70 bg-white/60 px-6 py-4 text-xs text-slate-500 lg:px-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span>AI Study Buddy · Built for UN SDG 4: Quality Education</span>
            <button
              type="button"
              onClick={() => handleSelectView('sdg')}
              className="font-medium text-slate-600 hover:text-blue-700 whitespace-nowrap"
            >
              About this project
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
