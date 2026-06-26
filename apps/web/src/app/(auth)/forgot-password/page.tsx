'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <h1 className="font-display font-bold text-4xl text-tarmac tracking-tight mb-1">
          GARAGE
        </h1>
        <p className="font-body text-chrome-silver text-sm mb-8">Reset your password</p>

        <div className="bg-white border border-chrome-silver/40 rounded-[10px] p-6">
          {sent ? (
            <div className="text-center py-2">
              <p className="font-body text-tarmac text-sm font-medium mb-1">Check your inbox</p>
              <p className="font-body text-chrome-silver text-sm">
                If an account exists for <span className="text-tarmac">{email}</span>, we've sent a reset link.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoFocus
                  placeholder="you@example.com"
                  className="border border-chrome-silver rounded-[8px] px-3 py-2.5 text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
                />
              </div>

              {error && <p className="text-brake-rust text-sm">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="bg-tarmac text-white font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-tarmac/90 disabled:opacity-50 transition-colors"
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          )}
        </div>

        <p className="mt-4 text-center font-body text-sm text-chrome-silver">
          <Link href="/login" className="text-tarmac font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
