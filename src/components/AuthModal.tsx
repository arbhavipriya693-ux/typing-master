import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Mail, Lock, User, AlertCircle, Loader2, Sparkles } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'signup';
  reminderMessage?: string | null;
  onClose: () => void;
}

type ErrorField = 'both' | 'email' | 'password' | 'name' | 'form' | null;

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode = 'login',
  reminderMessage = null,
  onClose,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorField, setErrorField] = useState<ErrorField>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, enterDemoMode } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMessage(null);
      setErrorField(null);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (errorMessage && (errorField === 'email' || errorField === 'both' || errorField === 'form')) {
      setErrorMessage(null);
      setErrorField(null);
    }
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (errorMessage && (errorField === 'password' || errorField === 'both' || errorField === 'form')) {
      setErrorMessage(null);
      setErrorField(null);
    }
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (errorMessage && (errorField === 'name' || errorField === 'form')) {
      setErrorMessage(null);
      setErrorField(null);
    }
  };

  const handleModeSwitch = (newMode: 'login' | 'signup') => {
    setMode(newMode);
    setErrorMessage(null);
    setErrorField(null);
  };

  const handleFillDemo = () => {
    setEmail('student@college.edu');
    setPassword('password123');
    setErrorMessage(null);
    setErrorField(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setErrorField(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (mode === 'signup') {
      if (!name.trim()) {
        setErrorMessage('Please enter your full name.');
        setErrorField('name');
        return;
      }

      if (!trimmedEmail && !trimmedPassword) {
        setErrorMessage('Please enter your email and password.');
        setErrorField('both');
        return;
      }

      if (!trimmedEmail) {
        setErrorMessage('Please enter your email.');
        setErrorField('email');
        return;
      }

      if (!trimmedPassword) {
        setErrorMessage('Please enter your password.');
        setErrorField('password');
        return;
      }

      const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!EMAIL_REGEX.test(trimmedEmail)) {
        setErrorMessage('Please enter a valid email address.');
        setErrorField('email');
        return;
      }

      if (trimmedPassword.length < 6) {
        setErrorMessage('Password should be at least 6 characters long.');
        setErrorField('password');
        return;
      }

      setIsSubmitting(true);
      try {
        const res = await signUp(name, trimmedEmail, trimmedPassword);
        if (!res.success) {
          setErrorMessage(res.error || 'Sign up failed.');
          setErrorField('form');
        } else {
          setErrorMessage(null);
          setErrorField(null);
          onClose();
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Sign up error';
        setErrorMessage(message);
        setErrorField('form');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // LOGIN VALIDATION RULES:
    // 1. If user clicks Login with both fields empty:
    if (!trimmedEmail && !trimmedPassword) {
      setErrorMessage('Please enter your email and password.');
      setErrorField('both');
      return;
    }

    // 2. If email field is empty:
    if (!trimmedEmail) {
      setErrorMessage('Please enter your email.');
      setErrorField('email');
      return;
    }

    // 3. If password field is empty:
    if (!trimmedPassword) {
      setErrorMessage('Please enter your password.');
      setErrorField('password');
      return;
    }

    // 4. If email format is invalid:
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      setErrorField('email');
      return;
    }

    // 5. If login credentials are not valid in current frontend demo/session:
    setIsSubmitting(true);
    try {
      const res = await signIn(trimmedEmail, trimmedPassword);
      if (!res.success) {
        setErrorMessage(res.error || 'Invalid email or password. Please try again.');
        setErrorField('form');
      } else {
        // 6. When all required fields are valid:
        setErrorMessage(null);
        setErrorField(null);
        onClose();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Login failed';
      setErrorMessage(message);
      setErrorField('form');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoSignIn = () => {
    enterDemoMode('College Student');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-xl border border-slate-100 relative"
        id="auth-modal-card"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          id="close-auth-modal"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
            {mode === 'login' ? 'Welcome to Typing Master' : 'Create Your Account'}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {mode === 'login'
              ? 'Log in to track your typing lessons and test results.'
              : 'Sign up to track your typing lessons and test results.'}
          </p>
        </div>

        {/* Lesson Completion / Required Auth Reminder Banner */}
        {reminderMessage && (
          <div
            id="auth-lesson-completion-reminder"
            className="mb-4 p-3.5 bg-amber-50/90 border border-amber-300/80 rounded-2xl text-xs text-amber-900 flex items-start space-x-2.5 animate-in fade-in duration-150 shadow-xs"
          >
            <div className="w-7 h-7 rounded-xl bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5 text-amber-800">
              <Lock className="w-3.5 h-3.5" />
            </div>
            <div className="space-y-0.5">
              <span className="font-bold text-amber-950 block text-xs">
                Lesson Finished — Account Required to Continue
              </span>
              <p className="text-amber-900 leading-relaxed font-normal">
                {reminderMessage}
              </p>
            </div>
          </div>
        )}

        {/* Demo Account Credentials Quick Tip in Login mode */}
        {mode === 'login' && (
          <div className="mb-4 px-3.5 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl text-xs text-slate-600 flex items-center justify-between">
            <div className="truncate">
              <span className="text-slate-400 font-medium">Demo: </span>
              <span className="font-semibold text-slate-800">student@college.edu</span>
              <span className="text-slate-400"> / </span>
              <span className="font-semibold text-slate-800">password123</span>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="shrink-0 text-emerald-700 hover:text-emerald-800 font-bold hover:underline ml-2 text-xs"
              id="fill-demo-credentials-btn"
            >
              Fill Demo
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4" id="auth-form">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="e.g. Maya Chen"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${
                    errorField === 'name'
                      ? 'bg-rose-50/40 border border-rose-300 ring-1 ring-rose-200 text-slate-900'
                      : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900'
                  }`}
                  id="auth-name-input"
                />
              </div>
              {errorField === 'name' && errorMessage && (
                <p
                  id="auth-error-message"
                  role="alert"
                  className="mt-1.5 text-xs text-rose-600 flex items-center gap-1.5 font-medium animate-in fade-in duration-100"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                  <span>{errorMessage}</span>
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                placeholder="student@college.edu"
                value={email}
                onChange={(e) => handleEmailChange(e.target.value)}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${
                  errorField === 'email' || errorField === 'both'
                    ? 'bg-rose-50/40 border border-rose-300 ring-1 ring-rose-200 text-slate-900'
                    : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900'
                }`}
                id="auth-email-input"
              />
            </div>
            {errorField === 'email' && errorMessage && (
              <p
                id="auth-error-message"
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1.5 font-medium animate-in fade-in duration-100"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                className={`w-full pl-9 pr-3.5 py-2.5 rounded-xl text-sm focus:outline-none transition-all ${
                  errorField === 'password' || errorField === 'both'
                    ? 'bg-rose-50/40 border border-rose-300 ring-1 ring-rose-200 text-slate-900'
                    : 'bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:bg-white text-slate-900'
                }`}
                id="auth-password-input"
              />
            </div>
            {errorField === 'password' && errorMessage && (
              <p
                id="auth-error-message"
                role="alert"
                className="mt-1.5 text-xs text-rose-600 flex items-center gap-1.5 font-medium animate-in fade-in duration-100"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{errorMessage}</span>
              </p>
            )}
          </div>

          {/* Form-level validation messages: Case 1 (Both empty) & Case 5 (Invalid credentials) */}
          {(errorField === 'both' || errorField === 'form') && errorMessage && (
            <div
              id="auth-error-message"
              role="alert"
              className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2 font-medium animate-in fade-in duration-150"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-50"
            id="auth-submit-btn"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{mode === 'login' ? 'Log In' : 'Create Account'}</span>
            )}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col items-center space-y-2 text-xs">
          <div className="text-slate-500">
            {mode === 'login' ? "Don't have an account yet?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => handleModeSwitch(mode === 'login' ? 'signup' : 'login')}
              className="text-emerald-600 font-semibold hover:underline"
              id="toggle-auth-mode"
            >
              {mode === 'login' ? 'Sign Up' : 'Log In'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleDemoSignIn}
            className="flex items-center space-x-1.5 text-slate-500 hover:text-emerald-700 py-1 font-medium transition-colors"
            id="quick-demo-btn"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
            <span>Continue as Demo Student (Quick Test)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

