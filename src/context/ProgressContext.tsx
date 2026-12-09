import React, { createContext, useContext, useState, useMemo, useCallback } from 'react';
import { LESSONS_DATA } from '../data/lessonsData';
import { Lesson, TypingTestResult } from '../types';

export interface ProgressContextType {
  completedLessons: string[];
  lessonsCompleted: number;
  totalLessons: number;
  courseProgress: number; // 0 to 100
  bestWpm: number;
  bestAccuracy: number;
  testsCompleted: number;
  testHistory: TypingTestResult[];
  nextLesson: Lesson | null;
  completeLesson: (lessonId: string) => void;
  recordTestResult: (result: Omit<TypingTestResult, 'id' | 'user_id' | 'created_at'>) => TypingTestResult;
  isLessonCompleted: (lessonId: string) => boolean;
}

const ProgressContext = createContext<ProgressContextType | undefined>(undefined);

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Pure in-memory React session state (NO localStorage, NO Supabase, NO database)
  const [completedLessons, setCompletedLessons] = useState<string[]>([]);
  const [bestWpm, setBestWpm] = useState<number>(0);
  const [bestAccuracy, setBestAccuracy] = useState<number>(0);
  const [testsCompleted, setTestsCompleted] = useState<number>(0);
  const [testHistory, setTestHistory] = useState<TypingTestResult[]>([]);

  const totalLessons = LESSONS_DATA.length; // 10 lessons
  const lessonsCompleted = completedLessons.length;
  const courseProgress = totalLessons > 0 ? Math.round((lessonsCompleted / totalLessons) * 100) : 0;

  // Complete lesson with duplicate prevention
  const completeLesson = useCallback((lessonId: string) => {
    setCompletedLessons((prev) => {
      if (prev.includes(lessonId)) {
        return prev;
      }
      return [...prev, lessonId];
    });
  }, []);

  // Record typing test result:
  // - Increment tests completed
  // - Best WPM is always the highest achieved during current session
  // - Best Accuracy is always the highest achieved during current session
  const recordTestResult = useCallback((
    resultData: Omit<TypingTestResult, 'id' | 'user_id' | 'created_at'>
  ): TypingTestResult => {
    const roundedWpm = Math.round(Number(resultData.wpm) || 0);
    const roundedAcc = Math.round(Number(resultData.accuracy) || 0);

    setTestsCompleted((prev) => prev + 1);
    setBestWpm((prev) => Math.max(prev, roundedWpm));
    setBestAccuracy((prev) => Math.max(prev, roundedAcc));

    const newResult: TypingTestResult = {
      id: `test-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      user_id: 'session-user',
      ...resultData,
      wpm: roundedWpm,
      accuracy: roundedAcc,
      created_at: new Date().toISOString(),
    };

    setTestHistory((prev) => [newResult, ...prev]);
    return newResult;
  }, []);

  const isLessonCompleted = useCallback((lessonId: string): boolean => {
    return completedLessons.includes(lessonId);
  }, [completedLessons]);

  // Find next uncompleted lesson in curriculum order
  const nextLesson = useMemo(() => {
    return LESSONS_DATA.find((l) => !completedLessons.includes(l.id)) || null;
  }, [completedLessons]);

  const value = useMemo(
    () => ({
      completedLessons,
      lessonsCompleted,
      totalLessons,
      courseProgress,
      bestWpm,
      bestAccuracy,
      testsCompleted,
      testHistory,
      nextLesson,
      completeLesson,
      recordTestResult,
      isLessonCompleted,
    }),
    [
      completedLessons,
      lessonsCompleted,
      totalLessons,
      courseProgress,
      bestWpm,
      bestAccuracy,
      testsCompleted,
      testHistory,
      nextLesson,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
};

export const useProgress = () => {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
};
