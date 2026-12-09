import React from 'react';
import { ActiveView } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { 
  BookOpen, 
  Timer, 
  CheckCircle, 
  Zap, 
  Target, 
  Trophy, 
  ArrowRight,
  Hand,
  Sparkles,
  GraduationCap,
  Lock
} from 'lucide-react';

interface DashboardViewProps {
  onNavigate: (view: ActiveView) => void;
  onSelectLesson: (lessonId: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onNavigate,
  onSelectLesson,
  onOpenAuth,
}) => {
  const { profile, user } = useAuth();
  const {
    lessonsCompleted,
    totalLessons,
    courseProgress,
    bestWpm,
    bestAccuracy,
    testsCompleted,
    nextLesson,
  } = useProgress();

  const welcomeName = profile?.name?.trim();
  const welcomeGreeting = welcomeName ? `Welcome back, ${welcomeName}!` : 'Welcome back!';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-800 rounded-3xl p-6 sm:p-10 text-white shadow-lg relative overflow-hidden">
        {/* Subtle decorative background circles */}
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute right-1/3 -top-10 w-48 h-48 bg-emerald-400/20 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-emerald-500/30 border border-emerald-400/30 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-xs">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-200" />
            <span>Educational Touch Typing Curriculum</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            Typing Master
          </h1>

          <p className="text-base sm:text-xl text-emerald-50 font-normal leading-relaxed">
            Learn to type correctly. Build accuracy. Improve your speed.
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            {nextLesson ? (
              <button
                onClick={() => {
                  onSelectLesson(nextLesson.id);
                  onNavigate('lesson-practice');
                }}
                className="px-5 py-3 bg-white text-emerald-800 font-bold rounded-xl text-sm shadow-md hover:bg-emerald-50 transition-all flex items-center space-x-2 group"
                id="dashboard-resume-lesson-btn"
              >
                <span>Continue: Lesson {nextLesson.lesson_order} — {nextLesson.title}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                onClick={() => onNavigate('learn')}
                className="px-5 py-3 bg-white text-emerald-800 font-bold rounded-xl text-sm shadow-md hover:bg-emerald-50 transition-all flex items-center space-x-2"
                id="dashboard-review-curriculum-btn"
              >
                <span>🎉 Course Completed! Review Lessons</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => onNavigate('test')}
              className="px-5 py-3 bg-emerald-800/60 hover:bg-emerald-800/80 border border-emerald-400/30 text-white font-semibold rounded-xl text-sm transition-all flex items-center space-x-2"
              id="dashboard-test-banner-btn"
            >
              <Timer className="w-4 h-4" />
              <span>Take a Quick Test</span>
            </button>
          </div>
        </div>
      </div>

      {/* DASHBOARD USER PROGRESS SECTION */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6" id="dashboard-user-progress">
        {/* Welcome Message and Next Lesson Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-100 pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>User Progress</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight" id="dashboard-welcome-heading">
              {welcomeGreeting}
            </h2>
            <p className="text-sm text-slate-500">
              Track your touch-typing lessons, live speed, accuracy milestones, and next lesson.
            </p>
          </div>

          {/* NEXT LESSON / COURSE COMPLETED BOX */}
          <div className="w-full lg:w-auto min-w-[280px]">
            {nextLesson ? (
              <div className="bg-slate-50/90 border border-emerald-200/90 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3" id="next-lesson-section">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                      Next Lesson
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      Current Progress: {lessonsCompleted} / {totalLessons} completed
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-slate-900 mt-1">
                    Lesson {nextLesson.lesson_order} — {nextLesson.title}
                  </h4>
                </div>

                <button
                  onClick={() => {
                    onSelectLesson(nextLesson.id);
                  }}
                  className={`w-full py-2.5 px-4 font-bold rounded-xl text-xs shadow-xs transition-all flex items-center justify-center space-x-2 group ${
                    !user && nextLesson.id !== 'lesson-1'
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                  id="dashboard-continue-learning-btn"
                >
                  {!user && nextLesson.id !== 'lesson-1' ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Log In to Continue Learning</span>
                    </>
                  ) : (
                    <>
                      <span>Continue Learning</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-5 text-center space-y-2 shadow-xs" id="course-completed-section">
                <span className="text-lg font-black text-emerald-900 flex items-center justify-center gap-1.5">
                  <span>🎉 Course Completed!</span>
                </span>
                <p className="text-xs text-emerald-700 leading-relaxed font-medium">
                  Congratulations! You completed all {totalLessons} touch-typing lessons!
                </p>
                <div className="pt-1 flex items-center justify-center gap-2">
                  <button
                    onClick={() => onNavigate('learn')}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Review Curriculum
                  </button>
                  <button
                    onClick={() => onNavigate('test')}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition-colors"
                  >
                    Speed Test
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* PROGRESS STATISTICS GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Progress Statistics
            </h3>
            <span className="text-xs text-slate-400">Updates live as you type</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4" id="stats-grid">
            {/* 1. Lessons Completed */}
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-emerald-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Lessons Completed
                </span>
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-1.5 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900" id="stat-lessons-completed">
                  {lessonsCompleted}
                </span>
                <span className="text-xs font-semibold text-slate-400">/ {totalLessons}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {lessonsCompleted === totalLessons ? 'All lessons done!' : `${totalLessons - lessonsCompleted} remaining`}
              </p>
            </div>

            {/* 2. Course Progress */}
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-emerald-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Course Progress
                </span>
                <div className="w-8 h-8 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-1 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900" id="stat-course-progress">
                  {courseProgress}%
                </span>
              </div>
              {/* Clean Progress Bar */}
              <div className="mt-2.5 w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${courseProgress}%` }}
                />
              </div>
            </div>

            {/* 3. Best WPM */}
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-emerald-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Best WPM
                </span>
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-1 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900" id="stat-best-wpm">
                  {bestWpm}
                </span>
                <span className="text-xs font-semibold text-slate-400">WPM</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {bestWpm > 0 ? 'Highest session speed' : 'Take a test to set'}
              </p>
            </div>

            {/* 4. Best Accuracy */}
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-emerald-200 transition-colors">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Best Accuracy
                </span>
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Target className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-1 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900" id="stat-best-accuracy">
                  {bestAccuracy > 0 ? `${bestAccuracy}%` : '0%'}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {bestAccuracy > 0 ? 'Peak precision achieved' : 'Focus on accuracy first'}
              </p>
            </div>

            {/* 5. Tests Completed */}
            <div className="bg-slate-50/90 border border-slate-200/90 rounded-2xl p-4 sm:p-5 hover:border-emerald-200 transition-colors col-span-2 sm:col-span-1">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Tests Completed
                </span>
                <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Trophy className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline space-x-1.5 mt-1">
                <span className="text-2xl sm:text-3xl font-black text-slate-900" id="stat-tests-completed">
                  {testsCompleted}
                </span>
                <span className="text-xs font-semibold text-slate-400">tests</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-2">
                {testsCompleted > 0 ? 'Logged tests' : 'Ready for test 1'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Card 1: Learn Typing */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <BookOpen className="w-6 h-6" />
            </div>

            <h3 className="text-2xl font-bold text-slate-900">Learn Typing</h3>

            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Learn correct finger placement and build your typing skills step by step.
            </p>

            <div className="space-y-2 pt-1 text-xs text-slate-500">
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Watch finger movement demonstration without glowing distractions</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Master Home Row, Top Row, Bottom Row & Full Sentences</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Zero timers during practice — finish at your comfortable pace</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={() => onNavigate('learn')}
              className="w-full sm:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2"
              id="start-learning-btn"
            >
              <span>Start Learning</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Card 2: Typing Test */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-700 flex items-center justify-center">
              <Timer className="w-6 h-6" />
            </div>

            <h3 className="text-2xl font-bold text-slate-900">Typing Test</h3>

            <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
              Test your typing speed and accuracy.
            </p>

            <div className="space-y-2 pt-1 text-xs text-slate-500">
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                <span>Choose 30-second or 60-second test duration</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                <span>Timer starts ONLY when you press your first keystroke</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500" />
                <span>Smart stop: finishes instantly when passage is completed</span>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <button
              onClick={() => onNavigate('test')}
              className="w-full sm:w-auto px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2"
              id="take-a-test-btn"
            >
              <span>Take a Test</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* The Touch-Typing Method Callout */}
      <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8">
        <div className="flex items-start space-x-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <Hand className="w-5 h-5" />
          </div>
          <div className="space-y-2">
            <h4 className="text-base font-bold text-slate-900">
              The Typing Master Learning Methodology
            </h4>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">Watch</span>
              <span className="text-emerald-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">Understand</span>
              <span className="text-emerald-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">Try</span>
              <span className="text-emerald-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">Correct</span>
              <span className="text-emerald-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200">Practice</span>
              <span className="text-emerald-500 font-bold">→</span>
              <span className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-emerald-700">Improve</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed pt-1">
              Never look at your keyboard while typing. Your hands naturally rest over the home row (A S D F and J K L ;). With steady repetition, your fingers will automatically reach for the keys without conscious effort.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

