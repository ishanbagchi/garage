'use client';

import { useState } from 'react';
import { Plus, Pencil, Trash2, Clock, Repeat } from 'lucide-react';
import { useMaintenance, MaintenanceEntry } from '@/hooks/useMaintenance';
import { MaintenanceFormModal } from './MaintenanceFormModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function formatCost(cost: string) {
  return '₹' + parseFloat(cost).toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

interface TimelineEntryProps {
  entry: MaintenanceEntry;
  isLast: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function TimelineEntry({ entry, isLast, onEdit, onDelete }: TimelineEntryProps) {
  return (
    <div className="flex gap-4">
      {/* Timeline spine */}
      <div className="flex flex-col items-center">
        <div className="w-2.5 h-2.5 rounded-full bg-indicator-amber shrink-0 mt-1" />
        {!isLast && <div className="w-px flex-1 bg-chrome-silver/30 mt-1" />}
      </div>

      {/* Content */}
      <div className={`flex-1 ${isLast ? '' : 'pb-6'}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <span className="font-body font-medium text-tarmac text-sm">{entry.type}</span>
            <div className="flex items-center gap-2">
              <span className="font-data text-xs text-chrome-silver font-tabular">
                {formatDate(entry.date)}
              </span>
              <span className="text-chrome-silver/40 text-xs">·</span>
              <span className="font-data text-xs text-chrome-silver font-tabular">
                {entry.odometer.toLocaleString('en-IN')} km
              </span>
            </div>
            {entry.notes && (
              <p className="font-body text-chrome-silver text-xs mt-1 leading-relaxed">
                {entry.notes}
              </p>
            )}
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="font-data font-medium text-tarmac text-sm font-tabular">
              {formatCost(entry.cost)}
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

function MaintenanceStatsCard({ entries }: { entries: MaintenanceEntry[] }) {
  const totalSpend = entries.reduce((sum, e) => sum + parseFloat(e.cost), 0);
  const avgCost = entries.length > 0 ? totalSpend / entries.length : 0;

  const typeCounts = entries.reduce<Record<string, number>>((acc, e) => {
    acc[e.type] = (acc[e.type] ?? 0) + 1;
    return acc;
  }, {});
  const mostCommon = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0];

  const last = entries[0];

  return (
    <div className="bg-workshop-ash/50 border border-chrome-silver/20 rounded-[10px] p-5 flex flex-col gap-4">
      <h4 className="font-display font-bold text-base text-tarmac tracking-tight">Summary</h4>

      <StatRow label="Total spent" value={formatCost(totalSpend.toString())} />
      <StatRow label="Avg per service" value={formatCost(avgCost.toString())} />
      <StatRow label="Services logged" value={entries.length.toString()} plain />

      {last && (
        <div className="pt-3 border-t border-chrome-silver/20 flex flex-col gap-1">
          <span className="font-body text-xs text-chrome-silver uppercase tracking-wide flex items-center gap-1"><Clock size={11} className="shrink-0" /> Last service</span>
          <span className="font-body text-sm text-tarmac font-medium">{last.type}</span>
          <span className="font-data text-xs text-chrome-silver font-tabular">
            {formatDate(last.date)} · {last.odometer.toLocaleString('en-IN')} km
          </span>
        </div>
      )}

      {mostCommon && (
        <div className="pt-3 border-t border-chrome-silver/20 flex flex-col gap-1">
          <span className="font-body text-xs text-chrome-silver uppercase tracking-wide flex items-center gap-1"><Repeat size={11} className="shrink-0" /> Most common</span>
          <span className="font-body text-sm text-tarmac font-medium">{mostCommon}</span>
          <span className="font-data text-xs text-chrome-silver font-tabular">
            {typeCounts[mostCommon]}× logged
          </span>
        </div>
      )}
    </div>
  );
}

function StatRow({ label, value, plain }: { label: string; value: string; plain?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-body text-xs text-chrome-silver">{label}</span>
      <span className={`text-sm font-medium text-tarmac ${plain ? 'font-body' : 'font-data font-tabular'}`}>
        {value}
      </span>
    </div>
  );
}

interface MaintenanceSectionProps {
  vehicleId: string;
}

export function MaintenanceSection({ vehicleId }: MaintenanceSectionProps) {
  const { entries, loading, create, update, remove } = useMaintenance(vehicleId);
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<MaintenanceEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<MaintenanceEntry | null>(null);

  const totalSpend = entries.reduce((sum, e) => sum + parseFloat(e.cost), 0);

  return (
    <section className="flex gap-6 items-start">
      {/* Timeline */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-xl text-tarmac tracking-tight">
              Maintenance log
            </h3>
            {entries.length > 0 && (
              <p className="font-body text-chrome-silver text-xs mt-0.5">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'} ·{' '}
                <span className="font-data font-tabular">{formatCost(totalSpend.toString())}</span> total
              </p>
            )}
          </div>
          <button
            onClick={() => { setEditingEntry(null); setShowForm(true); }}
            className="bg-indicator-amber text-white font-body font-medium text-sm px-4 py-2 rounded-[8px] hover:bg-[#c47a19] transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <Plus size={14} className="shrink-0" /> Log service
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-14 bg-chrome-silver/10 rounded-[8px] animate-pulse" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <p className="font-body text-chrome-silver text-sm">No service entries yet.</p>
        ) : (
          <div>
            {entries.map((entry, i) => (
              <TimelineEntry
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

      {/* Stats card — hidden on mobile, shown on md+ */}
      {!loading && entries.length > 0 && (
        <div className="hidden md:block w-52 shrink-0">
          <MaintenanceStatsCard entries={entries} />
        </div>
      )}

      {showForm && (
        <MaintenanceFormModal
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
          title="Delete entry"
          description={`Remove this ${deletingEntry.type} entry from ${formatDate(deletingEntry.date)}?`}
          onConfirm={() => remove(deletingEntry.id)}
          onClose={() => setDeletingEntry(null)}
        />
      )}
    </section>
  );
}
