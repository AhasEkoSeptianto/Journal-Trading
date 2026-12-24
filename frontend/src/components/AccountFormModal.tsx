'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { PropAccount } from '@/lib/types';

interface AccountFormModalProps {
  open: boolean;
  account?: PropAccount | null;
  onClose: () => void;
  onSaved: (account: PropAccount) => void;
}

export default function AccountFormModal({
  open,
  account,
  onClose,
  onSaved,
}: AccountFormModalProps) {
  const isEdit = Boolean(account);

  const [name, setName] = useState('');
  const [firm, setFirm] = useState('FTMO');
  const [accountNumber, setAccountNumber] = useState('');
  const [server, setServer] = useState('PropFirm-MT5');
  const [leverage, setLeverage] = useState('1:100');
  const [phase, setPhase] = useState<'challenge' | 'funded'>('challenge');
  const [stageLabel, setStageLabel] = useState('Phase 1');
  const [status, setStatus] = useState('active');
  const [initialBalance, setInitialBalance] = useState('50000');
  const [targetPct, setTargetPct] = useState('10');
  const [dailyDdPct, setDailyDdPct] = useState('5');
  const [maxLossPct, setMaxLossPct] = useState('10');
  const [profitSplitPct, setProfitSplitPct] = useState('80');
  const [minTradingDays, setMinTradingDays] = useState('4');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    if (account) {
      setName(account.name || '');
      setFirm(account.firm || '');
      setAccountNumber(account.account_number || '');
      setServer(account.server || 'PropFirm-MT5');
      setLeverage(account.leverage || '1:100');
      setPhase(account.phase === 'funded' ? 'funded' : 'challenge');
      setStageLabel(account.stage_label || (account.phase === 'funded' ? 'Funded' : 'Phase 1'));
      setStatus(account.status || 'active');
      setInitialBalance(String(account.initial_balance ?? 50000));
      setTargetPct(String(account.profit_target_pct ?? 10));
      setDailyDdPct(String(account.daily_dd_limit_pct ?? 5));
      setMaxLossPct(String(account.max_loss_limit_pct ?? 10));
      setProfitSplitPct(String(account.profit_split_pct ?? 80));
      setMinTradingDays(String(account.min_trading_days ?? 4));
      setNotes(account.notes || '');
    } else {
      setName('');
      setFirm('FTMO');
      setAccountNumber('');
      setServer('PropFirm-MT5');
      setLeverage('1:100');
      setPhase('challenge');
      setStageLabel('Phase 1');
      setStatus('active');
      setInitialBalance('50000');
      setTargetPct('10');
      setDailyDdPct('5');
      setMaxLossPct('10');
      setProfitSplitPct('80');
      setMinTradingDays('4');
      setNotes('');
    }
  }, [open, account]);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        name: name.trim(),
        firm: firm.trim(),
        account_number: accountNumber.trim() || undefined,
        server: server.trim() || 'PropFirm-MT5',
        leverage: leverage.trim() || '1:100',
        phase,
        stage_label: stageLabel.trim() || (phase === 'funded' ? 'Funded' : 'Phase 1'),
        status,
        initial_balance: Number(initialBalance),
        profit_target_pct: phase === 'funded' ? 0 : Number(targetPct),
        daily_dd_limit_pct: Number(dailyDdPct),
        max_loss_limit_pct: Number(maxLossPct),
        profit_split_pct: Number(profitSplitPct),
        min_trading_days: Number(minTradingDays),
        notes: notes.trim(),
      };

      const res = account
        ? await api.updateAccount(account.id, payload)
        : await api.createAccount(payload);

      onSaved(res.account);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan akun');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-surface-container-lowest/80 overflow-y-auto"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-dark-surface-container-lowest rounded-md w-full max-w-2xl p-6 flex flex-col gap-5 border border-dark-surface-container-high my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              {isEdit ? 'Edit Akun Prop Firm' : 'Tambah Akun Prop Firm'}
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              {isEdit
                ? 'Perbarui detail akun, fase challenge/funded, dan batas risiko.'
                : 'Daftarkan akun challenge atau funded baru beserta aturan risikonya.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="w-8 h-8 rounded bg-dark-surface-container-low flex items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="font-label text-label-md text-dark-on-surface">
                Nama Akun
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Alpha Capital 50K — Phase 1"
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Perusahaan (Firm)
              </label>
              <input
                type="text"
                required
                value={firm}
                onChange={(e) => setFirm(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Nomor Akun
              </label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="#FTMO-123456"
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Server
              </label>
              <input
                type="text"
                value={server}
                onChange={(e) => setServer(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Leverage
              </label>
              <input
                type="text"
                value={leverage}
                onChange={(e) => setLeverage(e.target.value)}
                placeholder="1:100"
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Fase
              </label>
              <select
                value={phase}
                onChange={(e) => {
                  const next = e.target.value as 'challenge' | 'funded';
                  setPhase(next);
                  if (!isEdit || stageLabel === 'Phase 1' || stageLabel === 'Funded') {
                    setStageLabel(next === 'funded' ? 'Funded' : 'Phase 1');
                  }
                }}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              >
                <option value="challenge">Challenge</option>
                <option value="funded">Funded</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Label Tahap
              </label>
              <input
                type="text"
                value={stageLabel}
                onChange={(e) => setStageLabel(e.target.value)}
                placeholder="Phase 1 / Step 1 / Funded"
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Status Akun
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
              >
                <option value="active">Active</option>
                <option value="passed">Passed</option>
                <option value="paused">Paused</option>
                <option value="breached">Breached</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-dark-on-surface">
                Saldo Awal (USD)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-dark-surface-container">
            {phase === 'challenge' ? (
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-dark-on-surface-variant">
                  Target Profit (%)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={targetPct}
                  onChange={(e) => setTargetPct(e.target.value)}
                  className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
                />
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-sm text-dark-on-surface-variant">
                  Profit Split (%)
                </label>
                <input
                  type="number"
                  step="1"
                  value={profitSplitPct}
                  onChange={(e) => setProfitSplitPct(e.target.value)}
                  className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-dark-on-surface-variant">
                Daily DD (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={dailyDdPct}
                onChange={(e) => setDailyDdPct(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-dark-on-surface-variant">
                Max Loss (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={maxLossPct}
                onChange={(e) => setMaxLossPct(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-sm text-dark-on-surface-variant">
                Min. Hari Trade
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={minTradingDays}
                onChange={(e) => setMinTradingDays(e.target.value)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-dark-on-surface">
              Catatan Akun
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan strategi atau aturan khusus prop firm ini..."
              className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-sm focus:border-dark-primary focus:ring-dark-primary"
            />
          </div>

          {error && (
            <p className="rounded bg-dark-error-container text-dark-on-error-container px-3 py-2 font-body text-body-sm">
              {error}
            </p>
          )}

          <footer className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded bg-dark-surface-container-low text-dark-on-surface font-label text-label-md hover:bg-dark-surface-container"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-dark-primary text-dark-on-primary font-label text-label-md hover:bg-dark-primary-container hover:text-dark-on-primary-container disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Akun'}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}
