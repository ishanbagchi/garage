'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export type HealthScore = 'green' | 'amber' | 'red';

interface HealthEntry {
  vehicleId: string;
  score: HealthScore;
}

export function useVehicleHealth() {
  const { token } = useAuth();
  const [health, setHealth] = useState<Record<string, HealthScore>>({});

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<HealthEntry[]>('/vehicles/health', token);
      const map: Record<string, HealthScore> = {};
      for (const e of data) map[e.vehicleId] = e.score;
      setHealth(map);
    } catch {
      // non-critical — silently fail, cards just show no badge
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { health };
}
