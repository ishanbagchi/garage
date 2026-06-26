'use client';

import { useRef, useState } from 'react';
import { Upload, Loader2, ExternalLink, Pencil, Trash2, IdCard, FileText, ShieldCheck, Wind } from 'lucide-react';
import { Document, ConfirmInput, useDocuments, RcExtractedData, InsuranceExtractedData, LicenseExtractedData } from '@/hooks/useDocuments';
import { OcrConfirmModal } from './OcrConfirmModal';
import { DeleteConfirmModal } from './DeleteConfirmModal';
import { StatusPill } from './StatusPill';

const DOC_TYPES = [
  { value: 'LICENSE', label: 'Driving License' },
  { value: 'RC', label: 'RC' },
  { value: 'INSURANCE', label: 'Insurance' },
  { value: 'PUC', label: 'PUC' },
];

const DOC_LABELS: Record<string, string> = {
  LICENSE: 'Driving License',
  RC: 'Registration Certificate',
  INSURANCE: 'Insurance Policy',
  PUC: 'PUC Certificate',
};

const DOC_ICONS: Record<string, JSX.Element> = {
  LICENSE: <IdCard size={14} className="shrink-0 text-chrome-silver" />,
  RC: <FileText size={14} className="shrink-0 text-chrome-silver" />,
  INSURANCE: <ShieldCheck size={14} className="shrink-0 text-chrome-silver" />,
  PUC: <Wind size={14} className="shrink-0 text-chrome-silver" />,
};

function expiryStatus(expiryDate: string | null): 'valid' | 'due-soon' | 'overdue' | null {
  if (!expiryDate) return null;
  const days = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'overdue';
  if (days <= 30) return 'due-soon';
  return 'valid';
}

function formatDate(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function docSummaryLine(doc: Document): string | null {
  const ed = doc.extractedData;
  if (!ed) return null;
  if (doc.type === 'RC') {
    const rc = ed as RcExtractedData;
    const parts = [rc.make, rc.model, rc.year ? String(rc.year) : null, rc.fuelType].filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : null;
  }
  if (doc.type === 'INSURANCE') {
    const ins = ed as InsuranceExtractedData;
    const parts = [
      doc.issuingAuthority,
      ins.policyType,
      ins.idv != null ? `IDV ₹${ins.idv.toLocaleString('en-IN')}` : null,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : null;
  }
  if (doc.type === 'LICENSE') {
    const lic = ed as LicenseExtractedData;
    const parts = [
      lic.holderName,
      lic.categories?.length ? lic.categories.join(', ') : null,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(' · ') : null;
  }
  return null;
}

interface UploadRowProps {
  onUpload: (file: File, type: string) => Promise<unknown>;
}

function UploadRow({ onUpload }: UploadRowProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedType, setSelectedType] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selectedType) return;
    setUploading(true);
    setError(null);
    try {
      await onUpload(file, selectedType);
      if (fileRef.current) fileRef.current.value = '';
      setSelectedType('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 items-center">
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          className="border border-chrome-silver rounded-[8px] px-3 py-2 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
        >
          <option value="">Select type…</option>
          {DOC_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>

        <input
          ref={fileRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          onClick={() => { if (selectedType) fileRef.current?.click(); }}
          disabled={!selectedType || uploading}
          className="bg-indicator-amber text-white font-body font-medium text-sm px-4 py-2 rounded-[8px] hover:bg-[#c47a19] disabled:opacity-40 transition-colors whitespace-nowrap flex items-center gap-1.5"
        >
          {uploading
            ? <><Loader2 size={14} className="shrink-0 animate-spin" /> Uploading…</>
            : <><Upload size={14} className="shrink-0" /> Upload</>
          }
        </button>
      </div>
      {!selectedType && (
        <p className="font-body text-chrome-silver text-xs">Select a document type first, then choose a file (JPEG, PNG, WebP, or PDF)</p>
      )}
      {error && <p className="font-body text-brake-rust text-xs">{error}</p>}
    </div>
  );
}

interface DocumentRowProps {
  doc: Document;
  onConfirm: () => void;
  onDelete: () => void;
}

function DocumentRow({ doc, onConfirm, onDelete }: DocumentRowProps) {
  const status = expiryStatus(doc.expiryDate);

  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-chrome-silver/20 last:border-0">
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-body font-medium text-tarmac text-sm flex items-center gap-1.5">{DOC_ICONS[doc.type]}{DOC_LABELS[doc.type]}</span>
          {doc.confirmed ? (
            status && <StatusPill status={status} label={status === 'overdue' ? 'Expired' : status === 'due-soon' ? 'Due soon' : 'Valid'} />
          ) : (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-medium bg-chrome-silver/20 text-chrome-silver">
              {doc.ocrStatus === 'pending' ? 'Extracting…' : doc.ocrStatus === 'failed' ? 'Review needed' : 'Unconfirmed'}
            </span>
          )}
        </div>
        {doc.docNumber && (
          <span className="font-data text-xs text-chrome-silver font-tabular">{doc.docNumber}</span>
        )}
        {docSummaryLine(doc) && (
          <span className="font-body text-xs text-chrome-silver">{docSummaryLine(doc)}</span>
        )}
        {doc.expiryDate && (
          <span className="font-data text-xs text-chrome-silver font-tabular">
            Expires {formatDate(doc.expiryDate)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <a
          href={doc.fileUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 font-body text-xs text-chrome-silver hover:text-tarmac transition-colors"
        >
          <ExternalLink size={11} className="shrink-0" /> View
        </a>
        {!doc.confirmed && (
          <button
            onClick={onConfirm}
            className="flex items-center gap-1 font-body text-xs text-indicator-amber hover:text-[#c47a19] font-medium transition-colors"
          >
            <Pencil size={11} className="shrink-0" /> {doc.ocrStatus === 'done' ? 'Review' : 'Fill in'}
          </button>
        )}
        {doc.confirmed && (
          <button
            onClick={onConfirm}
            className="flex items-center gap-1 font-body text-xs text-chrome-silver hover:text-tarmac transition-colors"
          >
            <Pencil size={11} className="shrink-0" /> Edit
          </button>
        )}
        <button
          onClick={onDelete}
          className="flex items-center gap-1 font-body text-xs text-chrome-silver hover:text-brake-rust transition-colors"
        >
          <Trash2 size={11} className="shrink-0" /> Delete
        </button>
      </div>
    </div>
  );
}

interface DocumentSectionProps {
  vehicleId: string;
  onVehicleUpdate?: () => void;
}

export function DocumentSection({ vehicleId, onVehicleUpdate }: DocumentSectionProps) {
  const { documents, loading, upload, confirm, remove } = useDocuments(vehicleId);
  const [confirmingDoc, setConfirmingDoc] = useState<Document | null>(null);
  const [deletingDoc, setDeletingDoc] = useState<Document | null>(null);

  async function handleConfirm(input: ConfirmInput) {
    if (!confirmingDoc) return;
    await confirm(confirmingDoc.id, input);
    if (confirmingDoc.type === 'RC' && onVehicleUpdate) {
      onVehicleUpdate();
    }
  }

  return (
    <section>
      <h3 className="font-display font-bold text-xl text-tarmac tracking-tight mb-4">Documents</h3>

      <UploadRow onUpload={upload} />

      <div className="mt-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-12 bg-chrome-silver/10 rounded-[8px] animate-pulse" />
            ))}
          </div>
        ) : documents.length === 0 ? (
          <p className="font-body text-chrome-silver text-sm mt-3">No documents uploaded yet.</p>
        ) : (
          <div>
            {documents.map((doc) => (
              <DocumentRow
                key={doc.id}
                doc={doc}
                onConfirm={() => setConfirmingDoc(doc)}
                onDelete={() => setDeletingDoc(doc)}
              />
            ))}
          </div>
        )}
      </div>

      {confirmingDoc && (
        <OcrConfirmModal
          document={confirmingDoc}
          onConfirm={handleConfirm}
          onClose={() => setConfirmingDoc(null)}
        />
      )}

      {deletingDoc && (
        <DeleteConfirmModal
          title="Delete document"
          description={`Remove this ${DOC_LABELS[deletingDoc.type]}? This cannot be undone.`}
          onConfirm={() => remove(deletingDoc.id)}
          onClose={() => setDeletingDoc(null)}
        />
      )}
    </section>
  );
}
