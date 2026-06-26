'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Vehicle, VehicleInput } from '@/hooks/useVehicles';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'CNG', 'Hybrid'];

interface VehicleFormModalProps {
  vehicle?: Vehicle | null;
  onSave: (input: VehicleInput) => Promise<unknown>;
  onClose: () => void;
}

export function VehicleFormModal({ vehicle, onSave, onClose }: VehicleFormModalProps) {
  const [regNumber, setRegNumber] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (vehicle) {
      setRegNumber(vehicle.regNumber);
      setMake(vehicle.make ?? '');
      setModel(vehicle.model ?? '');
      setYear(vehicle.year?.toString() ?? '');
      setFuelType(vehicle.fuelType ?? '');
    }
  }, [vehicle]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({
        regNumber: regNumber.toUpperCase().trim(),
        make: make.trim() || undefined,
        model: model.trim() || undefined,
        year: year ? parseInt(year, 10) : undefined,
        fuelType: fuelType || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vehicle');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-tarmac/60 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-[10px] border border-chrome-silver/40 w-full max-w-md">
        <div className="px-6 py-4 border-b border-chrome-silver/20 flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-tarmac tracking-tight">
            {vehicle ? 'Edit vehicle' : 'Add vehicle'}
          </h2>
          <button
            onClick={onClose}
            className="text-chrome-silver hover:text-tarmac text-xl leading-none transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
              Registration number <span className="text-brake-rust">*</span>
            </label>
            <input
              type="text"
              value={regNumber}
              onChange={(e) => setRegNumber(e.target.value.toUpperCase())}
              placeholder="MH 12 AB 4567"
              required
              className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular uppercase tracking-widest focus:outline-none focus:border-tarmac"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">Make</label>
              <input
                type="text"
                value={make}
                onChange={(e) => setMake(e.target.value)}
                placeholder="Maruti, Honda…"
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">Model</label>
              <input
                type="text"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Swift, City…"
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">Year</label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                placeholder="2020"
                min={1980}
                max={new Date().getFullYear() + 1}
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular focus:outline-none focus:border-tarmac"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">Fuel type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
              >
                <option value="">Select…</option>
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="text-brake-rust text-sm font-body">{error}</p>}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-chrome-silver text-tarmac font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-workshop-ash transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indicator-amber text-white font-body font-medium text-sm py-2.5 rounded-[8px] hover:bg-[#c47a19] disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : vehicle ? 'Save changes' : 'Add vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
