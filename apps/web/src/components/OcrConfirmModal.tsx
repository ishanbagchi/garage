'use client';

import { useState, useEffect, FormEvent } from 'react';
import { Document, ConfirmInput, RcExtractedData, InsuranceExtractedData, LicenseExtractedData } from '@/hooks/useDocuments';
import { StatusPill } from './StatusPill';

const DOC_LABELS: Record<Document['type'], string> = {
  LICENSE: 'Driving License',
  RC: 'Registration Certificate',
  INSURANCE: 'Insurance Policy',
  PUC: 'PUC Certificate',
};

function toInputDate(iso: string | null | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

function expiryStatus(expiryDate: string): 'valid' | 'due-soon' | 'overdue' {
  const days = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / 86400000);
  if (days < 0) return 'overdue';
  if (days <= 30) return 'due-soon';
  return 'valid';
}

interface OcrConfirmModalProps {
  document: Document;
  onConfirm: (input: ConfirmInput) => Promise<void>;
  onClose: () => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-chrome-silver uppercase tracking-wide">{label}</label>
      {children}
    </div>
  );
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
    />
  );
}

function DateInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-data text-sm font-tabular focus:outline-none focus:border-tarmac"
    />
  );
}

export function OcrConfirmModal({ document, onConfirm, onClose }: OcrConfirmModalProps) {
  const [docNumber, setDocNumber] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [issuingAuthority, setIssuingAuthority] = useState('');

  // RC-specific
  const [ownerName, setOwnerName] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [chassisNumber, setChassisNumber] = useState('');
  const [engineNumber, setEngineNumber] = useState('');
  const [vehicleClass, setVehicleClass] = useState('');

  // Insurance-specific
  const [policyType, setPolicyType] = useState('');
  const [idv, setIdv] = useState('');
  const [ncb, setNcb] = useState('');

  // License-specific
  const [holderName, setHolderName] = useState('');
  const [categories, setCategories] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDocNumber(document.docNumber ?? '');
    setIssueDate(toInputDate(document.issueDate));
    setExpiryDate(toInputDate(document.expiryDate));
    setIssuingAuthority(document.issuingAuthority ?? '');

    const ed = document.extractedData;
    if (document.type === 'RC' && ed) {
      const rc = ed as RcExtractedData;
      setOwnerName(rc.ownerName ?? '');
      setMake(rc.make ?? '');
      setModel(rc.model ?? '');
      setYear(rc.year != null ? String(rc.year) : '');
      setFuelType(rc.fuelType ?? '');
      setChassisNumber(rc.chassisNumber ?? '');
      setEngineNumber(rc.engineNumber ?? '');
      setVehicleClass(rc.vehicleClass ?? '');
    }
    if (document.type === 'INSURANCE' && ed) {
      const ins = ed as InsuranceExtractedData;
      setPolicyType(ins.policyType ?? '');
      setIdv(ins.idv != null ? String(ins.idv) : '');
      setNcb(ins.ncb ?? '');
    }
    if (document.type === 'LICENSE' && ed) {
      const lic = ed as LicenseExtractedData;
      setHolderName(lic.holderName ?? '');
      setCategories(lic.categories?.join(', ') ?? '');
    }
  }, [document]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const input: ConfirmInput = {
        docNumber: docNumber || undefined,
        issueDate: issueDate || undefined,
        expiryDate: expiryDate || undefined,
        issuingAuthority: issuingAuthority || undefined,
      };

      if (document.type === 'RC') {
        input.vehicleOwnerName = ownerName || undefined;
        input.vehicleMake = make || undefined;
        input.vehicleModel = model || undefined;
        input.vehicleYear = year ? parseInt(year, 10) : undefined;
        input.vehicleFuelType = fuelType || undefined;
        input.extractedData = {
          ownerName: ownerName || null,
          make: make || null,
          model: model || null,
          year: year ? parseInt(year, 10) : null,
          fuelType: fuelType || null,
          chassisNumber: chassisNumber || null,
          engineNumber: engineNumber || null,
          vehicleClass: vehicleClass || null,
        };
      }

      if (document.type === 'INSURANCE') {
        input.extractedData = {
          policyType: policyType || null,
          idv: idv ? parseFloat(idv) : null,
          ncb: ncb || null,
        };
      }

      if (document.type === 'LICENSE') {
        input.extractedData = {
          holderName: holderName || null,
          categories: categories ? categories.split(',').map((c) => c.trim()).filter(Boolean) : null,
        };
      }

      await onConfirm(input);
      onClose();
    } catch {
      setError('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const status = (expiryDate || document.expiryDate) ? expiryStatus(expiryDate || document.expiryDate!) : null;

  return (
    <div className="fixed inset-0 bg-tarmac/60 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-[10px] border border-chrome-silver/40 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-chrome-silver/20 flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xl text-tarmac tracking-tight">
              Confirm extracted fields
            </h2>
            <p className="font-body text-chrome-silver text-xs mt-0.5">
              {DOC_LABELS[document.type]} — review and edit before saving
            </p>
          </div>
          <button onClick={onClose} className="text-chrome-silver hover:text-tarmac text-xl leading-none transition-colors">✕</button>
        </div>

        {document.ocrStatus === 'pending' && (
          <div className="px-6 py-4 bg-[#FAEEDA] border-b border-indicator-amber/30">
            <p className="font-body text-[#854F0B] text-sm">
              AI extraction is in progress — fields below may still be empty. You can fill them in manually and save now, or wait and re-open later.
            </p>
          </div>
        )}

        {document.ocrStatus === 'failed' && (
          <div className="px-6 py-4 bg-brake-rust/10 border-b border-brake-rust/20">
            <p className="font-body text-brake-rust text-sm">
              Automatic extraction failed. Please fill in the fields manually.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="px-6 py-5 flex flex-col gap-4">
          <a
            href={document.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-body text-sm text-tarmac underline hover:text-indicator-amber transition-colors"
          >
            View uploaded file ↗
          </a>

          {/* Common fields */}
          <Field label="Document number">
            <TextInput value={docNumber} onChange={setDocNumber} placeholder="e.g. MH12AB1234" />
          </Field>

          <Field label="Issuing authority">
            <TextInput value={issuingAuthority} onChange={setIssuingAuthority} placeholder="e.g. RTO Mumbai, HDFC Ergo" />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Issue date"><DateInput value={issueDate} onChange={setIssueDate} /></Field>
            <Field label="Expiry date"><DateInput value={expiryDate} onChange={setExpiryDate} /></Field>
          </div>

          {status && (expiryDate || document.expiryDate) && (
            <div className="flex items-center gap-2">
              <StatusPill
                status={status}
                label={status === 'overdue' ? 'Expired' : status === 'due-soon' ? 'Expiring soon' : 'Valid'}
              />
              <span className="font-data text-xs text-chrome-silver font-tabular">
                {new Date(expiryDate || document.expiryDate!).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
          )}

          {/* RC-specific fields */}
          {document.type === 'RC' && (
            <>
              <div className="border-t border-chrome-silver/20 pt-3">
                <p className="font-body text-xs text-chrome-silver mb-3">
                  These fields will update your vehicle profile automatically.
                </p>
                <div className="flex flex-col gap-4">
                  <Field label="Owner name">
                    <TextInput value={ownerName} onChange={setOwnerName} placeholder="e.g. Rahul Sharma" />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Make">
                      <TextInput value={make} onChange={setMake} placeholder="e.g. Royal Enfield" />
                    </Field>
                    <Field label="Model">
                      <TextInput value={model} onChange={setModel} placeholder="e.g. Meteor 350" />
                    </Field>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Year">
                      <TextInput value={year} onChange={setYear} placeholder="e.g. 2022" />
                    </Field>
                    <Field label="Fuel type">
                      <TextInput value={fuelType} onChange={setFuelType} placeholder="Petrol / Diesel / EV" />
                    </Field>
                  </div>
                  <Field label="Vehicle class">
                    <TextInput value={vehicleClass} onChange={setVehicleClass} placeholder="e.g. M-Cycle/Scooter" />
                  </Field>
                  <Field label="Chassis number">
                    <TextInput value={chassisNumber} onChange={setChassisNumber} placeholder="Chassis no." />
                  </Field>
                  <Field label="Engine number">
                    <TextInput value={engineNumber} onChange={setEngineNumber} placeholder="Engine no." />
                  </Field>
                </div>
              </div>
            </>
          )}

          {/* Insurance-specific fields */}
          {document.type === 'INSURANCE' && (
            <div className="border-t border-chrome-silver/20 pt-3 flex flex-col gap-4">
              <Field label="Policy type">
                <select
                  value={policyType}
                  onChange={(e) => setPolicyType(e.target.value)}
                  className="border border-chrome-silver rounded-[8px] px-3 py-2.5 bg-white text-tarmac font-body text-sm focus:outline-none focus:border-tarmac"
                >
                  <option value="">Select…</option>
                  <option value="Comprehensive">Comprehensive</option>
                  <option value="Third-Party">Third-Party</option>
                  <option value="Own-Damage">Own-Damage</option>
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="IDV (₹)">
                  <TextInput value={idv} onChange={setIdv} placeholder="e.g. 140000" />
                </Field>
                <Field label="NCB">
                  <TextInput value={ncb} onChange={setNcb} placeholder="e.g. 20%" />
                </Field>
              </div>
            </div>
          )}

          {/* License-specific fields */}
          {document.type === 'LICENSE' && (
            <div className="border-t border-chrome-silver/20 pt-3 flex flex-col gap-4">
              <Field label="Holder name">
                <TextInput value={holderName} onChange={setHolderName} placeholder="e.g. Rahul Sharma" />
              </Field>
              <Field label="Vehicle categories">
                <TextInput value={categories} onChange={setCategories} placeholder="e.g. LMV, MCWG" />
              </Field>
            </div>
          )}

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
              {saving ? 'Saving…' : 'Confirm & save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
