import React from 'react';
import { ActiveView } from '../types';
import { useAuth } from '../context/AuthContext';
import { 
  Keyboard, 
  BookOpen, 
  Timer, 
  BarChart3, 
  LogOut, 
  User, 
  Database,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface NavbarProps {
  currentView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onOpenSupabaseConfig?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenAuth,
}) => {
  const { user, profile, isDemoMode, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo & Title */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="flex items-center space-x-2.5 text-left focus:outline-none group"
              id="nav-logo-btn"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white shadow-sm shadow-emerald-600/30 group-hover:bg-emerald-700 transition-colors">
                <Keyboard className="w-5 h-5" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                  Typing Master
                  <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    Touch Typing
                  </span>
                </span>
                <p className="text-xs text-slate-500 hidden sm:block">Learn • Practice • Test</p>
              </div>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1" id="main-navigation">
            <button
              onClick={() => onNavigate('dashboard')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'dashboard'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="nav-dashboard-link"
            >
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => onNavigate('learn')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'learn' || currentView === 'lesson-practice'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="nav-learn-link"
            >
              <BookOpen className="w-4 h-4" />
              <span>Learn Typing</span>
            </button>

            <button
              onClick={() => onNavigate('test')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'test' || currentView === 'results'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="nav-test-link"
            >
              <Timer className="w-4 h-4" />
              <span>Typing Test</span>
            </button>

            <button
              onClick={() => onNavigate('progress')}
              className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'progress'
                  ? 'bg-emerald-50 text-emerald-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="nav-progress-link"
            >
              <BarChart3 className="w-4 h-4" />
              <span>Progress</span>
            </button>
          </nav>

          {/* User Controls */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
                  <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-700 font-semibold text-xs">
                    {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="hidden sm:block text-left leading-tight">
                    <p className="text-xs font-semibold text-slate-800 truncate max-w-[110px]">
                      {profile?.name || user.email}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate max-w-[110px]">
                      {isDemoMode ? 'Demo Session' : 'Active Account'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={signOut}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                  title="Log out"
                  id="logout-btn"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="text-sm font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                  id="nav-login-btn"
                >
                  Log In
                </button>
                <button
                  onClick={() => onOpenAuth('signup')}
                  className="text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 rounded-lg shadow-xs transition-colors"
                  id="nav-signup-btn"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-100 text-xs">
          <button
            onClick={() => onNavigate('dashboard')}
            className={`px-3 py-1 rounded-md font-medium ${
              currentView === 'dashboard' ? 'text-emerald-600 font-semibold' : 'text-slate-600'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => onNavigate('learn')}
            className={`px-3 py-1 rounded-md font-medium ${
              currentView === 'learn' || currentView === 'lesson-practice'
                ? 'text-emerald-600 font-semibold'
                : 'text-slate-600'
            }`}
          >
            Learn
          </button>
          <button
            onClick={() => onNavigate('test')}
            className={`px-3 py-1 rounded-md font-medium ${
              currentView === 'test' || currentView === 'results'
                ? 'text-emerald-600 font-semibold'
                : 'text-slate-600'
            }`}
          >
            Test
          </button>
          <button
            onClick={() => onNavigate('progress')}
            className={`px-3 py-1 rounded-md font-medium ${
              currentView === 'progress' ? 'text-emerald-600 font-semibold' : 'text-slate-600'
            }`}
          >
            Progress
          </button>
        </div>
      </div>
    </header>
  );
};
