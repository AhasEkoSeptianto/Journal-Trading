'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import EquityCurveChart from '@/components/EquityCurveChart';
import QuickLogModal from '@/components/QuickLogModal';
import { api } from '@/lib/api';
import type { DashboardSummary } from '@/lib/types';
import {
  formatPercent,
  formatRR,
  formatShortDate,
  formatTradeDateTime,
  formatUsd,
  formatUsdCompact,
} from '@/lib/format';

type PhaseFilter = 'all' | 'challenge' | 'funded';

export default function DashboardPage() {
  const [phase, setPhase] = useState<PhaseFilter>('all');
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const loadData = useCallback(async (selectedPhase: PhaseFilter) => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getDashboard(selectedPhase);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Tidak dapat terhubung ke server API Express.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(phase);
  }, [phase, loadData]);

  const counts = data?.counts || { all: 3, challenge: 2, funded: 1 };
  const kpis = data?.kpis;
  const accounts = data?.accounts || [];
  const recentTrades = data?.recent_trades || [];

  return (
    <AppShell
      accountCount={counts.all}
      mobileTitle="JurnalProp"
      mobileAction={
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-md"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Catat Trade</span>
        </button>
      }
    >
      <div className="flex flex-col gap-gutter-lg">
        {/* Page Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              Dashboard Performa &amp; Status Akun
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Pantau ekuitas gabungan, progres target profit, dan sisa batas drawdown harian seluruh akun prop firm Anda.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={api.getExportCsvUrl({ phase: phase === 'all' ? undefined : phase })}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Ekspor Jurnal</span>
            </a>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                add
              </span>
              <span>Catat Trade</span>
            </button>
          </div>
        </header>

        {/* Account Phase Filter Tabs */}
        <section aria-label="Filter fase akun">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Filter fase akun"
              className="inline-flex items-center gap-1 p-1 rounded bg-dark-surface-container"
            >
              {[
                { key: 'all' as PhaseFilter, label: `Semua Akun (${counts.all})` },
                { key: 'challenge' as PhaseFilter, label: `Challenge (${counts.challenge})` },
                { key: 'funded' as PhaseFilter, label: `Funded (${counts.funded})` },
              ].map((tab) => {
                const active = phase === tab.key;
                return (
                  <button
                    key={tab.key}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setPhase(tab.key)}
                    className={`px-4 py-1.5 rounded font-label text-label-md transition-colors duration-state-change ${
                      active
                        ? 'bg-dark-surface-container-lowest text-dark-on-surface'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 font-body text-body-sm text-dark-on-surface-variant">
              <span
                className="material-symbols-outlined text-title-md text-dark-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span>
                {data?.data_source === 'supabase'
                  ? 'Terhubung ke Supabase · Des 2026'
                  : 'Mode Demo Express · Des 2026'}
              </span>
            </div>
          </div>
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-md bg-dark-error-container text-dark-on-error-container px-5 py-4 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <p className="font-label text-label-md">Gagal memuat data dashboard</p>
              <p className="font-body text-body-sm opacity-90">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => loadData(phase)}
              className="px-3 py-1.5 rounded bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-sm"
            >
              Coba Lagi
            </button>
          </div>
        )}

        {/* Top 3 KPI Summary Cards */}
        <section
          aria-label="Ringkasan metrik utama"
          className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch"
        >
          {/* KPI 1 */}
          <article className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-3 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Total Ekuitas Gabungan
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-dark-secondary-container text-dark-primary font-mono text-label-sm tabular-nums">
                {kpis ? formatPercent(kpis.return_pct, true) : '...'}
              </span>
            </header>
            <div>
              <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {kpis ? formatUsd(kpis.total_equity) : loading ? '...' : '$0.00'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                {kpis
                  ? `Net PnL bulan ini: ${formatUsd(kpis.net_pnl, true)}`
                  : 'Memuat ringkasan...'}
              </p>
            </div>
          </article>

          {/* KPI 2 */}
          <article className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-3 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Win Rate &amp; Profit Factor
              </h2>
              <span className="font-label text-label-sm text-dark-on-surface-variant tabular-nums">
                {kpis ? `${kpis.total_trades} Trade` : '...'}
              </span>
            </header>
            <div>
              <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {kpis ? `${kpis.win_rate.toFixed(1)}%` : loading ? '...' : '0.0%'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                {kpis
                  ? `Profit Factor ${kpis.profit_factor.toFixed(2)} · Avg R:R 1 : ${kpis.avg_rr.toFixed(1)}`
                  : 'Memuat rasio...'}
              </p>
            </div>
          </article>

          {/* KPI 3 */}
          <article className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-3 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Sisa Drawdown Harian
              </h2>
              <span
                className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                  kpis?.dd_status === 'Bahaya'
                    ? 'bg-dark-error-container text-dark-on-error-container'
                    : kpis?.dd_status === 'Waspada'
                    ? 'bg-dark-tertiary-container text-dark-on-tertiary-container'
                    : 'bg-dark-secondary-container text-dark-primary'
                }`}
              >
                {kpis?.dd_status || 'Aman'}
              </span>
            </header>
            <div>
              <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {kpis ? formatUsd(kpis.daily_dd_remaining) : loading ? '...' : '$0.00'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                {kpis
                  ? `Terpakai ${formatUsdCompact(kpis.daily_dd_used)} dari batas ${formatUsdCompact(
                      kpis.daily_dd_limit
                    )} (${kpis.daily_dd_used_pct.toFixed(1)}%)`
                  : 'Memuat drawdown...'}
              </p>
            </div>
          </article>
        </section>

        {/* 2-Column Focus Grid: Multi-Account Status + Equity Curve */}
        <section
          aria-label="Status akun prop firm dan kurva ekuitas"
          className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start"
        >
          {/* Left Column: Prop Firm Accounts */}
          <div className="xl:col-span-5 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-dark-on-surface">
                Akun Prop Firm Aktif
              </h2>
              <Link
                href="/accounts"
                className="font-body text-body-sm text-dark-primary hover:underline"
              >
                Klik untuk detail aturan
              </Link>
            </div>

            <div className="flex flex-col gap-gutter-md">
              {accounts.map((acc, idx) => {
                const isFunded = acc.phase === 'funded';
                const barWidth = isFunded
                  ? Math.min(100, Math.max(10, (acc.payout_ready / 3200) * 100))
                  : acc.target_progress_pct;
                return (
                  <Link
                    key={acc.id}
                    href={`/accounts/${acc.slug}`}
                    className={`anim-enter ${
                      idx === 1 ? 'anim-delay-1' : idx === 2 ? 'anim-delay-2' : ''
                    } card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4 border border-transparent hover:border-dark-outline-variant/40`}
                  >
                    <header className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-title text-title-md text-dark-on-surface">
                          {acc.name}
                        </h3>
                        <p className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums mt-0.5">
                          Ekuitas {formatUsd(acc.equity)}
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

                    {/* Progress Bar */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-body text-body-sm text-dark-on-surface-variant">
                          {isFunded
                            ? `Profit Siap Payout (${acc.profit_split_pct}%)`
                            : `Target Profit (${acc.profit_target_pct}%)`}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                          {isFunded
                            ? formatUsd(acc.payout_ready, true)
                            : `${formatUsdCompact(acc.net_pnl, true)} / ${formatUsdCompact(
                                acc.profit_target_amount
                              )}`}
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                        <div
                          className={`anim-bar h-full rounded-full ${
                            acc.stage_label.toLowerCase().includes('step')
                              ? 'bg-dark-tertiary'
                              : 'bg-dark-primary'
                          }`}
                          style={{ width: `${Math.max(4, barWidth)}%` }}
                        />
                      </div>
                    </div>

                    <footer className="flex items-center justify-between pt-3 border-t border-dark-surface-container gap-2">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        DD Harian: {formatUsdCompact(acc.daily_dd_used)} /{' '}
                        {formatUsdCompact(acc.daily_dd_limit)}
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                        {isFunded
                          ? `Hari Trade: ${acc.trading_days_count} / ${acc.min_trading_days} min`
                          : `Max Loss: ${acc.max_loss_used_pct.toFixed(1)}% / ${acc.max_loss_limit_pct}%`}
                      </span>
                    </footer>
                  </Link>
                );
              })}

              {!loading && accounts.length === 0 && (
                <div className="bg-dark-surface-container-lowest rounded-md p-6 text-center text-dark-on-surface-variant font-body text-body-md">
                  Tidak ada akun pada filter fase ini.
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Equity Curve & Rule Compliance */}
          <div className="xl:col-span-7 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-dark-on-surface">
                Kurva Ekuitas &amp; Konsistensi
              </h2>
              <span className="font-label text-label-md text-dark-on-surface-variant">
                Desember 2026
              </span>
            </div>

            <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-6">
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-label text-label-md text-dark-on-surface-variant">
                    Pertumbuhan Kumulatif
                  </p>
                  <p className="font-mono text-headline-md text-dark-primary tabular-nums mt-0.5">
                    {kpis ? formatUsd(kpis.net_pnl, true) : '...'}
                  </p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                      Hari Terbaik
                    </p>
                    <p className="font-mono text-mono-sm text-dark-primary tabular-nums">
                      {kpis?.best_day?.date
                        ? `${formatUsd(kpis.best_day.pnl, true)} (${formatShortDate(
                            kpis.best_day.date
                          )})`
                        : '-'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-body text-body-sm text-dark-on-surface-variant">
                      Drawdown Maks
                    </p>
                    <p className="font-mono text-mono-sm text-dark-error tabular-nums">
                      {kpis?.worst_day?.date ? formatUsd(kpis.worst_day.pnl, true) : '-'}
                    </p>
                  </div>
                </div>
              </header>

              <EquityCurveChart points={data?.equity_curve || []} />

              {/* Rule Compliance Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-dark-surface-container">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Kepatuhan Aturan
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {kpis ? `${kpis.rule_compliance_pct.toFixed(1)}%` : '-'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Pair Paling Konsisten
                  </span>
                  <span className="font-label text-label-lg text-dark-on-surface tabular-nums">
                    {kpis?.best_pair?.pair
                      ? `${kpis.best_pair.pair} (${formatUsdCompact(
                          kpis.best_pair.pnl,
                          true
                        )})`
                      : '-'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Sesi Terbaik
                  </span>
                  <span className="font-label text-label-lg text-dark-on-surface">
                    {kpis?.best_session?.session || '-'}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* Recent Trades Table */}
        <section aria-label="Log transaksi terbaru" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-title-lg text-dark-on-surface">
              Transaksi Terbaru
            </h2>
            <Link
              href="/trades"
              className="inline-flex items-center gap-1 font-label text-label-md text-dark-primary hover:underline"
            >
              <span>Lihat semua log</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </Link>
          </div>

          <div className="bg-dark-surface-container-lowest rounded-md overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[720px]">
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
                    Akun
                  </th>
                  <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                    Setup &amp; Catatan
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
                {recentTrades.map((trade) => {
                  const isWin = trade.net_pnl >= 0;
                  return (
                    <tr
                      key={trade.id}
                      className="hover:bg-dark-surface-container-low transition-colors duration-state-change"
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
                      <td className="px-5 py-4 text-dark-on-surface-variant font-body text-body-md whitespace-nowrap">
                        {trade.account_name}
                      </td>
                      <td className="px-5 py-4 text-dark-on-surface-variant font-body text-body-md">
                        {trade.notes}
                      </td>
                      <td className="px-5 py-4 text-right text-dark-on-surface font-mono text-mono-sm tabular-nums whitespace-nowrap">
                        {formatRR(trade.rr_ratio)}
                      </td>
                      <td
                        className={`px-5 py-4 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap ${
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
      </div>

      <QuickLogModal
        open={modalOpen}
        accounts={accounts}
        onClose={() => setModalOpen(false)}
        onSaved={() => loadData(phase)}
      />
    </AppShell>
  );
}
