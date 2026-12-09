import React, { createContext, useContext, useEffect, useState } from 'react';
import { getSupabaseClient, isSupabaseConnected } from '../lib/supabase';
import { Profile, UserLessonProgress, TypingTestResult, UserStats } from '../types';
import { LESSONS_DATA } from '../data/lessonsData';

interface AuthContextType {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  isDemoMode: boolean;
  isSupabaseConfigured: boolean;
  userStats: UserStats;
  lessonProgress: Record<string, boolean>;
  testHistory: TypingTestResult[];
  signUp: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  enterDemoMode: (demoName?: string) => void;
  recordLessonCompletion: (lessonId: string) => Promise<boolean>;
  recordTestResult: (result: Omit<TypingTestResult, 'id' | 'user_id' | 'created_at'>) => Promise<TypingTestResult | null>;
  reloadUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);
  const [lessonProgress, setLessonProgress] = useState<Record<string, boolean>>({});
  const [testHistory, setTestHistory] = useState<TypingTestResult[]>([]);
  const [isSupabaseConfigured, setIsSupabaseConfigured] = useState<boolean>(isSupabaseConnected());

  // In-memory fallback state (NO localStorage) for when testing without Supabase credentials
  const [inMemoryProgress, setInMemoryProgress] = useState<Record<string, boolean>>({});
  const [inMemoryTests, setInMemoryTests] = useState<TypingTestResult[]>([]);
  // Session accounts registered in memory during the frontend session
  const [sessionAccounts, setSessionAccounts] = useState<Array<{ id: string; name: string; email: string; password: string }>>([
    {
      id: 'user-demo-1',
      name: 'College Student',
      email: 'student@college.edu',
      password: 'password123',
    },
    {
      id: 'user-demo-2',
      name: 'Demo Student',
      email: 'demo@typingmaster.com',
      password: 'password123',
    },
    {
      id: 'user-demo-3',
      name: 'Maya Chen',
      email: 'maya@typingmaster.com',
      password: 'password123',
    },
  ]);

  // Check auth state on mount
  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      const client = getSupabaseClient();
      setIsSupabaseConfigured(!!client);

      if (client) {
        try {
          const { data: { session } } = await client.auth.getSession();
          if (session?.user) {
            setUser({ id: session.user.id, email: session.user.email || '' });
            await fetchProfileAndData(session.user.id, client);
          }
        } catch (err) {
          console.error('Error fetching Supabase session:', err);
        }
      }
      setLoading(false);
    };

    initAuth();

    const client = getSupabaseClient();
    if (client) {
      const { data: { subscription } } = client.auth.onAuthStateChange(async (_event, session) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
          setIsDemoMode(false);
          await fetchProfileAndData(session.user.id, client);
        } else if (!isDemoMode) {
          setUser(null);
          setProfile(null);
          setLessonProgress({});
          setTestHistory([]);
        }
      });
      return () => {
        subscription.unsubscribe();
      };
    }
  }, [isDemoMode]);

  const fetchProfileAndData = async (userId: string, client = getSupabaseClient()) => {
    if (!client) return;
    try {
      // 1. Fetch Profile
      const { data: profileData } = await client
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileData) {
        setProfile(profileData as Profile);
      } else {
        // Fallback default profile if not yet inserted
        setProfile({
          id: userId,
          name: user?.email?.split('@')[0] || 'Student Typist',
          email: user?.email || '',
          created_at: new Date().toISOString(),
        });
      }

      // 2. Fetch Lesson Progress
      const { data: progressData } = await client
        .from('user_lesson_progress')
        .select('*')
        .eq('user_id', userId);

      if (progressData) {
        const progressMap: Record<string, boolean> = {};
        progressData.forEach((row: { lesson_id: string; completed: boolean }) => {
          progressMap[row.lesson_id] = row.completed;
        });
        setLessonProgress(progressMap);
      }

      // 3. Fetch Typing Test Results
      const { data: testData } = await client
        .from('typing_test_results')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (testData) {
        setTestHistory(testData as TypingTestResult[]);
      }
    } catch (err) {
      console.error('Error loading Supabase user data:', err);
    }
  };

  const signUp = async (name: string, email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) {
      // Frontend in-memory session signup
      const normalizedEmail = email.trim().toLowerCase();
      const existing = sessionAccounts.find((a) => a.email.toLowerCase() === normalizedEmail);
      if (existing) {
        return { success: false, error: 'An account with this email already exists.' };
      }

      const mockId = `user-${Date.now()}`;
      const newAccount = {
        id: mockId,
        name: name.trim() || 'Student Typist',
        email: email.trim(),
        password: password.trim(),
      };

      setSessionAccounts((prev) => [...prev, newAccount]);
      setUser({ id: mockId, email: newAccount.email });
      setProfile({
        id: mockId,
        name: newAccount.name,
        email: newAccount.email,
        created_at: new Date().toISOString(),
      });
      setIsDemoMode(false);
      return { success: true };
    }

    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        // Create profile in profiles table
        const { error: profileError } = await client.from('profiles').insert([
          {
            id: data.user.id,
            name: name.trim(),
            email: email.trim(),
            created_at: new Date().toISOString(),
          },
        ]);

        if (profileError) {
          console.warn('Profile creation error:', profileError.message);
        }

        setUser({ id: data.user.id, email: data.user.email || email });
        setProfile({
          id: data.user.id,
          name,
          email,
          created_at: new Date().toISOString(),
        });
        setIsDemoMode(false);
        return { success: true };
      }

      return { success: true };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Sign up failed';
      return { success: false, error: message };
    }
  };

  const signIn = async (email: string, password: string) => {
    const client = getSupabaseClient();
    if (!client) {
      // Frontend in-memory signin state
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      const matched = sessionAccounts.find(
        (a) => a.email.toLowerCase() === normalizedEmail && a.password === trimmedPassword
      );

      if (!matched) {
        return { success: false, error: 'Invalid email or password. Please try again.' };
      }

      setUser({ id: matched.id, email: matched.email });
      setProfile({
        id: matched.id,
        name: matched.name,
        email: matched.email,
        created_at: new Date().toISOString(),
      });
      setIsDemoMode(false);
      return { success: true };
    }

    try {
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email || email });
        setIsDemoMode(false);
        await fetchProfileAndData(data.user.id, client);
        return { success: true };
      }

      return { success: false, error: 'Could not retrieve user credentials.' };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      return { success: false, error: message };
    }
  };

  const signOut = async () => {
    const client = getSupabaseClient();
    if (client) {
      try {
        await client.auth.signOut();
      } catch (err) {
        console.warn('Sign out error:', err);
      }
    }
    setUser(null);
    setProfile(null);
    setIsDemoMode(false);
    setLessonProgress({});
    setTestHistory([]);
  };

  const enterDemoMode = (demoName: string = 'Alex Rivera') => {
    const demoId = 'demo-user-12345';
    setUser({ id: demoId, email: 'student@college.edu' });
    setProfile({
      id: demoId,
      name: demoName,
      email: 'student@college.edu',
      created_at: new Date().toISOString(),
    });
    setIsDemoMode(true);
    // Initial sample progress
    setLessonProgress(inMemoryProgress);
    setTestHistory(inMemoryTests);
  };

  const recordLessonCompletion = async (lessonId: string): Promise<boolean> => {
    if (!user) return false;

    // Update local state immediately
    const updatedMap = { ...lessonProgress, [lessonId]: true };
    setLessonProgress(updatedMap);
    setInMemoryProgress(updatedMap);

    const client = getSupabaseClient();
    if (client && !isDemoMode) {
      try {
        // Upsert into Supabase user_lesson_progress
        const { error } = await client
          .from('user_lesson_progress')
          .upsert(
            {
              user_id: user.id,
              lesson_id: lessonId,
              completed: true,
              completed_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,lesson_id' }
          );

        if (error) {
          console.error('Failed to save lesson progress in Supabase:', error.message);
          return false;
        }
        return true;
      } catch (err) {
        console.error('Supabase error saving lesson progress:', err);
        return false;
      }
    }

    return true;
  };

  const recordTestResult = async (
    resultData: Omit<TypingTestResult, 'id' | 'user_id' | 'created_at'>
  ): Promise<TypingTestResult | null> => {
    if (!user) return null;

    const newResult: TypingTestResult = {
      id: `test-${Date.now()}`,
      user_id: user.id,
      ...resultData,
      created_at: new Date().toISOString(),
    };

    // Update state
    const updatedHistory = [newResult, ...testHistory];
    setTestHistory(updatedHistory);
    setInMemoryTests(updatedHistory);

    const client = getSupabaseClient();
    if (client && !isDemoMode) {
      try {
        const { data, error } = await client
          .from('typing_test_results')
          .insert([
            {
              user_id: user.id,
              wpm: resultData.wpm,
              accuracy: resultData.accuracy,
              correct_characters: resultData.correct_characters,
              incorrect_characters: resultData.incorrect_characters,
              total_characters: resultData.total_characters,
              duration: resultData.duration,
              passage: resultData.passage,
              created_at: new Date().toISOString(),
            },
          ])
          .select()
          .single();

        if (error) {
          console.error('Failed to save test result in Supabase:', error.message);
          return newResult;
        }

        if (data) {
          return data as TypingTestResult;
        }
      } catch (err) {
        console.error('Supabase error saving test result:', err);
      }
    }

    return newResult;
  };

  const reloadUserData = async () => {
    if (user && !isDemoMode) {
      await fetchProfileAndData(user.id);
    }
  };

  // Compute aggregated user statistics
  const lessonsCompletedCount = Object.values(lessonProgress).filter(Boolean).length;
  const bestWpm = testHistory.length > 0 
    ? Math.max(...testHistory.map((t) => Number(t.wpm) || 0)) 
    : 0;
  const bestAccuracy = testHistory.length > 0 
    ? Math.max(...testHistory.map((t) => Number(t.accuracy) || 0)) 
    : 0;

  const userStats: UserStats = {
    lessonsCompleted: lessonsCompletedCount,
    totalLessons: LESSONS_DATA.length,
    bestWpm: Math.round(bestWpm),
    bestAccuracy: Math.round(bestAccuracy),
    testsCompleted: testHistory.length,
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isDemoMode,
        isSupabaseConfigured,
        userStats,
        lessonProgress,
        testHistory,
        signUp,
        signIn,
        signOut,
        enterDemoMode,
        recordLessonCompletion,
        recordTestResult,
        reloadUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
