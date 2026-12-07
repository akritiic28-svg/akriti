import React from 'react';
import { LogOut, CalendarCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeSection: 'discover' | 'hospitals' | 'appointments';
  onNavigate: (section: 'discover' | 'hospitals' | 'appointments') => void;
  appointmentCount: number;
}

export function GoogleLogoIcon() {
  return (
    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function Navbar({ activeSection, onNavigate, appointmentCount }: NavbarProps) {
  const { user, signingIn, signInWithGoogle, signOutUser } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          HealthSlot
        </button>

        {/* Zone 2: Concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'discover'
                ? 'text-slate-900 border-teal-700'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Find Doctors
          </button>
          <button
            type="button"
            onClick={() => onNavigate('hospitals')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
              activeSection === 'hospitals'
                ? 'text-slate-900 border-teal-700'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Hospitals &amp; Clinics
          </button>
          <button
            type="button"
            onClick={() => onNavigate('appointments')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 flex items-center gap-1.5 ${
              activeSection === 'appointments'
                ? 'text-slate-900 border-teal-700'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            <span>My Appointments</span>
            {user && appointmentCount > 0 && (
              <span className="font-mono tabular-nums text-xs text-teal-700 font-semibold">
                ({appointmentCount})
              </span>
            )}
          </button>
          <a
            href="#how-it-works"
            onClick={() => onNavigate('discover')}
            className="py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('appointments')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                title={user.email || 'Patient Account'}
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Patient'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-teal-700 text-white text-xs font-semibold flex items-center justify-center">
                    {(user.displayName || user.email || 'P')[0].toUpperCase()}
                  </span>
                )}
                <span className="text-sm font-medium text-slate-800 max-w-[120px] truncate">
                  {user.displayName?.split(' ')[0] || 'Account'}
                </span>
              </button>
              <button
                type="button"
                onClick={signOutUser}
                aria-label="Sign out"
                title="Sign out"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              disabled={signingIn}
              className="inline-flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <GoogleLogoIcon />
              <span>{signingIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Compact mobile view switcher */}
      <div className="md:hidden border-t border-slate-100 px-4 py-2 flex items-center justify-between gap-2 bg-slate-50/70">
        <button
          type="button"
          onClick={() => onNavigate('discover')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
            activeSection === 'discover'
              ? 'bg-white text-slate-900 border border-slate-200'
              : 'text-slate-600'
          }`}
        >
          Find Doctors
        </button>
        <button
          type="button"
          onClick={() => onNavigate('hospitals')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
            activeSection === 'hospitals'
              ? 'bg-white text-slate-900 border border-slate-200'
              : 'text-slate-600'
          }`}
        >
          Clinics
        </button>
        <button
          type="button"
          onClick={() => onNavigate('appointments')}
          className={`flex-1 py-1.5 text-xs font-medium rounded-md whitespace-nowrap flex items-center justify-center gap-1 transition-colors ${
            activeSection === 'appointments'
              ? 'bg-white text-slate-900 border border-slate-200'
              : 'text-slate-600'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Bookings</span>
        </button>
      </div>
    </header>
  );
}
