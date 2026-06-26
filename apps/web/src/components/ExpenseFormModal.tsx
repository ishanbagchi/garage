'use client';

import { useState, useEffect, FormEvent } from 'react';
import { ExpenseEntry, ExpenseInput } from '@/hooks/useExpenses';

const CATEGORIES = [
  { value: 'FUEL', label: 'Fuel' },
  { value: 'TOLL', label: 'Toll' },
  { value: 'PARKING', label: 'Parking' },
  { value: 'FINE', label: 'Fine' },
  { value: 'OTHER', label: 'Other' },
];

function toInputDate(iso: string): string {
  return iso.slice(0, 10);
}

interface ExpenseFormModalProps {
  entry?: ExpenseEntry | null;
  onSave: (input: ExpenseInput) => Promise<unknown>;
  onClose: () => void;
}

export function ExpenseFormModal({ entry, onSave, onClose }: ExpenseFormModalProps) {
  const [date, setDate] = useState(toInputDate(new Date().toISOString()));
  const [category, setCategory] = useState('');
  const [amount, setAmount] = useState('');
  const [odometer, setOdometer] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (entry) {
      setDate(toInputDate(entry.date));
      setCategory(entry.category);
      setAmount(entry.amount.toString());
      setOdometer(entry.odometer?.toString() ?? '');
      setNotes(entry.notes ?? '');
    }
  }, [entry]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSave({
        date,
        category,
        amount: parseFloat(amount),
        odometer: odometer ? parseInt(odometer, 10) : undefined,
        notes: notes.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-tarmac/60 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-[10px] border border-chrome-silver/40 w-full max-w-md">
        <div className="px-6 py-4 border-b border-chrome-silver/20 flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-tarmac tracking-tight">
            {entry ? 'Edit expense' : 'Log expense'}
          </h2>
          <button onClick={onClose} className="text-chrome-silver hover:text-tarmac text-xl leading-none transition-colors">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
                Date <span className="text-brake-rust">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                max={new Date().toISOString().slice(0, 10)}
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular focus:outline-none focus:border-tarmac"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
                Category <span className="text-brake-rust">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
              >
                <option value="">Select…</option>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
                Amount (₹) <span className="text-brake-rust">*</span>
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500"
                required
                min={0}
                step="0.01"
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular focus:outline-none focus:border-tarmac"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
                Odometer (km)
              </label>
              <input
                type="number"
                value={odometer}
                onChange={(e) => setOdometer(e.target.value)}
                placeholder="42000"
                min={0}
                className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular focus:outline-none focus:border-tarmac"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. HP Petrol, full tank…"
              rows={3}
              className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac resize-none"
            />
          </div>

          {error && <p className="text-brake-rust text-sm">{error}</p>}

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
              {saving ? 'Saving…' : entry ? 'Save changes' : 'Log expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
