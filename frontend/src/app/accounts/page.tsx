'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import AccountFormModal from '@/components/AccountFormModal';
import { api } from '@/lib/api';
import type { PropAccount } from '@/lib/types';
import { formatPercent, formatUsd, formatUsdCompact } from '@/lib/format';

export default function AccountsListPage() {
  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<PropAccount | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getAccounts();
      setAccounts(res.accounts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar akun');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  function openCreate() {
    setEditingAccount(null);
    setModalOpen(true);
  }

  function openEdit(acc: PropAccount) {
    setEditingAccount(acc);
    setModalOpen(true);
  }

  async function handleDelete(acc: PropAccount) {
    const confirmed = window.confirm(
      `Hapus akun "${acc.name}"?\n\nSemua ${acc.total_trades} transaksi yang terhubung ke akun ini juga akan ikut terhapus.`
    );
    if (!confirmed) return;

    setDeletingId(acc.id);
    setError('');
    try {
      await api.deleteAccount(acc.id);
      await loadAccounts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus akun');
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AppShell accountCount={accounts.length || 0} mobileTitle="Akun Prop Firm">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface">
              Akun Prop Firm
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Kelola seluruh akun challenge dan funded, edit aturan risiko, pantau target profit, atau hapus akun.
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              add
            </span>
            <span>Tambah Akun</span>
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="rounded-md bg-dark-error-container text-dark-on-error-container px-4 py-3 font-body text-body-sm"
          >
            {error}
          </div>
        )}

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          {accounts.map((acc) => {
            const isFunded = acc.phase === 'funded';
            const barWidth = isFunded
              ? Math.min(100, Math.max(10, (acc.payout_ready / 3200) * 100))
              : acc.target_progress_pct;
            const isDeleting = deletingId === acc.id;

            return (
              <article
                key={acc.id}
                className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-5 border border-transparent hover:border-dark-outline-variant/40"
              >
                <Link href={`/accounts/${acc.slug}`} className="flex flex-col gap-4 group">
                  <header className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-title text-title-lg text-dark-on-surface group-hover:text-dark-primary transition-colors">
                        {acc.name}
                      </h2>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant mt-0.5">
                        {acc.account_number} · {acc.leverage}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${
                        isFunded
                          ? 'bg-dark-secondary-container text-dark-primary'
                          : 'bg-dark-tertiary-container text-dark-on-tertiary-container'
                      }`}
                    >
                      {acc.stage_label}
                    </span>
                  </header>

                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                      {formatUsd(acc.equity)}
                    </p>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        acc.net_pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                      }`}
                    >
                      {formatPercent(acc.return_pct, true)}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-body-sm">
                      <span className="text-dark-on-surface-variant">
                        {isFunded
                          ? `Payout (${acc.profit_split_pct}%)`
                          : `Target Profit (${acc.profit_target_pct}%)`}
                      </span>
                      <span className="font-mono text-dark-primary tabular-nums">
                        {isFunded
                          ? formatUsd(acc.payout_ready, true)
                          : `${formatUsdCompact(acc.net_pnl, true)} / ${formatUsdCompact(
                              acc.profit_target_amount
                            )}`}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                      <div
                        className="anim-bar h-full rounded-full bg-dark-primary"
                        style={{ width: `${Math.max(4, barWidth)}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-4 border-t border-dark-surface-container">
                    <div>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Win Rate
                      </p>
                      <p className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {acc.win_rate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Trade
                      </p>
                      <p className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {acc.total_trades}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        DD Sisa
                      </p>
                      <p className="font-mono text-mono-sm text-dark-primary tabular-nums">
                        {formatUsdCompact(acc.daily_dd_remaining)}
                      </p>
                    </div>
                  </div>
                </Link>

                {/* Action Footer: Detail / Edit / Hapus */}
                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-dark-surface-container">
                  <Link
                    href={`/accounts/${acc.slug}`}
                    className="font-label text-label-sm text-dark-primary hover:underline"
                  >
                    Lihat Detail
                  </Link>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(acc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-dark-surface-container-low text-dark-on-surface hover:bg-dark-surface-container font-label text-label-sm transition-colors"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        edit
                      </span>
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(acc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-dark-error-container/60 text-dark-on-error-container hover:bg-dark-error-container font-label text-label-sm transition-colors disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-base" aria-hidden="true">
                        delete
                      </span>
                      <span>{isDeleting ? 'Menghapus...' : 'Hapus'}</span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}

          {!loading && accounts.length === 0 && (
            <div className="col-span-full bg-dark-surface-container-lowest rounded-md p-10 text-center text-dark-on-surface-variant">
              Belum ada akun prop firm terdaftar.
            </div>
          )}
        </section>
      </div>

      <AccountFormModal
        open={modalOpen}
        account={editingAccount}
        onClose={() => setModalOpen(false)}
        onSaved={() => loadAccounts()}
      />
    </AppShell>
  );
}
