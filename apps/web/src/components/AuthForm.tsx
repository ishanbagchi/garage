'use client';

import { useState, FormEvent } from 'react';

interface AuthFormProps {
  mode: 'login' | 'signup';
  onSubmit: (email: string, password: string, name?: string) => Promise<void>;
  error?: string | null;
  loading?: boolean;
}

export function AuthForm({ mode, onSubmit, error, loading }: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    await onSubmit(email, password, mode === 'signup' ? name : undefined);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {mode === 'signup' && (
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
            Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
          />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
          Email
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          required
          className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          minLength={8}
          className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
        />
      </div>

      {error && (
        <p className="text-brake-rust text-sm font-body">{error}</p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-1 bg-indicator-amber text-white font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-[#c47a19] disabled:opacity-50 transition-colors"
      >
        {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
      </button>
    </form>
  );
}
