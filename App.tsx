import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProgressProvider } from './context/ProgressContext';
import { ActiveView, TypingTestResult } from './types';
import { LESSONS_DATA } from './data/lessonsData';
import { Navbar } from './components/Navbar';
import { DashboardView } from './components/DashboardView';
import { LearnTypingView } from './components/LearnTypingView';
import { LessonPracticeView } from './components/LessonPracticeView';
import { TypingTestView } from './components/TypingTestView';
import { ResultsView } from './components/ResultsView';
import { ProgressView } from './components/ProgressView';
import { AuthModal } from './components/AuthModal';
import { Keyboard, Heart } from 'lucide-react';

function TypingMasterApp() {
  const [currentView, setCurrentView] = useState<ActiveView>('dashboard');
  const [activeLessonId, setActiveLessonId] = useState<string>('lesson-1');
  const [latestTestResult, setLatestTestResult] = useState<TypingTestResult | null>(null);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [authReminderMessage, setAuthReminderMessage] = useState<string | null>(null);

  const { user, reloadUserData, isSupabaseConfigured } = useAuth();

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login', reminder?: string | null) => {
    setAuthModalMode(mode);
    setAuthReminderMessage(reminder || null);
    setAuthModalOpen(true);
  };

  const handleStartLesson = (lessonId: string) => {
    if (!user && lessonId !== 'lesson-1') {
      handleOpenAuth(
        'login',
        'Please log in or create an account to unlock this lesson and continue onwards.'
      );
      return;
    }
    setActiveLessonId(lessonId);
    setCurrentView('lesson-practice');
  };

  const handleNextLesson = () => {
    if (!user) {
      handleOpenAuth(
        'login',
        'You completed this lesson! Please log in or create an account to save your achievements and continue onwards to the next lesson.'
      );
      return;
    }
    const currentIndex = LESSONS_DATA.findIndex((l) => l.id === activeLessonId);
    if (currentIndex >= 0 && currentIndex + 1 < LESSONS_DATA.length) {
      setActiveLessonId(LESSONS_DATA[currentIndex + 1].id);
      setCurrentView('lesson-practice');
    } else {
      setCurrentView('learn');
    }
  };

  const handleTestComplete = (result: TypingTestResult) => {
    setLatestTestResult(result);
    setCurrentView('results');
  };

  const currentLessonObj =
    LESSONS_DATA.find((l) => l.id === activeLessonId) || LESSONS_DATA[0];

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        onOpenAuth={handleOpenAuth}
      />

      {/* Main Viewport */}
      <main className="flex-1 pb-12">
        {currentView === 'dashboard' && (
          <DashboardView
            onNavigate={(view) => setCurrentView(view)}
            onSelectLesson={handleStartLesson}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'learn' && (
          <LearnTypingView onStartLesson={handleStartLesson} />
        )}

        {currentView === 'lesson-practice' && (
          <LessonPracticeView
            key={currentLessonObj.id}
            lesson={currentLessonObj}
            onBack={() => setCurrentView('learn')}
            onNextLesson={handleNextLesson}
            onRequireAuth={(msg) => handleOpenAuth('login', msg)}
          />
        )}

        {currentView === 'test' && (
          <TypingTestView
            onTestComplete={handleTestComplete}
            onCancel={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'results' && latestTestResult && (
          <ResultsView
            result={latestTestResult}
            onTryAgain={() => setCurrentView('test')}
            onBackToDashboard={() => setCurrentView('dashboard')}
          />
        )}

        {currentView === 'progress' && (
          <ProgressView
            onStartLearning={() => setCurrentView('learn')}
            onTakeTest={() => setCurrentView('test')}
          />
        )}
      </main>

      {/* Educational Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-md bg-emerald-600 flex items-center justify-center text-white">
              <Keyboard className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-slate-800">Typing Master</span>
            <span>— Beginner-Friendly Touch Typing Curriculum</span>
          </div>

          <div className="flex items-center space-x-4 text-slate-400">
            <span>TOUCH TYPING • SPEED • ACCURACY</span>
            <span>•</span>
            <span>WATCH → UNDERSTAND → TRY → CORRECT → PRACTICE</span>
          </div>
        </div>
      </footer>

      {/* Auth Modal (Sign Up & Login) */}
      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        reminderMessage={authReminderMessage}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthReminderMessage(null);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ProgressProvider>
        <TypingMasterApp />
      </ProgressProvider>
    </AuthProvider>
  );
}
