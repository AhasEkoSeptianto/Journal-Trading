'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import AccountRulesChart from '@/components/AccountRulesChart';
import AccountFormModal from '@/components/AccountFormModal';
import { api } from '@/lib/api';
import type { PropAccount, Trade } from '@/lib/types';
import {
  formatMinutes,
  formatPercent,
  formatRR,
  formatShortDate,
  formatTradeDateTime,
  formatUsd,
  formatUsdCompact,
} from '@/lib/format';

export default function AccountDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || '');

  const [allAccounts, setAllAccounts] = useState<PropAccount[]>([]);
  const [account, setAccount] = useState<PropAccount | null>(null);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [listRes, detailRes] = await Promise.all([
        api.getAccounts(),
        api.getAccount(id),
      ]);
      setAllAccounts(listRes.accounts);
      setAccount(detailRes.account);
      setTrades(detailRes.trades);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadData();
  }, [id, loadData]);

  async function handleDelete() {
    if (!account) return;
    const confirmed = window.confirm(
      `Hapus akun "${account.name}"?\n\nSemua ${trades.length} transaksi yang terhubung ke akun ini juga akan ikut terhapus.`
    );
    if (!confirmed) return;
    setDeleting(true);
    try {
      await api.deleteAccount(account.id);
      router.push('/accounts');
    } finally {
      setDeleting(false);
    }
  }

  const isFunded = account?.phase === 'funded';

  return (
    <AppShell accountCount={allAccounts.length || 3} mobileTitle="Detail Akun">
      <div className="flex flex-col gap-gutter-lg">
        {/* Contextual Header */}
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant hover:text-dark-on-surface transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span>Kembali ke Dashboard</span>
            </Link>

            <div className="flex items-center gap-2">
              <label
                htmlFor="account-switcher"
                className="font-body text-body-sm text-dark-on-surface-variant"
              >
                Pindah Akun:
              </label>
              <select
                id="account-switcher"
                value={account?.slug || id}
                onChange={(e) => router.push(`/accounts/${e.target.value}`)}
                className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-md py-1.5 pl-3 pr-8 focus:border-dark-primary focus:ring-dark-primary"
              >
                {allAccounts.map((a) => (
                  <option key={a.id} value={a.slug}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {account && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface">
                    {account.name}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      isFunded
                        ? 'bg-dark-secondary-container text-dark-primary'
                        : 'bg-dark-tertiary-container text-dark-on-tertiary-container'
                    }`}
                  >
                    {account.stage_label} ·{' '}
                    {isFunded ? 'Aktif' : 'Challenge'}
                  </span>
                </div>
                <p className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  {account.account_number} · Server {account.server} · Leverage{' '}
                  {account.leverage} · Mulai {formatShortDate(account.started_at)} 2026
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant font-label text-label-md hover:bg-dark-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    edit
                  </span>
                  <span>Edit Akun</span>
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded bg-dark-error-container/70 text-dark-on-error-container hover:bg-dark-error-container font-label text-label-md transition-colors disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    delete
                  </span>
                  <span>{deleting ? 'Menghapus...' : 'Hapus'}</span>
                </button>
                <Link
                  href="/trades/new"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    add
                  </span>
                  <span>Catat Trade</span>
                </Link>
              </div>
            </div>
          )}
        </header>

        {loading && !account && (
          <div className="bg-dark-surface-container-lowest rounded-md p-10 text-center text-dark-on-surface-variant">
            Memuat detail akun prop firm...
          </div>
        )}

        {account && (
          <>
            {/* Top 3 Account KPIs */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    Ekuitas Saat Ini
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-dark-secondary-container text-dark-primary font-mono text-label-sm tabular-nums">
                    {formatPercent(account.return_pct, true)}
                  </span>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                    {formatUsd(account.equity)}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                    Saldo awal {formatUsd(account.initial_balance)} · Net{' '}
                    {formatUsd(account.net_pnl, true)}
                  </p>
                </div>
              </article>

              <article className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    {isFunded ? 'Status Payout Profit' : 'Progres Target Profit'}
                  </h2>
                  <span className="font-label text-label-sm text-dark-on-surface-variant tabular-nums">
                    {isFunded
                      ? `Split ${account.profit_split_pct}%`
                      : `Target ${account.profit_target_pct}%`}
                  </span>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-dark-primary tabular-nums">
                    {isFunded
                      ? 'Siap Payout'
                      : `${account.target_progress_pct.toFixed(1)}%`}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                    {isFunded
                      ? `Profit split ${account.profit_split_pct}% siap ditarik: ${formatUsd(
                          account.payout_ready,
                          true
                        )}`
                      : `Kurang ${formatUsd(account.remaining_to_target, true)} untuk lolos tahap berikutnya`}
                  </p>
                </div>
              </article>

              <article className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    Sisa Drawdown Harian
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-dark-secondary-container text-dark-primary font-label text-label-sm">
                    {account.daily_dd_used_pct < 50 ? 'Aman' : 'Waspada'}
                  </span>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                    {formatUsd(account.daily_dd_remaining)}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                    Terpakai {formatUsd(account.daily_dd_used)} dari batas{' '}
                    {formatUsd(account.daily_dd_limit)} (
                    {account.daily_dd_used_pct.toFixed(1)}%)
                  </p>
                </div>
              </article>
            </section>

            {/* 2-Column Rules & Equity Chart */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
              {/* Prop Firm Rules Tracker */}
              <div className="xl:col-span-5">
                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
                  <header className="flex items-center justify-between gap-2 pb-3 border-b border-dark-surface-container">
                    <h2 className="font-headline text-title-lg text-dark-on-surface">
                      Aturan &amp; Batas Risiko
                    </h2>
                    <span
                      className="material-symbols-outlined text-title-lg text-dark-primary"
                      aria-hidden="true"
                    >
                      shield
                    </span>
                  </header>

                  {/* Target Profit */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-dark-on-surface">
                        {isFunded
                          ? `Profit Split Siap Tarik (${account.profit_split_pct}%)`
                          : `Target Profit (${account.profit_target_pct}%)`}
                      </span>
                      <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                        {isFunded
                          ? `${formatUsdCompact(account.net_pnl, true)} (Tanpa Batas)`
                          : `${formatUsdCompact(account.net_pnl)} / ${formatUsdCompact(
                              account.profit_target_amount
                            )}`}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                      <div
                        className="anim-bar h-full rounded-full bg-dark-primary"
                        style={{
                          width: `${
                            isFunded
                              ? Math.min(100, Math.max(15, (account.payout_ready / 3200) * 100))
                              : Math.max(3, account.target_progress_pct)
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  {/* Daily Loss */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-dark-on-surface">
                        Batas Drawdown Harian ({account.daily_dd_limit_pct}%)
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        {formatUsdCompact(account.daily_dd_used)} /{' '}
                        {formatUsdCompact(account.daily_dd_limit)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                      <div
                        className="anim-bar h-full rounded-full bg-dark-tertiary"
                        style={{ width: `${Math.min(100, account.daily_dd_used_pct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Max Total Loss */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-dark-on-surface">
                        Batas Max Loss Total ({account.max_loss_limit_pct}%)
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        {formatUsdCompact(account.max_loss_used)} /{' '}
                        {formatUsdCompact(account.max_loss_limit)}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                      <div
                        className="anim-bar h-full rounded-full bg-dark-error"
                        style={{ width: `${Math.min(100, account.max_loss_used_pct)}%` }}
                      />
                    </div>
                  </div>

                  {/* Minimum Trading Days */}
                  <div className="flex items-center justify-between pt-3 border-t border-dark-surface-container">
                    <div className="flex items-center gap-2">
                      <span
                        className="material-symbols-outlined text-title-md text-dark-primary"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span className="font-body text-body-md text-dark-on-surface">
                        Minimum Hari Trading
                      </span>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                      {account.trading_days_count} / {account.min_trading_days} Hari
                    </span>
                  </div>

                  <div className="rounded bg-dark-surface-container-low p-3.5 flex items-start gap-2.5">
                    <span
                      className="material-symbols-outlined text-title-md text-dark-on-surface-variant shrink-0"
                      aria-hidden="true"
                    >
                      schedule
                    </span>
                    <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                      Batas drawdown harian dihitung ulang setiap pukul{' '}
                      {account.reset_time_label}. Pastikan tidak ada posisi terbuka melewati batas news high-impact.
                    </p>
                  </div>
                </article>
              </div>

              {/* Equity Curve vs Rules */}
              <div className="xl:col-span-7">
                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
                  <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-headline text-title-lg text-dark-on-surface">
                        Kurva Ekuitas vs Batas Aturan
                      </h2>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Posisi ekuitas terhadap target profit dan batas max loss
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      {!isFunded && (
                        <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-dark-primary">
                          <span className="w-2.5 h-0.5 bg-dark-primary inline-block" />
                          Target $
                          {((account.initial_balance + account.profit_target_amount) / 1000).toFixed(
                            0
                          )}
                          k
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-dark-error">
                        <span className="w-2.5 h-0.5 bg-dark-error inline-block" />
                        Max Loss $
                        {((account.initial_balance - account.max_loss_limit) / 1000).toFixed(
                          1
                        )}
                        k
                      </span>
                    </div>
                  </header>

                  <AccountRulesChart account={account} />

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-dark-surface-container">
                    <div>
                      <span className="font-body text-body-sm text-dark-on-surface-variant block">
                        Total Trade
                      </span>
                      <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                        {account.total_trades}
                      </span>
                    </div>
                    <div>
                      <span className="font-body text-body-sm text-dark-on-surface-variant block">
                        Win Rate
                      </span>
                      <span className="font-mono text-mono-md text-dark-primary tabular-nums">
                        {account.win_rate.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="font-body text-body-sm text-dark-on-surface-variant block">
                        Profit Factor
                      </span>
                      <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                        {account.profit_factor.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="font-body text-body-sm text-dark-on-surface-variant block">
                        Avg Durasi
                      </span>
                      <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                        {formatMinutes(account.avg_duration_minutes)}
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            </section>

            {/* Account Trade History Table */}
            <section className="flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  Riwayat Transaksi Akun Ini ({trades.length})
                </h2>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Klik baris untuk buka review
                </span>
              </div>

              <div className="bg-dark-surface-container-lowest rounded-md overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[680px]">
                  <thead className="bg-dark-surface-container-low">
                    <tr>
                      <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                        Waktu
                      </th>
                      <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                        Pair
                      </th>
                      <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                        Arah
                      </th>
                      <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                        Setup
                      </th>
                      <th className="px-5 py-3.5 text-right text-dark-on-surface-variant font-label text-label-md">
                        R:R
                      </th>
                      <th className="px-5 py-3.5 text-right text-dark-on-surface-variant font-label text-label-md">
                        Net PnL
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-surface-container">
                    {trades.map((trade) => {
                      const isWin = trade.net_pnl >= 0;
                      return (
                        <tr
                          key={trade.id}
                          className="hover:bg-dark-surface-container-low transition-colors"
                        >
                          <td className="px-5 py-4 text-dark-on-surface-variant font-mono text-mono-sm tabular-nums whitespace-nowrap">
                            <Link href={`/trades/${trade.id}`} className="hover:underline">
                              {formatTradeDateTime(trade.entry_time)}
                            </Link>
                          </td>
                          <td className="px-5 py-4 text-dark-on-surface font-label text-label-lg">
                            <Link href={`/trades/${trade.id}`} className="hover:text-dark-primary">
                              {trade.pair}
                            </Link>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                                trade.direction === 'BUY'
                                  ? 'bg-dark-secondary-container text-dark-primary'
                                  : 'bg-dark-error-container text-dark-on-error-container'
                              }`}
                            >
                              {trade.direction}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-dark-on-surface-variant font-body text-body-md">
                            {trade.notes}
                          </td>
                          <td className="px-5 py-4 text-right text-dark-on-surface font-mono text-mono-sm tabular-nums">
                            {formatRR(trade.rr_ratio)}
                          </td>
                          <td
                            className={`px-5 py-4 text-right font-mono text-mono-sm tabular-nums ${
                              isWin ? 'text-dark-primary' : 'text-dark-error'
                            }`}
                          >
                            {formatUsd(trade.net_pnl, true)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>

      <AccountFormModal
        open={editOpen}
        account={account}
        onClose={() => setEditOpen(false)}
        onSaved={() => loadData()}
      />
    </AppShell>
  );
}
