import React, { useState, useEffect, useRef, useCallback } from 'react';
import { TYPING_PASSAGES, PassageOption } from '../data/typingPassages';
import { TypingTestResult } from '../types';
import { useAuth } from '../context/AuthContext';
import { useProgress } from '../context/ProgressContext';
import { KeyboardWithHands } from './KeyboardWithHands';
import { getKeyFingerInfo } from '../data/fingerMapping';
import { 
  Timer, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  Play, 
  HelpCircle,
  FileText
} from 'lucide-react';

interface TypingTestViewProps {
  onTestComplete: (result: TypingTestResult) => void;
  onCancel: () => void;
}

export const TypingTestView: React.FC<TypingTestViewProps> = ({
  onTestComplete,
  onCancel,
}) => {
  const { recordTestResult } = useAuth();
  const { recordTestResult: recordProgressTest } = useProgress();

  // Test settings
  const [selectedDuration, setSelectedDuration] = useState<30 | 60>(60);
  const [selectedPassage, setSelectedPassage] = useState<PassageOption>(TYPING_PASSAGES[0]);

  // Test state
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [userInput, setUserInput] = useState<string>('');
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [incorrectCount, setIncorrectCount] = useState<number>(0);
  const [activePhysicalKey, setActivePhysicalKey] = useState<string | null>(null);

  const inputAreaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  // Reset test state when duration or passage changes
  const resetTest = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setHasStarted(false);
    setIsFinished(false);
    setTimeLeft(selectedDuration);
    setElapsedSeconds(0);
    setUserInput('');
    setCorrectCount(0);
    setIncorrectCount(0);
    setActivePhysicalKey(null);
    startTimeRef.current = null;
    if (inputAreaRef.current) {
      inputAreaRef.current.focus();
    }
  }, [selectedDuration]);

  useEffect(() => {
    resetTest();
  }, [selectedDuration, selectedPassage, resetTest]);

  // Stop test handler (Condition 1: completed passage, or Condition 2: time up)
  const finishTest = useCallback(
    async (finalInput: string, finalElapsedSec: number) => {
      if (isFinished) return;
      setIsFinished(true);

      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      const passageText = selectedPassage.text;
      let correct = 0;
      let incorrect = 0;

      for (let i = 0; i < finalInput.length; i++) {
        if (finalInput[i] === passageText[i]) {
          correct++;
        } else {
          incorrect++;
        }
      }

      const totalTyped = finalInput.length;
      const durationInMinutes = Math.max(finalElapsedSec / 60, 0.05); // prevent div by 0

      // WPM = characters typed / 5 / time in minutes
      const calculatedWpm = Math.max(0, Math.round(totalTyped / 5 / durationInMinutes));

      // Accuracy = correct characters / total typed characters * 100
      const calculatedAccuracy =
        totalTyped > 0 ? Math.round((correct / totalTyped) * 100) : 100;

      const resultPayload: Omit<TypingTestResult, 'id' | 'user_id' | 'created_at'> = {
        wpm: calculatedWpm,
        accuracy: calculatedAccuracy,
        correct_characters: correct,
        incorrect_characters: incorrect,
        total_characters: totalTyped,
        duration: finalElapsedSec,
        passage: selectedPassage.title,
      };

      // Always update in-memory progress system
      recordProgressTest(calculatedWpm, calculatedAccuracy, finalElapsedSec, totalTyped);

      let savedResult: TypingTestResult | null = null;
      try {
        savedResult = await recordTestResult(resultPayload);
      } catch (err) {
        console.error('Failed to record test result:', err);
      }

      // Complete test for both authenticated and demo/in-memory session
      onTestComplete(
        savedResult || {
          id: `test-${Date.now()}`,
          user_id: 'local-session',
          created_at: new Date().toISOString(),
          ...resultPayload,
        }
      );
    },
    [isFinished, selectedPassage, recordTestResult, recordProgressTest, onTestComplete]
  );

  // Timer countdown hook (starts ONLY when user begins typing)
  useEffect(() => {
    if (!hasStarted || isFinished) return;

    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      const elapsed = Math.round((now - (startTimeRef.current || now)) / 1000);
      setElapsedSeconds(elapsed);

      const remaining = selectedDuration - elapsed;
      if (remaining <= 0) {
        setTimeLeft(0);
        finishTest(userInput, selectedDuration);
      } else {
        setTimeLeft(remaining);
      }
    }, 200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [hasStarted, isFinished, selectedDuration, userInput, finishTest]);

  // Handle typing input
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (isFinished) return;

    const value = e.target.value;

    // Start timer on first keystroke
    if (!hasStarted && value.length > 0) {
      setHasStarted(true);
      startTimeRef.current = Date.now();
    }

    setUserInput(value);

    // Calculate real-time counts
    let correct = 0;
    let incorrect = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === selectedPassage.text[i]) {
        correct++;
      } else {
        incorrect++;
      }
    }
    setCorrectCount(correct);
    setIncorrectCount(incorrect);

    // Condition 1: User finishes the entire passage
    if (value.length >= selectedPassage.text.length) {
      const actualElapsed = startTimeRef.current
        ? Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000))
        : 1;
      finishTest(value, actualElapsed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    setActivePhysicalKey(e.key);
    setTimeout(() => setActivePhysicalKey(null), 150);
  };

  // Next expected character & finger placement guidance
  const nextExpectedChar = selectedPassage.text[userInput.length] || null;
  const nextFinger = nextExpectedChar ? getKeyFingerInfo(nextExpectedChar) : undefined;

  // Live real-time stats
  const currentElapsed = elapsedSeconds > 0 ? elapsedSeconds : 1;
  const liveWpm =
    hasStarted && userInput.length > 0
      ? Math.round(userInput.length / 5 / (currentElapsed / 60))
      : 0;
  const liveAccuracy =
    userInput.length > 0 ? Math.round((correctCount / userInput.length) * 100) : 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 animate-in fade-in duration-200">
      {/* Top Header & Settings Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Timer className="w-5 h-5 text-emerald-600" />
            <span>Timed Typing Test</span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            The timer begins automatically the instant you begin typing.
          </p>
        </div>

        {/* Controls: Duration & Passage */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Duration Selector */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => setSelectedDuration(30)}
              disabled={hasStarted && !isFinished}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                selectedDuration === 30
                  ? 'bg-white text-emerald-700 shadow-xs font-bold'
                  : 'hover:text-slate-900 disabled:opacity-50'
              }`}
            >
              30 Seconds
            </button>
            <button
              onClick={() => setSelectedDuration(60)}
              disabled={hasStarted && !isFinished}
              className={`px-3 py-1.5 rounded-lg transition-colors ${
                selectedDuration === 60
                  ? 'bg-white text-emerald-700 shadow-xs font-bold'
                  : 'hover:text-slate-900 disabled:opacity-50'
              }`}
            >
              60 Seconds
            </button>
          </div>

          {/* Passage Dropdown */}
          <select
            value={selectedPassage.id}
            disabled={hasStarted && !isFinished}
            onChange={(e) => {
              const found = TYPING_PASSAGES.find((p) => p.id === e.target.value);
              if (found) setSelectedPassage(found);
            }}
            className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {TYPING_PASSAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.difficulty})
              </option>
            ))}
          </select>

          <button
            onClick={resetTest}
            className="p-2 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            title="Reset Test"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Statistics HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Timer Box */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Time Remaining
            </span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {timeLeft} <span className="text-xs font-normal text-slate-400">sec</span>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-mono font-bold text-sm">
            {timeLeft}s
          </div>
        </div>

        {/* Live WPM */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Current WPM
            </span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {liveWpm}
            </div>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-teal-50 text-teal-700 rounded-lg">
            chars/5/min
          </span>
        </div>

        {/* Live Accuracy */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Accuracy
            </span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {liveAccuracy}%
            </div>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-700 rounded-lg">
            {correctCount}/{userInput.length}
          </span>
        </div>

        {/* Total Typed */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Characters
            </span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {userInput.length}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {selectedPassage.text.length}
              </span>
            </div>
          </div>
          <div className="text-xs text-right">
            <span className="text-emerald-600 font-semibold">{correctCount}✓</span>{' '}
            <span className="text-rose-500 font-semibold">{incorrectCount}✗</span>
          </div>
        </div>
      </div>

      {/* Typing Passage Display & Live Input Stage */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        {/* The Text Passage Display */}
        <div
          className="relative bg-slate-50/90 border border-slate-200/90 rounded-2xl p-6 font-mono text-base sm:text-lg leading-relaxed select-none tracking-normal"
          style={{ minHeight: '130px' }}
        >
          {selectedPassage.text.split('').map((char, index) => {
            const isTyped = index < userInput.length;
            const isCurrent = index === userInput.length;
            const isCorrect = isTyped && userInput[index] === char;

            let colorClass = 'text-slate-400';
            if (isTyped) {
              colorClass = isCorrect
                ? 'text-emerald-700 bg-emerald-100/50'
                : 'text-rose-700 bg-rose-200/80 underline';
            }

            return (
              <span
                key={index}
                className={`transition-colors duration-75 ${colorClass} ${
                  isCurrent ? 'bg-slate-300 text-slate-950 font-bold border-b-2 border-slate-800 animate-pulse' : ''
                }`}
              >
                {char}
              </span>
            );
          })}
        </div>

        {/* Physical Typing Input Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-semibold text-slate-700">Type the passage above:</span>
            {!hasStarted && (
              <span className="text-emerald-600 font-medium animate-pulse">
                Click below & type any letter to start the {selectedDuration}s test
              </span>
            )}
          </div>

          <textarea
            ref={inputAreaRef}
            disabled={isFinished}
            value={userInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Start typing here... The timer will begin automatically on your first keypress."
            rows={3}
            autoFocus
            className="w-full p-4 bg-slate-50 border-2 border-slate-300 rounded-2xl text-base font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:border-emerald-500 transition-all resize-none disabled:opacity-60 disabled:bg-slate-100"
            id="typing-test-input"
          />
        </div>

        {/* Natural Keyboard Guide underneath */}
        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
            <span>
              Target Finger:{' '}
              <strong className="text-emerald-700">
                {nextFinger?.instruction || 'Anchor on Home Row'}
              </strong>
            </span>
            <span className="text-slate-400">Visual assistance for finger placement</span>
          </div>

          <KeyboardWithHands
            activeFinger={nextFinger?.finger || null}
            activeKey={nextExpectedChar}
            activePhysicalKey={activePhysicalKey}
            targetOffset={{
              x: nextFinger?.targetOffsetX || 0,
              y: nextFinger?.targetOffsetY || 0,
            }}
            showControls={false}
          />
        </div>
      </div>
    </div>
  );
};
