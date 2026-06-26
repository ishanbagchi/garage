'use client';

import { useState, FormEvent, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setDone(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed. The link may have expired.');
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
    return (
      <p className="font-body text-brake-rust text-sm text-center py-2">
        Invalid reset link.{' '}
        <Link href="/forgot-password" className="underline">Request a new one</Link>
      </p>
    );
  }

  return (
    <div className="bg-white border border-chrome-silver/40 rounded-[10px] p-6">
      {done ? (
        <div className="text-center py-2">
          <p className="font-body text-tarmac text-sm font-medium mb-1">Password updated</p>
          <p className="font-body text-chrome-silver text-sm">Redirecting you to sign in…</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
              New password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              minLength={8}
              placeholder="Min. 8 characters"
              className="border border-chrome-silver rounded-[8px] px-3 py-2.5 text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
              Confirm password
            </label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              placeholder="Repeat password"
              className="border border-chrome-silver rounded-[8px] px-3 py-2.5 text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
            />
          </div>

          {error && <p className="text-brake-rust text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="bg-tarmac text-white font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-tarmac/90 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Updating…' : 'Set new password'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display font-bold text-4xl text-tarmac tracking-tight mb-1">
          GARAGE
        </h1>
        <p className="font-body text-chrome-silver text-sm mb-8">Set a new password</p>

        <Suspense fallback={<div className="h-40 bg-chrome-silver/10 rounded-[10px] animate-pulse" />}>
          <ResetPasswordForm />
        </Suspense>

        <p className="mt-4 text-center font-body text-sm text-chrome-silver">
          <Link href="/login" className="text-tarmac font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
