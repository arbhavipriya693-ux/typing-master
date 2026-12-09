import React from 'react';
import { LESSONS_DATA } from '../data/lessonsData';
import { KeyboardWithHands } from './KeyboardWithHands';
import { useProgress } from '../context/ProgressContext';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  CheckCircle2, 
  Play, 
  ArrowRight, 
  Hand, 
  ShieldAlert,
  Sparkles,
  Info,
  Lock
} from 'lucide-react';

interface LearnTypingViewProps {
  onStartLesson: (lessonId: string) => void;
}

export const LearnTypingView: React.FC<LearnTypingViewProps> = ({ onStartLesson }) => {
  const { isLessonCompleted, lessonsCompleted, totalLessons } = useProgress();
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-in fade-in duration-200">
      {/* Header Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-xs">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Curriculum Overview</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Learn Typing
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal">
            “Touch typing means typing without looking at the keyboard. Each finger has specific keys to press.”
          </p>

          <p className="text-sm text-slate-500 leading-relaxed">
            By anchoring your fingers in the home position (A S D F for the left hand and J K L ; for the right hand), your fingers develop muscle memory. You learn to reach out to nearby keys and swiftly return to home rest.
          </p>

          <div className="pt-2">
            <button
              onClick={() => onStartLesson('lesson-1')}
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center space-x-2"
              id="start-lesson-1-hero-btn"
            >
              <span>Start Lesson 1: Home Row Basics</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Hand & Keyboard Rest Position Guide */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
              <Hand className="w-5 h-5 text-emerald-600" />
              <span>Natural Hand Placement Over QWERTY</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Rest your hands gently as shown below. Your fingers hover over the home row while thumbs stay near the spacebar.
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Fingers rest on A S D F and J K L ;</span>
          </div>
        </div>

        {/* Keyboard with hands visualization */}
        <KeyboardWithHands showControls={true} />

        {/* Finger Placement Legend Table */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Left Hand Card */}
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200">
            <div className="flex items-center space-x-2 mb-3 pb-2 border-b border-slate-200/80">
              <span className="w-3 h-3 rounded-full bg-emerald-600" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Left Hand Assignment
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Left Pinky:</span>
                <span className="font-mono text-slate-600">Q • A (Home) • Z • 1</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Left Ring:</span>
                <span className="font-mono text-slate-600">W • S (Home) • X • 2</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Left Middle:</span>
                <span className="font-mono text-slate-600">E • D (Home) • C • 3</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Left Index:</span>
                <span className="font-mono text-slate-600">R, T • F, G (Home) • V, B • 4, 5</span>
              </li>
              <li className="flex justify-between py-1">
                <span className="font-semibold text-slate-800">Left Thumb:</span>
                <span className="font-mono text-slate-600">Space bar (Left side)</span>
              </li>
            </ul>
          </div>

          {/* Right Hand Card */}
          <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200">
            <div className="flex items-center space-x-2 mb-3 pb-2 border-b border-slate-200/80">
              <span className="w-3 h-3 rounded-full bg-teal-600" />
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                Right Hand Assignment
              </h3>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-600">
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Right Index:</span>
                <span className="font-mono text-slate-600">Y, U • H, J (Home) • N, M • 6, 7</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Right Middle:</span>
                <span className="font-mono text-slate-600">I • K (Home) • , (comma) • 8</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Right Ring:</span>
                <span className="font-mono text-slate-600">O • L (Home) • . (period) • 9</span>
              </li>
              <li className="flex justify-between py-1 border-b border-slate-100">
                <span className="font-semibold text-slate-800">Right Pinky:</span>
                <span className="font-mono text-slate-600">P • ; (Home) • / • 0</span>
              </li>
              <li className="flex justify-between py-1">
                <span className="font-semibold text-slate-800">Right Thumb:</span>
                <span className="font-mono text-slate-600">Space bar (Right side)</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Structured Lessons List (Section 11) */}
      <div className="space-y-4">
        {!user && lessonsCompleted > 0 && (
          <div
            id="curriculum-auth-reminder"
            className="p-4 bg-amber-50/90 border border-amber-300/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs animate-in fade-in duration-150"
          >
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 text-amber-800 mt-0.5">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-amber-950">
                  Lesson 1 Finished — Account Required to Continue
                </h4>
                <p className="text-xs text-amber-900 leading-relaxed font-normal">
                  You completed the starter lesson! Please log in or create an account to unlock all subsequent lessons (Lessons 2–10) and save your progress.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onStartLesson('lesson-2')}
              className="shrink-0 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start sm:self-center flex items-center space-x-1.5"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Log In to Unlock</span>
            </button>
          </div>
        )}

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            Complete Curriculum (10 Step-by-Step Lessons)
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            {lessonsCompleted} / {totalLessons} Completed
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="lessons-list">
          {LESSONS_DATA.map((lesson) => {
            const isCompleted = isLessonCompleted(lesson.id);
            const isLocked = !user && lesson.id !== 'lesson-1';

            return (
              <div
                key={lesson.id}
                className={`bg-white rounded-2xl p-5 border transition-all flex flex-col justify-between ${
                  isCompleted
                    ? 'border-emerald-300 bg-emerald-50/30'
                    : isLocked
                    ? 'border-slate-200/70 bg-slate-50/40'
                    : 'border-slate-200/90 hover:border-slate-300 shadow-xs'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-100 text-slate-700">
                      Lesson {lesson.lesson_order}
                    </span>

                    {isCompleted ? (
                      <span className="inline-flex items-center space-x-1 text-xs font-bold text-emerald-700 bg-emerald-100/90 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>✓ Completed</span>
                      </span>
                    ) : isLocked ? (
                      <span className="inline-flex items-center space-x-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                        <Lock className="w-3 h-3 text-amber-600" />
                        <span>Account Required</span>
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium">Not started</span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{lesson.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {lesson.description}
                  </p>
                </div>

                <div className="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center space-x-1.5 text-xs text-slate-400">
                    <span>Keys:</span>
                    <span className="font-mono font-bold text-slate-700 uppercase">
                      {lesson.keysTaught.join(', ')}
                    </span>
                  </div>

                  <button
                    onClick={() => onStartLesson(lesson.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                      isCompleted
                        ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        : isLocked
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/90'
                        : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                    }`}
                    id={`start-lesson-${lesson.lesson_order}-btn`}
                  >
                    {isLocked ? (
                      <>
                        <Lock className="w-3 h-3 text-amber-600" />
                        <span>Login to Unlock</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isCompleted ? '✓ Completed (Practice Again)' : 'Start Lesson'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
