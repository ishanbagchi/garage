'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useReminders, Reminder } from '@/hooks/useReminders';
import { ReminderCard } from '@/components/ReminderCard';

function getDaysLeft(expiryDate: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  return Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function Section({ title, items }: { title: string; items: Reminder[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 className="font-body text-xs font-medium text-chrome-silver uppercase tracking-widest mb-3">
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((r) => (
          <ReminderCard key={r.id} reminder={r} />
        ))}
      </div>
    </div>
  );
}

export default function RemindersPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { reminders, loading } = useReminders();

  useEffect(() => {
    if (!authLoading && !user) router.replace('/login');
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <span className="font-display font-bold text-2xl text-chrome-silver tracking-tight animate-pulse">
          GARAGE
        </span>
      </div>
    );
  }

  const overdue = reminders.filter((r) => getDaysLeft(r.expiryDate) < 0);
  const critical = reminders.filter((r) => { const d = getDaysLeft(r.expiryDate); return d >= 0 && d <= 3; });
  const soon = reminders.filter((r) => { const d = getDaysLeft(r.expiryDate); return d > 3 && d <= 15; });
  const upcoming = reminders.filter((r) => getDaysLeft(r.expiryDate) > 15);

  const isEmpty = reminders.length === 0;

  return (
    <main className="w-full max-w-5xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h2 className="font-display font-bold text-3xl text-tarmac tracking-tight">
            Renewals
          </h2>
          {!loading && (
            <p className="font-body text-chrome-silver text-sm mt-1">
              {isEmpty
                ? 'No documents expiring in the next 30 days'
                : `${reminders.length} document${reminders.length !== 1 ? 's' : ''} expiring within 30 days`}
            </p>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white border border-chrome-silver/40 rounded-[10px] p-4 h-24 animate-pulse" />
            ))}
          </div>
        ) : isEmpty ? (
          <div className="border-2 border-dashed border-chrome-silver/40 rounded-[10px] flex flex-col items-center justify-center py-20 gap-2">
            <p className="font-body text-chrome-silver text-sm">All clear — nothing expiring soon</p>
            <Link href="/garage" className="font-body text-sm text-indicator-amber hover:underline mt-1">
              Back to vehicles
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            <Section title="Overdue" items={overdue} />
            <Section title="Critical — 3 days or less" items={critical} />
            <Section title="Soon — within 15 days" items={soon} />
            <Section title="Upcoming — within 30 days" items={upcoming} />
          </div>
        )}
    </main>
  );
}
