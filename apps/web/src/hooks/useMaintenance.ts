'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface MaintenanceEntry {
  id: string;
  vehicleId: string;
  date: string;
  odometer: number;
  type: string;
  cost: string;
  notes: string | null;
}

export interface MaintenanceInput {
  date: string;
  odometer: number;
  type: string;
  cost: number;
  notes?: string;
}

export function useMaintenance(vehicleId: string) {
  const { token } = useAuth();
  const [entries, setEntries] = useState<MaintenanceEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!token) return;
    const data = await api.get<MaintenanceEntry[]>(`/vehicles/${vehicleId}/maintenance`, token);
    setEntries(data);
    setLoading(false);
  }, [token, vehicleId]);

  useEffect(() => { refresh(); }, [refresh]);

  const create = async (input: MaintenanceInput): Promise<MaintenanceEntry> => {
    const entry = await api.post<MaintenanceEntry>(`/vehicles/${vehicleId}/maintenance`, input, token!);
    setEntries((prev) => [...prev, entry].sort((a, b) => b.date.localeCompare(a.date)));
    return entry;
  };

  const update = async (id: string, input: Partial<MaintenanceInput>): Promise<MaintenanceEntry> => {
    const entry = await api.patch<MaintenanceEntry>(`/maintenance/${id}`, input, token!);
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? entry : e)).sort((a, b) => b.date.localeCompare(a.date)),
    );
    return entry;
  };

  const remove = async (id: string): Promise<void> => {
    await api.delete(`/maintenance/${id}`, token!);
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return { entries, loading, create, update, remove };
}
