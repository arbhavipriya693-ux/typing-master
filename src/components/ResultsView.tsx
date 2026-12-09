import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { TypingTestResult } from '../types';
import { 
  Trophy, 
  RotateCcw, 
  LayoutDashboard, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Zap, 
  Target, 
  Sparkles,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ResultsViewProps {
  result: TypingTestResult;
  onTryAgain: () => void;
  onBackToDashboard: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  onTryAgain,
  onBackToDashboard,
}) => {
  const { isSupabaseConfigured, isDemoMode } = useAuth();

  useEffect(() => {
    // Fire celebratory confetti on test finish
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#10b981', '#14b8a6', '#059669', '#34d399'],
    });
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-in fade-in duration-200">
      {/* Title banner */}
      <div className="text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center shadow-xs">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Your Results
        </h1>
        <p className="text-sm text-slate-500">
          Typing test completed for <strong className="text-slate-700 font-semibold">{result.passage}</strong>
        </p>

        <div className="inline-flex items-center space-x-1.5 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
          <Database className="w-3.5 h-3.5 text-emerald-600" />
          <span>
            {isSupabaseConfigured
              ? 'Result securely saved in Supabase database'
              : isDemoMode
              ? 'Saved in current demo session'
              : 'Saved locally'}
          </span>
        </div>
      </div>

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* WPM Big Card */}
        <div className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white rounded-3xl p-7 shadow-md flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-emerald-200">
              Typing Speed
            </span>
            <Zap className="w-6 h-6 text-emerald-200" />
          </div>

          <div className="py-4">
            <div className="text-6xl font-black tracking-tight">{result.wpm}</div>
            <div className="text-sm text-emerald-100 font-medium mt-1">
              Words Per Minute (characters / 5 / minutes)
            </div>
          </div>

          <div className="text-xs text-emerald-200 border-t border-white/20 pt-3">
            {result.wpm >= 60
              ? 'Outstanding speed! Professional typist level.'
              : result.wpm >= 40
              ? 'Great speed! Well above average.'
              : 'Good start! Practice daily to climb above 40 WPM.'}
          </div>
        </div>

        {/* Accuracy Big Card */}
        <div className="bg-white rounded-3xl p-7 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase font-bold tracking-wider text-slate-500">
              Accuracy Rating
            </span>
            <Target className="w-6 h-6 text-blue-600" />
          </div>

          <div className="py-4">
            <div className="text-6xl font-black text-slate-900 tracking-tight">
              {result.accuracy}%
            </div>
            <div className="text-sm text-slate-500 font-medium mt-1">
              Correct characters / Total typed
            </div>
          </div>

          <div className="text-xs text-slate-500 border-t border-slate-100 pt-3">
            {result.accuracy >= 98
              ? 'Near perfect accuracy! Exceptional precision.'
              : result.accuracy >= 90
              ? 'High accuracy! Accuracy builds long-term speed.'
              : 'Remember: Slow down slightly to hit 95%+ accuracy.'}
          </div>
        </div>
      </div>

      {/* Detailed Breakdown Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
        <h3 className="text-base font-bold text-slate-900">Performance Breakdown</h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <div className="flex items-center space-x-1.5 text-xs text-emerald-700 font-semibold mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Correct</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {result.correct_characters}
            </div>
            <div className="text-[11px] text-slate-400">Characters</div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <div className="flex items-center space-x-1.5 text-xs text-rose-700 font-semibold mb-1">
              <XCircle className="w-4 h-4 text-rose-500" />
              <span>Incorrect</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {result.incorrect_characters}
            </div>
            <div className="text-[11px] text-slate-400">Characters</div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <div className="flex items-center space-x-1.5 text-xs text-slate-700 font-semibold mb-1">
              <Sparkles className="w-4 h-4 text-slate-500" />
              <span>Total Typed</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {result.total_characters}
            </div>
            <div className="text-[11px] text-slate-400">Characters</div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80">
            <div className="flex items-center space-x-1.5 text-xs text-teal-700 font-semibold mb-1">
              <Clock className="w-4 h-4 text-teal-600" />
              <span>Test Duration</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">
              {result.duration}s
            </div>
            <div className="text-[11px] text-slate-400">Time taken</div>
          </div>
        </div>
      </div>

      {/* Action Buttons (Prompt Section 22: Try Again, Back to Dashboard) */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
        <button
          onClick={onTryAgain}
          className="w-full sm:w-auto px-7 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2"
          id="try-again-btn"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Try Again</span>
        </button>

        <button
          onClick={onBackToDashboard}
          className="w-full sm:w-auto px-7 py-3.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2"
          id="results-back-dashboard-btn"
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>
      </div>
    </div>
  );
};
