'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Calendar, Tag, Fuel, Landmark, ParkingCircle, AlertCircle, MoreHorizontal } from 'lucide-react';
import { useExpenses, ExpenseEntry } from '@/hooks/useExpenses';
import { ExpenseFormModal } from './ExpenseFormModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';

const CATEGORY_LABELS: Record<string, string> = {
  FUEL: 'Fuel',
  TOLL: 'Toll',
  PARKING: 'Parking',
  FINE: 'Fine',
  OTHER: 'Other',
};

const CATEGORY_ICONS: Record<string, JSX.Element> = {
  FUEL: <Fuel size={13} className="shrink-0 text-chrome-silver" />,
  TOLL: <Landmark size={13} className="shrink-0 text-chrome-silver" />,
  PARKING: <ParkingCircle size={13} className="shrink-0 text-chrome-silver" />,
  FINE: <AlertCircle size={13} className="shrink-0 text-chrome-silver" />,
  OTHER: <MoreHorizontal size={13} className="shrink-0 text-chrome-silver" />,
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatAmount(amount: string) {
  return '₹' + parseFloat(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

interface ExpenseRowProps {
  entry: ExpenseEntry;
  isLast: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function ExpenseRow({ entry, isLast, onEdit, onDelete }: ExpenseRowProps) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-coolant-teal shrink-0 mt-1" />
        {!isLast && <div className="w-px flex-1 bg-chrome-silver/30 mt-1" />}
      </div>

      <div className={`flex-1 ${isLast ? '' : 'pb-6'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-body font-medium text-tarmac text-sm flex items-center gap-1.5">
              {CATEGORY_ICONS[entry.category]}
              {CATEGORY_LABELS[entry.category] ?? entry.category}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-data text-xs text-chrome-silver font-tabular">
                {formatDate(entry.date)}
              </span>
              {entry.odometer != null && (
                <>
                  <span className="text-chrome-silver/40 text-xs">·</span>
                  <span className="font-data text-xs text-chrome-silver font-tabular">
                    {entry.odometer.toLocaleString('en-IN')} km
                  </span>
                </>
              )}
            </div>
            {entry.notes && (
              <p className="font-body text-chrome-silver text-xs mt-1 leading-relaxed">
                {entry.notes}
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="font-data font-medium text-tarmac text-sm font-tabular">
              {formatAmount(entry.amount)}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={onEdit}
                className="flex items-center gap-1 font-body text-xs text-chrome-silver hover:text-tarmac transition-colors"
              >
                <Pencil size={11} className="shrink-0" /> Edit
              </button>
              <button
                onClick={onDelete}
                className="flex items-center gap-1 font-body text-xs text-chrome-silver hover:text-brake-rust transition-colors"
              >
                <Trash2 size={11} className="shrink-0" /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ExpenseStatsCard({ entries }: { entries: ExpenseEntry[] }) {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();
  const lastMonthDate = new Date(thisYear, thisMonth - 1, 1);

  const totalSpend = entries.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const thisMonthSpend = entries
    .filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear;
    })
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const lastMonthSpend = entries
    .filter((e) => {
      const d = new Date(e.date);
      return d.getMonth() === lastMonthDate.getMonth() && d.getFullYear() === lastMonthDate.getFullYear();
    })
    .reduce((sum, e) => sum + parseFloat(e.amount), 0);

  const byCategory = Object.entries(
    entries.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + parseFloat(e.amount);
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="bg-workshop-ash/50 border border-chrome-silver/20 rounded-[10px] p-5 flex flex-col gap-4">
      <h4 className="font-display font-bold text-base text-tarmac tracking-tight">Summary</h4>

      <StatRow label="Total spent" value={formatAmount(totalSpend.toString())} />
      <StatRow label="This month" value={formatAmount(thisMonthSpend.toString())} icon={<Calendar size={11} className="shrink-0" />} />
      <StatRow label="Last month" value={formatAmount(lastMonthSpend.toString())} icon={<Calendar size={11} className="shrink-0" />} />

      {byCategory.length > 0 && (
        <div className="pt-3 border-t border-chrome-silver/20 flex flex-col gap-2">
          <span className="font-body text-xs text-chrome-silver uppercase tracking-wide flex items-center gap-1"><Tag size={11} className="shrink-0" /> By category</span>
          {byCategory.map(([cat, amount]) => (
            <div key={cat} className="flex items-center justify-between">
              <span className="font-body text-xs text-tarmac flex items-center gap-1">{CATEGORY_ICONS[cat]}{CATEGORY_LABELS[cat] ?? cat}</span>
              <span className="font-data text-xs text-chrome-silver font-tabular">
                {formatAmount(amount.toString())}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatRow({ label, value, icon }: { label: string; value: string; icon?: JSX.Element }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-body text-xs text-chrome-silver flex items-center gap-1">{icon}{label}</span>
      <span className="font-data text-sm font-medium text-tarmac font-tabular">{value}</span>
    </div>
  );
}

interface ExpenseSectionProps {
  vehicleId: string;
}

export function ExpenseSection({ vehicleId }: ExpenseSectionProps) {
  const { entries, loading, create, update, remove } = useExpenses(vehicleId);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ExpenseEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<ExpenseEntry | null>(null);

  const totalSpend = entries.reduce((sum, e) => sum + parseFloat(e.amount), 0);

  return (
    <section className="flex gap-6 items-start">
      {/* Timeline */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-xl text-tarmac tracking-tight">
              Expenses
            </h3>
            {entries.length > 0 && (
              <p className="font-body text-chrome-silver text-xs mt-0.5">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'} ·{' '}
                <span className="font-data font-tabular">{formatAmount(totalSpend.toString())}</span> total
              </p>
            )}
          </div>
          <button
            onClick={() => { setEditingEntry(null); setShowForm(true); }}
            className="bg-coolant-teal text-white font-body font-medium text-sm px-4 py-2 rounded-[8px] hover:bg-[#256b5b] transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <Plus size={14} className="shrink-0" /> Log expense
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-14 bg-chrome-silver/10 rounded-[8px] animate-pulse" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <p className="font-body text-chrome-silver text-sm">No expenses logged yet.</p>
        ) : (
          <div>
            {entries.map((entry, i) => (
              <ExpenseRow
                key={entry.id}
                entry={entry}
                isLast={i === entries.length - 1}
                onEdit={() => { setEditingEntry(entry); setShowForm(true); }}
                onDelete={() => setDeletingEntry(entry)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Stats card — hidden on mobile */}
      {!loading && entries.length > 0 && (
        <div className="hidden md:block w-52 shrink-0">
          <ExpenseStatsCard entries={entries} />
        </div>
      )}

      {showForm && (
        <ExpenseFormModal
          entry={editingEntry}
          onSave={editingEntry
            ? (input) => update(editingEntry.id, input)
            : create
          }
          onClose={() => { setShowForm(false); setEditingEntry(null); }}
        />
      )}

      {deletingEntry && (
        <DeleteConfirmModal
          title="Delete expense"
          description={`Remove this ${CATEGORY_LABELS[deletingEntry.category] ?? deletingEntry.category} entry from ${formatDate(deletingEntry.date)}?`}
          onConfirm={() => remove(deletingEntry.id)}
          onClose={() => setDeletingEntry(null)}
        />
      )}
    </section>
  );
}
