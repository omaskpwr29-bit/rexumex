'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signupAction } from '../login/actions';
import { KeyRound, Mail, Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Nav } from '@/components/layout/Nav';

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsLoading(true);

    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const res = await signupAction(null, formData);

    if (res?.error) {
      setError(res.error);
      setIsLoading(false);
    } else {
      setSuccess(true);
      setIsLoading(false);
      setTimeout(() => {
        router.push('/upload');
        router.refresh();
      }, 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#f8fafc_0%,_#ffffff_100%)] flex flex-col font-body">
      <Nav />
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-line rounded-[24px] p-8 shadow-xl shadow-sky/5 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -top-12 -left-12 w-24 h-24 bg-sky/5 rounded-full blur-xl"></div>
          <div className="absolute -bottom-12 -right-12 w-24 h-24 bg-sky/5 rounded-full blur-xl"></div>

          {/* Heading */}
          <div className="text-center mb-8 relative">
            <div className="w-12 h-12 bg-sky/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <KeyRound size={22} className="text-sky" />
            </div>
            <h1 className="font-display text-3xl font-bold text-ink mb-2">Create Account</h1>
            <p className="text-ink-soft">Get started with RexumeX today</p>
          </div>

          {/* Alert messages */}
          {error && (
            <div className="mb-6 bg-danger/5 border border-danger/10 text-danger p-4 rounded-xl flex items-start gap-3">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl flex items-start gap-3">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Account created successfully!</p>
                <p className="text-xs mt-1">Redirecting you to dashboard...</p>
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  disabled={success}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors disabled:opacity-55"
                />
                <Mail size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={success}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors disabled:opacity-55"
                />
                <KeyRound size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-ink-soft">Confirm Password</label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={success}
                  className="w-full pl-11 pr-4 py-3 rounded-lg border border-line bg-surface text-ink placeholder:text-slate-400 focus:outline-none focus:border-sky focus:ring-1 focus:ring-sky/30 transition-colors disabled:opacity-55"
                />
                <KeyRound size={18} className="absolute left-4 top-3.5 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || success}
              className="w-full bg-sky text-white py-3 px-4 rounded-xl font-bold hover:bg-sky-deep transition-all shadow-md shadow-sky/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <>
                  <Sparkles size={18} />
                  Sign Up
                </>
              )}
            </button>
          </form>

          {/* Footer Link */}
          <div className="text-center mt-6 pt-6 border-t border-line">
            <p className="text-sm text-ink-soft">
              Already have an account?{' '}
              <Link href="/login" className="text-sky hover:underline font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
