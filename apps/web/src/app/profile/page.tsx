'use client';

import { useEffect, useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { GarageHeader } from '@/components/GarageHeader';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-chrome-silver/40 rounded-[10px] p-6">
      <h3 className="font-display font-bold text-lg text-tarmac tracking-tight mb-5">{title}</h3>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

const inputClass =
  'border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac';

export default function ProfilePage() {
  const { user, token, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();

  // Name form
  const [name, setName] = useState('');
  const [nameLoading, setNameLoading] = useState(false);
  const [nameSuccess, setNameSuccess] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  // Password form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) setName(user.name ?? '');
  }, [user]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-display font-bold text-2xl text-chrome-silver tracking-tight animate-pulse">
          GARAGE
        </span>
      </div>
    );
  }

  async function handleNameSave(e: FormEvent) {
    e.preventDefault();
    setNameError(null);
    setNameSuccess(false);
    setNameLoading(true);
    try {
      const updated = await api.patch<{ id: string; email: string; name: string | null }>(
        '/auth/profile',
        { name: name.trim() },
        token!,
      );
      updateUser({ name: updated.name });
      setNameSuccess(true);
    } catch (err) {
      setNameError(err instanceof Error ? err.message : 'Failed to update name');
    } finally {
      setNameLoading(false);
    }
  }

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setPasswordLoading(true);
    try {
      await api.patch('/auth/change-password', { currentPassword, newPassword }, token!);
      setPasswordSuccess(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setPasswordLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <GarageHeader />

      <main className="max-w-xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="font-display font-bold text-3xl text-tarmac tracking-tight">Profile</h2>
          <p className="font-body text-chrome-silver text-sm mt-1">{user.email}</p>
        </div>

        <div className="flex flex-col gap-6">
          {/* Name */}
          <Section title="Display name">
            <form onSubmit={handleNameSave} className="flex flex-col gap-4">
              <Field label="Name">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setNameSuccess(false); }}
                  placeholder="Your name"
                  className={inputClass}
                />
              </Field>
              {nameError && <p className="text-sm font-body text-brake-rust">{nameError}</p>}
              {nameSuccess && <p className="text-sm font-body text-coolant-teal">Name updated.</p>}
              <div>
                <button
                  type="submit"
                  disabled={nameLoading}
                  className="bg-indicator-amber text-white font-body font-medium text-sm px-5 py-2.5 rounded-[8px] hover:bg-[#c47a19] transition-colors disabled:opacity-50"
                >
                  {nameLoading ? 'Saving…' : 'Save name'}
                </button>
              </div>
            </form>
          </Section>

          {/* Password */}
          <Section title="Change password">
            <form onSubmit={handlePasswordChange} className="flex flex-col gap-4">
              <Field label="Current password">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => { setCurrentPassword(e.target.value); setPasswordSuccess(false); }}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </Field>
              <Field label="New password">
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => { setNewPassword(e.target.value); setPasswordSuccess(false); }}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </Field>
              <Field label="Confirm new password">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => { setConfirmPassword(e.target.value); setPasswordSuccess(false); }}
                  placeholder="••••••••"
                  className={inputClass}
                />
              </Field>
              {passwordError && <p className="text-sm font-body text-brake-rust">{passwordError}</p>}
              {passwordSuccess && <p className="text-sm font-body text-coolant-teal">Password changed successfully.</p>}
              <div>
                <button
                  type="submit"
                  disabled={passwordLoading}
                  className="bg-indicator-amber text-white font-body font-medium text-sm px-5 py-2.5 rounded-[8px] hover:bg-[#c47a19] transition-colors disabled:opacity-50"
                >
                  {passwordLoading ? 'Updating…' : 'Change password'}
                </button>
              </div>
            </form>
          </Section>
        </div>
      </main>
    </div>
  );
}
