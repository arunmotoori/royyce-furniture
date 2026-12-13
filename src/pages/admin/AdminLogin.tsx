import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, LogOut, Mail, ShieldAlert } from 'lucide-react';
import { RoyyceLogo } from '../../components/brand/RoyyceLogo';
import { useAuth } from '../../context/AuthContext';

export function AdminLogin() {
  const { user, isAdmin, signInWithGoogle, signInWithEmail, resetPassword, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    if (!email.trim()) {
      setErrorMsg('Please enter your administrator email address.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setStatusMsg('Password reset instructions have been sent if this email is registered.');
        setMode('login');
      } else {
        if (!password) {
          setErrorMsg('Please enter your password.');
          setBusy(false);
          return;
        }
        await signInWithEmail(email, password);
      }
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : String(err);
      if (raw.includes('auth/operation-not-allowed')) {
        setErrorMsg(
          'Email/Password sign-in is not yet enabled in Firebase Console → Authentication → Sign-in method. Please sign in with Google or enable Email/Password there.'
        );
      } else if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
        setErrorMsg('Invalid email or password. Please try again or use Forgot Password.');
      } else {
        setErrorMsg(raw);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#101113] text-[#F2EEE5] flex flex-col justify-between p-6">
      <div className="max-w-md w-full mx-auto pt-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-[#D6BD7C] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Showroom</span>
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8 bg-[#151719] border border-[#B89B54]/30 p-8 sm:p-10 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <RoyyceLogo variant="emblem" theme="dark" size="lg" />
          </div>
          <p className="text-xs tracking-[0.22em] uppercase text-[#D6BD7C] font-medium mb-1">
            ROYYCE FURNITURE
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-white font-semibold">
            Owner Admin Console
          </h1>
          <p className="text-xs text-[#F2EEE5]/65 mt-2">
            Authorized showroom administrator access only.
          </p>
        </div>

        {user && !isAdmin ? (
          <div className="border border-amber-500/40 bg-amber-950/30 p-5 text-center space-y-4">
            <ShieldAlert className="w-8 h-8 text-amber-400 mx-auto" />
            <div>
              <h2 className="font-display text-lg text-white mb-1">Unauthorized Account</h2>
              <p className="text-xs text-[#F2EEE5]/75 leading-relaxed">
                Signed in as <span className="text-white font-medium">{user.email}</span>, which is not authorized as the Royyce Furniture showroom administrator.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-wider uppercase hover:bg-[#D6BD7C] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {errorMsg && (
              <div className="p-3.5 border border-red-500/40 bg-red-950/40 text-xs text-red-200 leading-relaxed">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="p-3.5 border border-emerald-500/40 bg-emerald-950/40 text-xs text-emerald-200 leading-relaxed">
                {statusMsg}
              </div>
            )}

            <button
              type="button"
              disabled={busy}
              onClick={() => void handleGoogleSignIn()}
              className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 bg-[#B89B54] text-[#101113] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#D6BD7C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              <KeyRound className="w-4 h-4" />
              <span>{busy ? 'Authenticating...' : 'Continue with Google'}</span>
            </button>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-white/10" />
              <span className="shrink mx-3 text-[11px] uppercase tracking-widest text-[#F2EEE5]/45">
                Or Email Login
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            <form onSubmit={(e) => void handleEmailSubmit(e)} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#F2EEE5]/75 mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#D6BD7C]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@royycefurniture.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#101113] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B89B54]"
                    required
                  />
                </div>
              </div>

              {mode === 'login' && (
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#F2EEE5]/75 mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#D6BD7C]/70 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#101113] border border-white/15 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#B89B54]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 border border-[#B89B54]/60 text-[#D6BD7C] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#B89B54] hover:text-[#101113] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {mode === 'reset' ? 'Send Password Reset Email' : 'Sign In with Email'}
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setStatusMsg(null);
                    setMode((prev) => (prev === 'login' ? 'reset' : 'login'));
                  }}
                  className="text-xs text-[#F2EEE5]/60 hover:text-[#D6BD7C] transition-colors cursor-pointer"
                >
                  {mode === 'login' ? 'Forgot password?' : 'Return to sign in'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <p className="text-center text-[11px] text-[#F2EEE5]/45 pb-4">
        Protected showroom console · Royyce Furniture, Tellapur, Hyderabad
      </p>
    </div>
  );
}
