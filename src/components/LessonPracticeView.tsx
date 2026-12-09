import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Lesson, LessonStep } from '../types';
import { getKeyFingerInfo } from '../data/fingerMapping';
import { KeyboardWithHands } from './KeyboardWithHands';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { 
  ArrowLeft, 
  RotateCcw, 
  Play, 
  CheckCircle2, 
  ArrowRight, 
  HelpCircle, 
  AlertCircle,
  Sparkles,
  Award,
  Clock,
  Zap,
  Target,
  Lock
} from 'lucide-react';

export function isKeyPracticeSequence(step: LessonStep): boolean {
  if (step.isKeyDrill !== undefined) return step.isKeyDrill;
  if (!step.targetSequence) return false;
  const tokens = step.targetSequence.trim().split(/\s+/);
  return tokens.length > 1 && tokens.every((token) => token.length <= 2);
}

interface LessonPracticeViewProps {
  lesson: Lesson;
  onBack: () => void;
  onNextLesson?: () => void;
  onRequireAuth?: (message: string) => void;
}

export const LessonPracticeView: React.FC<LessonPracticeViewProps> = ({
  lesson,
  onBack,
  onNextLesson,
  onRequireAuth,
}) => {
  const { recordLessonCompletion, user } = useAuth();
  const { completeLesson } = useProgress();

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [subStepState, setSubStepState] = useState<'demonstrating' | 'try-yourself'>('demonstrating');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activePhysicalKey, setActivePhysicalKey] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'good' | 'error' | 'info'; text: string }>({
    type: 'info',
    text: '',
  });
  const [isPressAnimating, setIsPressAnimating] = useState(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);
  const [isLessonFinished, setIsLessonFinished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Live Performance Tracking State
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [correctChars, setCorrectChars] = useState(0);
  const [incorrectChars, setIncorrectChars] = useState(0);

  const startTimeRef = useRef<number | null>(null);
  const timerActiveRef = useRef(false);
  const elapsedSecondsRef = useRef(0);
  const correctCharsRef = useRef(0);
  const incorrectCharsRef = useRef(0);

  const currentIndexRef = useRef(0);
  currentIndexRef.current = currentIndex;

  const currentStepIndexRef = useRef(0);
  currentStepIndexRef.current = currentStepIndex;

  const isStepAdvancingRef = useRef(false);

  const totalSteps = lesson?.steps?.length || 0;
  const safeStepIndex = Math.min(
    Math.max(0, currentStepIndex),
    Math.max(0, totalSteps - 1)
  );
  const currentStep: LessonStep | undefined = lesson?.steps?.[safeStepIndex];

  // Stopwatch timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerActive) {
      interval = setInterval(() => {
        if (startTimeRef.current !== null) {
          const now = Date.now();
          const secs = Math.floor((now - startTimeRef.current) / 1000);
          setElapsedSeconds(secs);
          elapsedSecondsRef.current = secs;
        }
      }, 500);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerActive]);

  // Reset practice performance statistics
  const resetPracticeStats = useCallback(() => {
    startTimeRef.current = null;
    timerActiveRef.current = false;
    setTimerActive(false);
    setElapsedSeconds(0);
    elapsedSecondsRef.current = 0;
    setCorrectChars(0);
    correctCharsRef.current = 0;
    setIncorrectChars(0);
    incorrectCharsRef.current = 0;
  }, []);

  // Reset performance stats on lesson change
  useEffect(() => {
    resetPracticeStats();
  }, [lesson?.id, resetPracticeStats]);

  // Helper to format time (mm:ss)
  const formatTime = (totalSecs: number): string => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Performance calculations
  const totalTyped = correctChars + incorrectChars;
  const accuracy = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;
  const currentWpm = elapsedSeconds >= 1 && totalTyped > 0
    ? Math.round((totalTyped / 5) / (elapsedSeconds / 60))
    : 0;

  // Helper to determine whether spaces are purely visual separators
  const isKeyDrill = currentStep ? isKeyPracticeSequence(currentStep) : false;

  // Build the practice sequence array:
  // For beginner key practice sequences: spaces are NOT target characters (e.g. "f j f j" -> ["f", "j", "f", "j"])
  // For single-key: [currentStep.key]
  // For word/phrase sequences: characters including spaces
  const practiceSequence = useMemo((): string[] => {
    if (!currentStep) return [];
    if (currentStep.type === 'single-key') {
      return [currentStep.key || ''];
    }
    if (currentStep.type === 'sequence') {
      if (isKeyDrill) {
        return (currentStep.targetSequence || '').replace(/\s+/g, '').split('');
      }
      return (currentStep.targetSequence || '').split('');
    }
    return [];
  }, [currentStep, isKeyDrill]);

  const practiceSequenceRef = useRef<string[]>([]);
  practiceSequenceRef.current = practiceSequence;

  // Determine current expected key target
  const expectedChar = practiceSequence[currentIndex] || '';
  const fingerInfo = expectedChar ? getKeyFingerInfo(expectedChar) : undefined;

  // Run the demonstration animation for single-key steps
  const playDemonstration = useCallback(() => {
    if (!currentStep || currentStep.type !== 'single-key') return;
    const demoKey = currentStep.key || '';
    const demoFinger = demoKey ? getKeyFingerInfo(demoKey) : undefined;

    setSubStepState('demonstrating');
    setIsDemoPlaying(true);
    setFeedbackMsg({
      type: 'info',
      text: `Watch: ${demoFinger?.instruction || 'Observe the finger movement'}`,
    });

    // Step 1: Hand rests
    // Step 2 & 3: Finger reaches and dips down (simulated key press)
    const timer1 = setTimeout(() => {
      setIsPressAnimating(true);
    }, 900);

    // Step 4: Return finger to resting position
    const timer2 = setTimeout(() => {
      setIsPressAnimating(false);
      setIsDemoPlaying(false);
      setSubStepState('try-yourself');
      setFeedbackMsg({
        type: 'info',
        text: 'Now try it yourself.',
      });
    }, 1900);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [currentStep]);

  // Reset index and configure step on currentStepIndex change
  useEffect(() => {
    setCurrentIndex(0);
    currentIndexRef.current = 0;
    isStepAdvancingRef.current = false;
    setActivePhysicalKey(null);

    if (currentStep?.type === 'single-key') {
      playDemonstration();
    } else if (currentStep?.type === 'sequence') {
      setSubStepState('try-yourself');
      setFeedbackMsg({
        type: 'info',
        text: currentStep.instructionText || 'Type the sequence on your physical keyboard.',
      });
    } else if (currentStep?.type === 'intro') {
      setSubStepState('try-yourself');
      setFeedbackMsg({
        type: 'info',
        text: currentStep.promptText || '',
      });
    }
  }, [currentStepIndex, lesson?.id, currentStep, playDemonstration]);

  // Complete the entire lesson
  const handleLessonFinished = useCallback(async () => {
    if (!lesson?.id) return;

    // Stop the timer and preserve final elapsed time
    if (timerActiveRef.current) {
      setTimerActive(false);
      timerActiveRef.current = false;
      if (startTimeRef.current) {
        const finalSecs = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
        setElapsedSeconds(finalSecs);
        elapsedSecondsRef.current = finalSecs;
      }
    }

    setIsLessonFinished(true);
    setIsSaving(true);
    completeLesson(lesson.id);
    try {
      await recordLessonCompletion(lesson.id);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#059669', '#34d399', '#0d9488'],
      });
    } catch (err) {
      console.error('Failed to complete lesson:', err);
    } finally {
      setIsSaving(false);
    }

    // If user is not logged in / has not created an account, trigger the login page with reminder
    if (!user) {
      setTimeout(() => {
        onRequireAuth?.(
          'You completed this lesson! Please log in or create an account to save your progress and continue onwards. You will not be able to proceed to subsequent lessons without an account.'
        );
      }, 700);
    }
  }, [lesson?.id, recordLessonCompletion, completeLesson, user, onRequireAuth]);

  // Move to next step or complete lesson with index clamping
  const advanceStep = useCallback(() => {
    const stepCount = lesson?.steps?.length || 0;
    const currentIdx = currentStepIndexRef.current;
    if (currentIdx + 1 < stepCount) {
      const nextIdx = currentIdx + 1;
      currentStepIndexRef.current = nextIdx;
      setCurrentStepIndex(nextIdx);
    } else {
      handleLessonFinished();
    }
  }, [lesson?.steps?.length, handleLessonFinished]);

  // Handle keyboard keydown
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (isLessonFinished || isStepAdvancingRef.current || !currentStep) return;

      // Ignore modifier keys
      if (['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab'].includes(e.key)) {
        return;
      }

      // Prevent space from scrolling down the page
      if (e.key === ' ') {
        e.preventDefault();
      }

      // For Intro step, pressing Space or Enter advances
      if (currentStep.type === 'intro') {
        if (e.key === ' ' || e.key === 'Enter') {
          isStepAdvancingRef.current = true;
          advanceStep();
        }
        return;
      }

      // Start the stopwatch when user begins actual practice by pressing a key
      if (!timerActiveRef.current) {
        const now = Date.now();
        startTimeRef.current = now;
        timerActiveRef.current = true;
        setTimerActive(true);
      }

      const pressedKey = e.key;
      setActivePhysicalKey(pressedKey);
      setTimeout(() => setActivePhysicalKey(null), 180);

      const seq = practiceSequenceRef.current;
      const idx = currentIndexRef.current;
      const targetChar = seq[idx];
      if (!targetChar) return;

      // Case-insensitive comparison: event.key.toLowerCase() matches targetChar.toLowerCase()
      const isMatch =
        pressedKey.toLowerCase() === targetChar.toLowerCase() ||
        (targetChar === ' ' && pressedKey === ' ');

      if (isMatch) {
        // CORRECT KEY
        setCorrectChars((prev) => {
          const next = prev + 1;
          correctCharsRef.current = next;
          return next;
        });

        setIsPressAnimating(true);
        setTimeout(() => setIsPressAnimating(false), 180);

        setFeedbackMsg({
          type: 'good',
          text: 'Good!',
        });

        // Check if this is the final character of the entire lesson
        const isFinalStep = currentStepIndex + 1 >= (lesson?.steps?.length || 0);
        const isFinalCharInStep =
          currentStep.type === 'single-key' ||
          (currentStep.type === 'sequence' && idx + 1 >= seq.length);

        if (isFinalStep && isFinalCharInStep) {
          if (timerActiveRef.current && startTimeRef.current) {
            const finalSecs = Math.max(1, Math.floor((Date.now() - startTimeRef.current) / 1000));
            setTimerActive(false);
            timerActiveRef.current = false;
            setElapsedSeconds(finalSecs);
            elapsedSecondsRef.current = finalSecs;
          }
        }

        if (currentStep.type === 'single-key') {
          isStepAdvancingRef.current = true;
          setTimeout(() => {
            advanceStep();
          }, 350);
        } else if (currentStep.type === 'sequence') {
          const nextIndex = idx + 1;
          currentIndexRef.current = nextIndex;
          setCurrentIndex(nextIndex);

          if (nextIndex >= seq.length) {
            // Sequence completed
            isStepAdvancingRef.current = true;
            setTimeout(() => {
              advanceStep();
            }, 350);
          }
        }
      } else {
        // WRONG KEY: keep same currentIndex
        setIncorrectChars((prev) => {
          const next = prev + 1;
          incorrectCharsRef.current = next;
          return next;
        });

        const currentFingerInfo = getKeyFingerInfo(targetChar);
        const correctFingerText =
          currentFingerInfo?.instruction || `Use your finger for ${targetChar.toUpperCase()}`;
        setFeedbackMsg({
          type: 'error',
          text: `Try again — ${correctFingerText}`,
        });
      }
    },
    [isLessonFinished, currentStep, advanceStep, currentStepIndex, lesson?.steps?.length]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  if (!currentStep) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center space-y-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 transition-colors shadow-xs"
          id="lesson-back-btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Curriculum</span>
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-150">
      {/* Top Header bar with back and step indicator */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 transition-colors shadow-xs"
          id="lesson-back-btn"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Exit to Curriculum</span>
        </button>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
            Lesson {lesson.lesson_order}: {lesson.title}
          </span>
          <span className="text-xs font-medium text-slate-500">
            Step {Math.min(currentStepIndex + 1, lesson.steps.length)} of {lesson.steps.length}
          </span>
        </div>

        {currentStep.type === 'single-key' && (
          <button
            onClick={playDemonstration}
            disabled={isDemoPlaying}
            className="flex items-center space-x-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 transition-colors disabled:opacity-50"
            id="replay-demo-btn"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Replay Demo</span>
          </button>
        )}
      </div>

      {/* Main Interactive Stage Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        {/* Live Performance Statistics Bar */}
        {currentStep.type !== 'intro' && (
          <div
            id="live-practice-stats"
            className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-slate-50/90 border border-slate-200/80 rounded-2xl"
          >
            <div className="flex items-center space-x-2" id="stat-time">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-xs font-medium text-slate-500">Time:</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-slate-800">
                {formatTime(elapsedSeconds)}
              </span>
            </div>

            <div className="flex items-center space-x-2" id="stat-wpm">
              <Zap className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="text-xs font-medium text-slate-500">WPM:</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-slate-800">
                {currentWpm}
              </span>
            </div>

            <div className="flex items-center space-x-2" id="stat-accuracy">
              <Target className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="text-xs font-medium text-slate-500">Accuracy:</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-slate-800">
                {accuracy}%
              </span>
            </div>

            <div className="flex items-center space-x-2" id="stat-correct">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-medium text-slate-500">Correct:</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-emerald-700">
                {correctChars}
              </span>
            </div>

            <div className="flex items-center space-x-2" id="stat-incorrect">
              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
              <span className="text-xs font-medium text-slate-500">Incorrect:</span>
              <span className="font-mono text-xs sm:text-sm font-bold text-rose-600">
                {incorrectChars}
              </span>
            </div>
          </div>
        )}

        {/* Step Prompt Area */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          {currentStep.type === 'intro' ? (
            <div className="space-y-4 py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">{currentStep.title}</h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {currentStep.promptText}
              </p>
              <p className="text-xs text-slate-400">{currentStep.instructionText}</p>
              <div className="pt-2">
                <button
                  onClick={advanceStep}
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-sm transition-colors inline-flex items-center space-x-2"
                >
                  <span>Begin Hands-On Practice</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : currentStep.type === 'single-key' ? (
            <div className="space-y-3">
              <div className="inline-flex items-center justify-center min-w-[72px] h-20 px-4 bg-slate-50 border-2 border-slate-300 rounded-2xl shadow-inner">
                <span className="text-4xl font-extrabold text-slate-800 font-mono uppercase">
                  {currentStep.key === ' ' ? 'SPACE' : currentStep.key}
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                {subStepState === 'demonstrating'
                  ? currentStep.instructionText
                  : 'Now try it yourself.'}
              </h2>

              <p className="text-xs sm:text-sm text-slate-500">
                {subStepState === 'demonstrating'
                  ? 'Watch how the finger smoothly reaches for the key and returns to home rest.'
                  : 'Press the key on your physical keyboard.'}
              </p>
            </div>
          ) : (
            /* Sequence step */
            <div className="space-y-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Practice Sequence
              </span>

              {isKeyDrill ? (
                /* Beginner key practice sequence:
                   Keep visual sequence separated for readability: F   J   F   J
                   Only the actual key targets exist (F | J | F | J) with generous gap.
                   NO target box for spaces!
                */
                <div
                  className="flex flex-wrap justify-center items-center gap-3 sm:gap-4 py-2"
                  id="practice-sequence-targets"
                >
                  {practiceSequence.map((char, i) => {
                    const isPast = i < currentIndex;
                    const isCurrent = i === currentIndex;

                    return (
                      <span
                        key={i}
                        id={`practice-target-${i}`}
                        className={`
                          inline-flex items-center justify-center min-w-[44px] sm:min-w-[52px] h-12 sm:h-14 px-3.5 rounded-2xl transition-all duration-150 uppercase font-mono text-xl sm:text-2xl select-none
                          ${
                            isPast
                              ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-300'
                              : isCurrent
                              ? 'bg-slate-100 text-slate-900 font-extrabold border-b-2 border-slate-800 shadow-xs ring-2 ring-slate-200'
                              : 'text-slate-400 bg-slate-50/70 border border-slate-200'
                          }
                        `}
                      >
                        {char}
                      </span>
                    );
                  })}
                </div>
              ) : (
                /* Non-key drill sequence (e.g. phrases/sentences with real words and spaces) */
                <div
                  className="flex flex-wrap justify-center items-center gap-1 sm:gap-1.5 py-2 font-mono"
                  id="practice-sequence-targets"
                >
                  {practiceSequence.map((char, i) => {
                    const isPast = i < currentIndex;
                    const isCurrent = i === currentIndex;

                    return (
                      <span
                        key={i}
                        id={`practice-target-${i}`}
                        className={`
                          inline-flex items-center justify-center ${char === ' ' ? 'w-4 sm:w-5' : 'min-w-[28px] sm:min-w-[32px]'} h-9 sm:h-10 px-1 rounded-lg transition-all text-lg sm:text-xl select-none
                          ${
                            isPast
                              ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200'
                              : isCurrent
                              ? 'bg-slate-100 text-slate-900 font-extrabold border-b-2 border-slate-800'
                              : 'text-slate-400 bg-slate-50/70 border border-slate-100'
                          }
                        `}
                      >
                        {char === ' ' ? '␣' : char}
                      </span>
                    );
                  })}
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-500">
                {currentStep.instructionText || 'Type the sequence on your physical keyboard.'}
              </p>
            </div>
          )}

          {/* Feedback message banner */}
          {feedbackMsg.text && currentStep.type !== 'intro' && (
            <div
              className={`inline-flex items-center space-x-2 text-xs font-semibold px-4 py-2 rounded-xl transition-all ${
                feedbackMsg.type === 'good'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 animate-in zoom-in-95 duration-100'
                  : feedbackMsg.type === 'error'
                  ? 'bg-slate-100 text-slate-700 border border-slate-200'
                  : 'bg-slate-50 text-slate-600 border border-slate-200'
              }`}
            >
              {feedbackMsg.type === 'good' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : feedbackMsg.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              ) : (
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>{feedbackMsg.text}</span>
            </div>
          )}
        </div>

        {/* Realistic Keyboard with Hands Overlay */}
        {currentStep.type !== 'intro' && (
          <div className="pt-2">
            <KeyboardWithHands
              activeFinger={fingerInfo?.finger || null}
              activeKey={expectedChar}
              activePhysicalKey={activePhysicalKey}
              targetOffset={{
                x: fingerInfo?.targetOffsetX || 0,
                y: fingerInfo?.targetOffsetY || 0,
              }}
              isAnimatingPress={isPressAnimating}
              isDemoPlaying={isDemoPlaying}
              showControls={true}
            />
          </div>
        )}
      </div>

      {/* Step Progress Bar */}
      <div className="w-full bg-slate-200/80 rounded-full h-2 overflow-hidden">
        <div
          className="bg-emerald-600 h-2 rounded-full transition-all duration-300"
          style={{
            width: `${((currentStepIndex + 1) / lesson.steps.length) * 100}%`,
          }}
        />
      </div>

      {/* Completion Modal */}
      {isLessonFinished && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 text-center space-y-5 shadow-2xl border border-slate-100">
            <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Lesson Completed!
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                {lesson.title} Mastered
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Great job! Here are your practice performance statistics:
              </p>
            </div>

            {/* Final Practice Performance Statistics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-left py-2">
              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Time
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono">
                  {formatTime(elapsedSeconds)}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  WPM
                </span>
                <span className="text-base font-extrabold text-slate-900 font-mono">
                  {currentWpm}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Accuracy
                </span>
                <span className="text-base font-extrabold text-emerald-600 font-mono">
                  {accuracy}%
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Correct
                </span>
                <span className="text-base font-extrabold text-emerald-700 font-mono">
                  {correctChars}
                </span>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-3 rounded-2xl sm:col-span-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-0.5">
                  Incorrect
                </span>
                <span className="text-base font-extrabold text-rose-600 font-mono">
                  {incorrectChars}
                </span>
              </div>
            </div>

            {/* Reminder for guests who have not created login or account */}
            {!user && (
              <div
                id="lesson-completion-auth-reminder"
                className="p-3.5 bg-amber-50/90 border border-amber-300/80 rounded-2xl text-left space-y-1.5 animate-in fade-in duration-150"
              >
                <div className="flex items-center space-x-2 text-amber-950 font-bold text-xs">
                  <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                  <span>Account Required to Go Onwards</span>
                </div>
                <p className="text-xs text-amber-900 leading-relaxed font-normal">
                  You completed this lesson! To save your accuracy &amp; WPM progress and continue onwards to subsequent lessons, please log in or create a free account.
                </p>
              </div>
            )}

            <div className="pt-2 space-y-2.5">
              {onNextLesson && (
                <button
                  onClick={() => {
                    if (!user) {
                      onRequireAuth?.(
                        'You completed this lesson! Please log in or create an account to save your progress and continue onwards. You will not be able to proceed without an account.'
                      );
                    } else {
                      onNextLesson();
                    }
                  }}
                  className={`w-full py-3 px-4 font-bold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2 ${
                    !user
                      ? 'bg-amber-600 hover:bg-amber-700 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                  id="continue-next-lesson-btn"
                >
                  {!user ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Log In to Continue Onwards</span>
                    </>
                  ) : (
                    <>
                      <span>Continue to Next Lesson</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}

              <button
                onClick={() => {
                  setIsLessonFinished(false);
                  currentStepIndexRef.current = 0;
                  setCurrentStepIndex(0);
                  setCurrentIndex(0);
                  currentIndexRef.current = 0;
                  resetPracticeStats();
                }}
                className="w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors"
              >
                Practice This Lesson Again
              </button>

              <button
                onClick={onBack}
                className="w-full py-2 text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                Back to Curriculum
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
