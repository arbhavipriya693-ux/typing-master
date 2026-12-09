import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { LESSONS_DATA } from '../data/lessonsData';
import { 
  BarChart3, 
  CheckCircle2, 
  Clock, 
  Zap, 
  Target, 
  Trophy, 
  TrendingUp, 
  Calendar,
  ArrowRight,
  Database
} from 'lucide-react';

interface ProgressViewProps {
  onStartLearning: () => void;
  onTakeTest: () => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  onStartLearning,
  onTakeTest,
}) => {
  const { testHistory } = useAuth();
  const {
    lessonsCompleted,
    totalLessons,
    courseProgress,
    bestWpm,
    bestAccuracy,
    testsCompleted,
    isLessonCompleted,
  } = useProgress();

  const lessonsRemaining = Math.max(0, totalLessons - lessonsCompleted);
  const completionPercentage = courseProgress;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Learning Analytics</span>
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            My Progress
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your completed typing lessons, speed milestones, and recorded test logs.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={onStartLearning}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-xs shadow-xs transition-colors"
          >
            Continue Lessons
          </button>
          <button
            onClick={onTakeTest}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-xl text-xs shadow-xs transition-colors"
          >
            New Test
          </button>
        </div>
      </div>

      {/* Summary KPI Cards Grid (Prompt Section 23) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Lessons Completed */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Completed
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {lessonsCompleted}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {completionPercentage}% of curriculum
          </div>
        </div>

        {/* Card 2: Lessons Remaining */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Remaining
            </span>
            <Clock className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {lessonsRemaining}
          </div>
          <div className="text-xs text-slate-400 mt-1">Lessons left to master</div>
        </div>

        {/* Card 3: Best WPM */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Best WPM
            </span>
            <Zap className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {bestWpm}
          </div>
          <div className="text-xs text-slate-400 mt-1">All-time high speed</div>
        </div>

        {/* Card 4: Best Accuracy */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Best Accuracy
            </span>
            <Target className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {bestAccuracy}%
          </div>
          <div className="text-xs text-slate-400 mt-1">Peak precision recorded</div>
        </div>

        {/* Card 5: Tests Completed */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tests Taken
            </span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900">
            {testsCompleted}
          </div>
          <div className="text-xs text-slate-400 mt-1">Logged tests</div>
        </div>
      </div>

      {/* Curriculum Mastery Progress Visualization */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Curriculum Roadmap ({lessonsCompleted}/{totalLessons})
            </h2>
            <p className="text-xs text-slate-500">
              Each lesson trains a specific touch-typing muscle group.
            </p>
          </div>
          <span className="text-xs font-semibold px-3 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200 self-start sm:self-auto">
            {completionPercentage}% Completed
          </span>
        </div>

        {/* Progress step dots */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-1">
          {LESSONS_DATA.map((lesson) => {
            const isCompleted = isLessonCompleted(lesson.id);
            return (
              <div
                key={lesson.id}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isCompleted
                    ? 'bg-emerald-50/50 border-emerald-300 text-emerald-950'
                    : 'bg-slate-50/60 border-slate-200/80 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    L{lesson.lesson_order}
                  </span>
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-slate-300" />
                  )}
                </div>
                <div className="text-xs font-bold truncate">{lesson.title}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5 font-mono">
                  {lesson.keysTaught.join(' ')}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Typing Tests History (from Supabase) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-bold text-slate-900">Recent Typing Tests</h2>
            <span className="text-xs text-slate-400">
              ({testHistory.length} total stored in Supabase)
            </span>
          </div>

          <div className="flex items-center space-x-1.5 text-xs text-slate-500">
            <Database className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Row Level Security Protected</span>
          </div>
        </div>

        {testHistory.length === 0 ? (
          <div className="text-center py-12 px-4 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
            <Trophy className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No typing tests recorded yet</p>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1 mb-4">
              Take your first 30-second or 60-second test to see your speed and accuracy logged in Supabase.
            </p>
            <button
              onClick={onTakeTest}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-colors inline-flex items-center space-x-1.5"
            >
              <span>Take Your First Test</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="pb-3 pl-2">Passage</th>
                  <th className="pb-3">WPM</th>
                  <th className="pb-3">Accuracy</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Characters (✓/✗)</th>
                  <th className="pb-3 pr-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {testHistory.map((test, index) => (
                  <tr key={test.id || index} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 pl-2 font-semibold text-slate-900 max-w-[180px] truncate">
                      {test.passage || 'Typing Passage'}
                    </td>
                    <td className="py-3.5 font-bold text-emerald-700 font-mono">
                      {test.wpm} WPM
                    </td>
                    <td className="py-3.5 font-bold text-blue-700 font-mono">
                      {test.accuracy}%
                    </td>
                    <td className="py-3.5 text-slate-500 font-mono">
                      {test.duration}s
                    </td>
                    <td className="py-3.5 font-mono text-slate-600">
                      <span className="text-emerald-600">{test.correct_characters}</span>
                      <span className="text-slate-300"> / </span>
                      <span className="text-rose-500">{test.incorrect_characters}</span>
                    </td>
                    <td className="py-3.5 pr-2 text-right text-slate-400">
                      {test.created_at
                        ? new Date(test.created_at).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : 'Just now'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
