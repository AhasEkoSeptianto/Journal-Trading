'use client';

import React, { useState } from 'react';
import type { PropAccount } from '@/lib/types';
import { api } from '@/lib/api';

const SETUP_OPTIONS = [
  'Break of Structure',
  'Retest Break of Structure',
  'Supply & Demand',
  'Momentum Candle',
];

interface QuickLogModalProps {
  open: boolean;
  accounts: PropAccount[];
  onClose: () => void;
  onSaved: () => void;
}

export default function QuickLogModal({
  open,
  accounts,
  onClose,
  onSaved,
}: QuickLogModalProps) {
  const [pair, setPair] = useState('XAUUSD');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  const [netPnl, setNetPnl] = useState('540.00');
  const [setupTags, setSetupTags] = useState<string[]>(['Break of Structure']);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  function toggleTag(tag: string) {
    setSetupTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const pnlNum = parseFloat(netPnl) || 0;
      const outcome = pnlNum > 0 ? 'win' : pnlNum < 0 ? 'loss' : 'be';
      const selectedAcc = accountId || accounts[0]?.id;

      await api.createTrade({
        account_id: selectedAcc,
        pair: pair.trim().toUpperCase(),
        direction,
        session: 'London Open',
        entry_price: pair.toUpperCase().includes('XAU') ? 2645.0 : 1.052,
        stop_loss: pair.toUpperCase().includes('XAU')
          ? direction === 'BUY' ? 2637.0 : 2653.0
          : direction === 'BUY' ? 1.0505 : 1.0535,
        take_profit: pair.toUpperCase().includes('XAU')
          ? direction === 'BUY' ? 2661.0 : 2629.0
          : direction === 'BUY' ? 1.055 : 1.049,
        lot_size: 0.5,
        outcome,
        net_pnl: pnlNum,
        rr_ratio: outcome === 'win' ? 2.0 : outcome === 'loss' ? -1.0 : 0.0,
        setup_tags: setupTags,
        emotion: 'Tenang & Disiplin',
        notes: notes.trim() || 'Input cepat dari Dashboard',
      });

      setNotes('');
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan trade');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/80"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className="bg-dark-surface-container-lowest rounded-md w-full max-w-lg p-6 flex flex-col gap-5 border border-dark-surface-container-high"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between">
          <h2 id="modal-title" className="font-headline text-title-lg text-dark-on-surface">
            Catat Trade Cepat
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-low text-dark-on-surface-variant hover:bg-dark-surface-container hover:text-dark-on-surface transition-colors"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-pair" className="font-label text-label-md text-dark-on-surface">
                Pair / Instrumen
              </label>
              <input
                id="quick-pair"
                type="text"
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                required
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-lg uppercase focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-arah" className="font-label text-label-md text-dark-on-surface">
                Arah Posisi
              </label>
              <select
                id="quick-arah"
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'BUY' | 'SELL')}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-akun" className="font-label text-label-md text-dark-on-surface">
                Akun Prop Firm
              </label>
              <select
                id="quick-akun"
                value={accountId || accounts[0]?.id || ''}
                onChange={(e) => setAccountId(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="quick-pnl" className="font-label text-label-md text-dark-on-surface">
                Net PnL (USD)
              </label>
              <input
                id="quick-pnl"
                type="number"
                step="0.01"
                value={netPnl}
                onChange={(e) => setNetPnl(e.target.value)}
                required
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-dark-on-surface">
              Konfluensi / Setup
            </span>
            <div className="flex flex-wrap gap-2">
              {SETUP_OPTIONS.map((tag) => {
                const active = setupTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-2.5 py-1 rounded-full font-label text-label-sm transition-colors ${
                      active
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-dark-surface-container text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="quick-notes" className="font-label text-label-md text-dark-on-surface">
              Catatan Eksekusi
            </label>
            <input
              id="quick-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Retest BOS di area Supply & Demand, momentum kuat"
              required
              className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
            />
          </div>

          {error && (
            <p className="rounded bg-dark-error-container text-dark-on-error-container px-3 py-2 font-body text-body-sm">
              {error}
            </p>
          )}

          <footer className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-dark-surface-container-low text-dark-on-surface font-label text-label-lg hover:bg-dark-surface-container"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Trade'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
