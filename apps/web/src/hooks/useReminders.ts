'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface Reminder {
  id: string;
  type: 'LICENSE' | 'RC' | 'INSURANCE' | 'PUC';
  expiryDate: string;
  docNumber: string | null;
  vehicle: {
    id: string;
    make: string | null;
    model: string | null;
    regNumber: string;
  };
}

export function useReminders() {
  const { token } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Reminder[]>('/dashboard/reminders', token);
      setReminders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load reminders');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { reminders, loading, error, refresh };
}
