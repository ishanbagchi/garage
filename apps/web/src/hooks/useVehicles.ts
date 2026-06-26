'use client';

import { useState, useEffect, useCallback } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface Vehicle {
  id: string;
  regNumber: string;
  make: string | null;
  model: string | null;
  year: number | null;
  fuelType: string | null;
  ownerName: string | null;
  createdAt: string;
}

export interface VehicleInput {
  regNumber: string;
  make?: string;
  model?: string;
  year?: number;
  fuelType?: string;
}

export function useVehicles() {
  const { token } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!token) return;
    try {
      const data = await api.get<Vehicle[]>('/vehicles', token);
      setVehicles(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vehicles');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createVehicle = async (input: VehicleInput): Promise<Vehicle> => {
    const v = await api.post<Vehicle>('/vehicles', input, token!);
    setVehicles((prev) => [...prev, v]);
    return v;
  };

  const updateVehicle = async (id: string, input: Partial<VehicleInput>): Promise<Vehicle> => {
    const v = await api.patch<Vehicle>(`/vehicles/${id}`, input, token!);
    setVehicles((prev) => prev.map((x) => (x.id === id ? v : x)));
    return v;
  };

  const deleteVehicle = async (id: string): Promise<void> => {
    await api.delete(`/vehicles/${id}`, token!);
    setVehicles((prev) => prev.filter((x) => x.id !== id));
  };

  return { vehicles, loading, error, refresh, createVehicle, updateVehicle, deleteVehicle };
}
