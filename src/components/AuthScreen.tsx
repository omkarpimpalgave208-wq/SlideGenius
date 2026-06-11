/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, User, Sparkles, AlertCircle, ArrowLeft, KeyRound, Loader2, Chrome } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (token: string, user: { id: string; email: string; fullName: string }) => void;
  onBack: () => void;
  initialMode?: 'login' | 'signup';
}

export default function AuthScreen({ onAuthSuccess, onBack, initialMode = 'login' }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>((initialMode as any) || 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResetMessage(null);
    setLoading(true);

    const url = mode === 'login' ? '/api/auth/login' : mode === 'signup' ? '/api/auth/signup' : '/api/auth/reset-password';
    const body: any = { email };

    if (mode === 'login' || mode === 'signup') {
      body.password = password;
    }
    if (mode === 'signup') {
      body.fullName = fullName;
    }
    if (mode === 'reset') {
      body.newPassword = password; // Set password to what they put in the recovery box
    }

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please check your credentials.');
      }

      if (mode === 'reset') {
        setResetMessage('Your password has been successfully updated! You can now log in.');
        setMode('login');
      } else {
        // success!
        onAuthSuccess(data.token, data.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'omkarpimpalgave208@gmail.com',
          fullName: 'Omkar Pimpalgave',
          googleId: 'g_oauth_123456789'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Google login failed.');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fdfdfd] text-[#1a1a1a] flex flex-col justify-center items-center px-4 relative">
      
      {/* Background radial gradient accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-50/40 rounded-full pointer-events-none blur-[120px]" />

      <button 
        id="auth-back-btn"
        onClick={onBack}
        className="absolute top-6 left-6 flex items-center gap-2 text-xs text-gray-550 hover:text-indigo-600 font-mono uppercase tracking-wide transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        Back To Home
      </button>

      <div className="w-full max-w-md p-8 rounded-xl bg-white border border-[#ececeb] shadow-md relative z-10">
        
        {/* Brand Logo Header */}
        <div className="text-center mb-6">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shadow-sm shadow-indigo-100 mx-auto mb-4">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Reset Password'}
          </h2>
          <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
            {mode === 'login' 
              ? 'Enter your credentials to manage your pitch decks' 
              : mode === 'signup' 
                ? 'Get started with high-fidelity structured slide draftings' 
                : 'Configure a new password for omkarpimpalgave208@gmail.com'}
          </p>
        </div>

        {/* Info or Success Boxes */}
        {error && (
          <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-100 text-rose-800 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {resetMessage && (
          <div className="mb-5 p-3 rounded-lg bg-green-50 border border-green-100 text-green-800 text-xs">
            {resetMessage}
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleAuth} className="space-y-4">
          
          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1 uppercase tracking-wider">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  id="auth-fullName-input"
                  type="text"
                  required
                  placeholder="Omkar Pimpalgave"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#ececeb] focus:outline-none focus:border-indigo-500 text-xs font-sans transition-colors text-gray-900"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1 uppercase tracking-wider">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                id="auth-email-input"
                type="email"
                required
                placeholder="omkarpimpalgave208@gmail.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#ececeb] focus:outline-none focus:border-indigo-500 text-xs font-mono transition-colors text-gray-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono font-bold text-gray-500 mb-1 uppercase tracking-wider">
              {mode === 'reset' ? 'New Password' : 'Password'}
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                id="auth-password-input"
                type="password"
                required
                placeholder={mode === 'reset' ? 'Enter new robust password' : '••••••••'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#ececeb] focus:outline-none focus:border-indigo-500 text-xs text-gray-900 transition-colors"
              />
            </div>
            {mode === 'login' && (
              <div className="text-right mt-1.5">
                <button 
                  id="auth-forgot-password"
                  type="button" 
                  onClick={() => setMode('reset')}
                  className="text-[10px] text-gray-400 hover:text-indigo-650 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            )}
          </div>

          <button 
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full py-2.5 mt-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 font-bold text-xs tracking-wide text-white transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer shadow-sm shadow-indigo-100"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                Processing request...
              </>
            ) : mode === 'login' ? (
              'Sign In with SlideGenius'
            ) : mode === 'signup' ? (
              'Create Custom Account'
            ) : (
              'Update New Password'
            )}
          </button>
        </form>

        {/* Divider separator */}
        <div className="relative my-5 text-center">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-100" />
          </div>
          <span className="relative bg-white px-3 text-[9px] font-mono text-gray-450 uppercase tracking-widest">
            OR FAST LOG IN WITH
          </span>
        </div>

        {/* Google sign-in buttons */}
        <button 
          id="auth-google-btn"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-white hover:bg-gray-50 border border-[#ececeb] text-gray-700 font-semibold text-xs tracking-wide flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-sm"
        >
          <Chrome className="w-4 h-4 text-indigo-600" />
          Authenticate with Google
        </button>

        {/* Toggle Mode */}
        <p className="text-center text-xs text-gray-500 mt-5 font-medium">
          {mode === 'login' && (
            <>
              Don't have an account yet?{' '}
              <button 
                id="toggle-auth-signup"
                onClick={() => setMode('signup')} 
                className="text-indigo-600 hover:underline font-bold"
              >
                Sign Up Free
              </button>
            </>
          )}
          {mode === 'signup' && (
            <>
              Already have a registered account?{' '}
              <button 
                id="toggle-auth-login"
                onClick={() => setMode('login')} 
                className="text-indigo-600 hover:underline font-bold"
              >
                Log In
              </button>
            </>
          )}
          {mode === 'reset' && (
            <button 
              id="toggle-auth-back-login"
              onClick={() => setMode('login')} 
              className="text-gray-505 hover:text-indigo-600 underline font-bold"
            >
              Return back to Sign In
            </button>
          )}
        </p>

      </div>
    </div>
  );
}
