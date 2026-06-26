'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';

export interface RcExtractedData {
  ownerName?: string | null;
  make?: string | null;
  model?: string | null;
  year?: number | null;
  fuelType?: string | null;
  chassisNumber?: string | null;
  engineNumber?: string | null;
  vehicleClass?: string | null;
}

export interface InsuranceExtractedData {
  policyType?: string | null;
  idv?: number | null;
  ncb?: string | null;
}

export interface LicenseExtractedData {
  holderName?: string | null;
  categories?: string[] | null;
}

export type ExtractedData = RcExtractedData | InsuranceExtractedData | LicenseExtractedData | Record<string, unknown>;

export interface Document {
  id: string;
  vehicleId: string;
  type: 'LICENSE' | 'RC' | 'INSURANCE' | 'PUC';
  fileKey: string;
  fileUrl: string;
  mimeType: string;
  docNumber: string | null;
  issueDate: string | null;
  expiryDate: string | null;
  issuingAuthority: string | null;
  extractedData: ExtractedData | null;
  ocrStatus: 'pending' | 'done' | 'failed';
  confirmed: boolean;
  uploadedAt: string;
}

export interface ConfirmInput {
  docNumber?: string;
  issueDate?: string;
  expiryDate?: string;
  issuingAuthority?: string;
  extractedData?: Record<string, unknown>;
  // RC vehicle backfill fields
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: number;
  vehicleFuelType?: string;
  vehicleOwnerName?: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export function useDocuments(vehicleId: string) {
  const { token } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!token) return;
    const res = await fetch(`${API_URL}/api/vehicles/${vehicleId}/documents`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) setDocuments(await res.json());
    setLoading(false);
  }, [token, vehicleId]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    const pending = documents.filter((d) => d.ocrStatus === 'pending');
    if (!pending.length || !token) return;

    const sources = pending.map((doc) => {
      const es = new EventSource(
        `${API_URL}/api/documents/${doc.id}/status?token=${encodeURIComponent(token)}`,
      );
      es.onmessage = (e) => {
        const update = JSON.parse(e.data);
        setDocuments((prev) =>
          prev.map((d) => (d.id === doc.id ? { ...d, ...update } : d)),
        );
        es.close();
      };
      es.onerror = () => es.close();
      return es;
    });

    return () => sources.forEach((es) => es.close());
  }, [documents, token]);

  const upload = async (file: File, type: string): Promise<Document> => {
    const form = new FormData();
    form.append('file', file);
    form.append('type', type);
    const res = await fetch(`${API_URL}/api/vehicles/${vehicleId}/documents`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Upload failed');
    }
    const doc: Document = await res.json();
    setDocuments((prev) => [doc, ...prev]);
    return doc;
  };

  const confirm = async (docId: string, input: ConfirmInput): Promise<Document> => {
    const res = await fetch(`${API_URL}/api/documents/${docId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error('Confirm failed');
    const doc: Document = await res.json();
    setDocuments((prev) => prev.map((d) => (d.id === docId ? doc : d)));
    return doc;
  };

  const remove = async (docId: string): Promise<void> => {
    await fetch(`${API_URL}/api/documents/${docId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
  };

  return { documents, loading, refresh, upload, confirm, remove };
}
