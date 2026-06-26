'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { User, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useReminders } from '@/hooks/useReminders';

export function GarageHeader() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { reminders } = useReminders();

  const hasCritical = reminders.some((r) => {
    const d = Math.ceil((new Date(r.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return d <= 3;
  });

  const isVehicles = pathname === '/garage';
  const isReminders = pathname === '/garage/reminders';

  return (
    <header className="bg-tarmac px-6 py-4 flex items-center justify-between shrink-0">
      <span className="font-display font-bold text-2xl text-white tracking-tight">GARAGE</span>
      <div className="flex items-center gap-6">
        {isVehicles ? (
          <span className="font-body text-sm text-white">Vehicles</span>
        ) : (
          <Link href="/garage" className="font-body text-sm text-chrome-silver hover:text-white transition-colors">
            Vehicles
          </Link>
        )}
        {isReminders ? (
          <span className="font-body text-sm text-white">Reminders</span>
        ) : (
          <Link href="/garage/reminders" className="relative font-body text-sm text-chrome-silver hover:text-white transition-colors">
            Reminders
            {hasCritical && (
              <span className="absolute -top-1 -right-2 w-2 h-2 rounded-full bg-brake-rust" />
            )}
          </Link>
        )}
        <div className="w-px h-4 bg-chrome-silver/30" />
        <Link href="/profile" title={user?.email ?? 'Profile'} className="text-chrome-silver hover:text-white transition-colors">
          <User size={18} />
        </Link>
        <button
          onClick={() => { logout(); router.push('/login'); }}
          title="Sign out"
          className="text-chrome-silver hover:text-white transition-colors"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
