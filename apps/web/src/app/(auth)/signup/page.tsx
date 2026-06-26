'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { AuthForm } from '@/components/AuthForm';

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(email: string, password: string, name?: string) {
    setError(null);
    setLoading(true);
    try {
      await signup(email, password, name);
      router.push('/garage');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign up failed');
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
        <p className="font-body text-chrome-silver text-sm mb-8">Create your account</p>

        <div className="bg-white border border-chrome-silver/40 rounded-[10px] p-6">
          <AuthForm mode="signup" onSubmit={handleSubmit} error={error} loading={loading} />
        </div>

        <p className="mt-4 text-center font-body text-sm text-chrome-silver">
          Already have an account?{' '}
          <Link href="/login" className="text-tarmac font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
