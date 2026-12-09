export type HandType = 'left' | 'right';

export type FingerType = 
  | 'left-pinky'
  | 'left-ring'
  | 'left-middle'
  | 'left-index'
  | 'left-thumb'
  | 'right-thumb'
  | 'right-index'
  | 'right-middle'
  | 'right-ring'
  | 'right-pinky';

export interface KeyFingerInfo {
  key: string;
  displayKey: string;
  hand: HandType;
  finger: FingerType;
  fingerName: string;
  row: 'number' | 'top' | 'home' | 'bottom' | 'space';
  instruction: string;
  // coordinate offsets from resting finger position
  targetOffsetX?: number;
  targetOffsetY?: number;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  lesson_order: number;
  keysTaught: string[];
  steps: LessonStep[];
}

export interface LessonStep {
  type: 'intro' | 'single-key' | 'sequence';
  title?: string;
  key?: string;
  targetSequence?: string;
  promptText: string;
  instructionText?: string;
  isKeyDrill?: boolean;
}

export interface UserLessonProgress {
  id?: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  completed_at: string;
}

export interface TypingTestResult {
  id?: string;
  user_id: string;
  wpm: number;
  accuracy: number;
  correct_characters: number;
  incorrect_characters: number;
  total_characters: number;
  duration: number; // in seconds
  passage: string;
  created_at: string;
}

export interface UserStats {
  lessonsCompleted: number;
  totalLessons: number;
  bestWpm: number;
  bestAccuracy: number;
  testsCompleted: number;
}

export type ActiveView = 
  | 'dashboard'
  | 'learn'
  | 'lesson-practice'
  | 'test'
  | 'results'
  | 'progress';
