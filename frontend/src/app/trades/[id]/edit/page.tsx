'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import TradeEntryForm from '@/components/TradeEntryForm';
import { api } from '@/lib/api';
import type { Trade } from '@/lib/types';

export default function EditTradePage() {
  const params = useParams();
  const id = String(params.id || '');

  const [trade, setTrade] = useState<Trade | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError('');
    api
      .getTrade(id)
      .then((res) => setTrade(res.trade))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Transaksi tidak ditemukan'
        )
      )
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-surface text-dark-on-surface-variant font-body text-body-md">
        Memuat data transaksi untuk diedit...
      </div>
    );
  }

  if (error || !trade) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-dark-surface text-dark-on-surface p-6">
        <div className="rounded-md bg-dark-error-container text-dark-on-error-container px-5 py-4 font-body text-body-md">
          {error || 'Transaksi tidak ditemukan'}
        </div>
        <Link
          href="/trades"
          className="px-4 py-2 rounded bg-dark-primary text-dark-on-primary font-label text-label-md"
        >
          Kembali ke Log Transaksi
        </Link>
      </div>
    );
  }

  return <TradeEntryForm trade={trade} />;
}
