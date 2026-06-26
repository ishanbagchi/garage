'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface ExpenseEntry {
  id: string;
  vehicleId: string;
  date: string;
  category: string;
  amount: string;
  odometer: number | null;
  notes: string | null;
}

export interface ExpenseInput {
  date: string;
  category: string;
  amount: number;
  odometer?: number;
  notes?: string;
}

export function useExpenses(vehicleId: string) {
  const { token } = useAuth();
  const [entries, setEntries] = useState<ExpenseEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!token) return;
    const data = await api.get<ExpenseEntry[]>(`/vehicles/${vehicleId}/expenses`, token);
    setEntries(data);
    setLoading(false);
  }, [token, vehicleId]);

  useEffect(() => { refresh(); }, [refresh]);

  const create = async (input: ExpenseInput): Promise<ExpenseEntry> => {
    const entry = await api.post<ExpenseEntry>(`/vehicles/${vehicleId}/expenses`, input, token!);
    setEntries((prev) => [...prev, entry].sort((a, b) => b.date.localeCompare(a.date)));
    return entry;
  };

  const update = async (id: string, input: Partial<ExpenseInput>): Promise<ExpenseEntry> => {
    const entry = await api.patch<ExpenseEntry>(`/expenses/${id}`, input, token!);
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? entry : e)).sort((a, b) => b.date.localeCompare(a.date)),
    );
    return entry;
  };

  const remove = async (id: string): Promise<void> => {
    await api.delete(`/expenses/${id}`, token!);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return { entries, loading, create, update, remove };
}
