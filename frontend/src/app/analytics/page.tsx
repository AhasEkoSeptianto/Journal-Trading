'use client';

import React, { useCallback, useEffect, useState } from 'react';
import AppShell from '@/components/AppShell';
import { api } from '@/lib/api';
import type { AnalyticsGroupRow, AnalyticsResponse, PropAccount } from '@/lib/types';
import { formatUsd, formatUsdCompact } from '@/lib/format';

function BreakdownCard({
  title,
  subtitle,
  rows,
}: {
  title: string;
  subtitle: string;
  rows: AnalyticsGroupRow[];
}) {
  const maxAbs = Math.max(1, ...rows.map((r) => Math.abs(r.pnl)));

  return (
    <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
      <header className="pb-3 border-b border-dark-surface-container">
        <h2 className="font-headline text-title-lg text-dark-on-surface">{title}</h2>
        <p className="font-body text-body-sm text-dark-on-surface-variant">{subtitle}</p>
      </header>

      <div className="flex flex-col gap-4">
        {rows.map((row) => {
          const isPos = row.pnl >= 0;
          const pct = Math.max(6, (Math.abs(row.pnl) / maxAbs) * 100);
          return (
            <div key={row.name} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-label text-label-md text-dark-on-surface">
                    {row.name}
                  </span>
                  <span className="ml-2 font-body text-body-sm text-dark-on-surface-variant tabular-nums">
                    {row.trades_count} trade · WR {row.win_rate.toFixed(0)}% · PF{' '}
                    {row.profit_factor.toFixed(2)}
                  </span>
                </div>
                <span
                  className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                    isPos ? 'text-dark-primary' : 'text-dark-error'
                  }`}
                >
                  {formatUsdCompact(row.pnl, true)}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                <div
                  className={`anim-bar h-full rounded-full ${
                    isPos ? 'bg-dark-primary' : 'bg-dark-error'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}

        {rows.length === 0 && (
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Belum ada data pada kategori ini.
          </p>
        )}
      </div>
    </article>
  );
}

export default function AnalyticsPage() {
  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [accountFilter, setAccountFilter] = useState('all');
  const [data, setData] = useState<AnalyticsResponse | null>(null);

  const loadAnalytics = useCallback(async () => {
    const [accRes, anaRes] = await Promise.all([
      api.getAccounts(),
      api.getAnalytics(accountFilter),
    ]);
    setAccounts(accRes.accounts);
    setData(anaRes);
  }, [accountFilter]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const bestSetup = data?.by_setup?.[0];
  const bestPair = data?.by_pair?.[0];

  return (
    <AppShell accountCount={accounts.length || 3} mobileTitle="Evaluasi & Setup">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface">
              Evaluasi &amp; Analisis Setup
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Identifikasi konfluensi terbaik, sesi paling menguntungkan, serta korelasi emosi dengan hasil trading Anda.
            </p>
          </div>
          <select
            value={accountFilter}
            onChange={(e) => setAccountFilter(e.target.value)}
            aria-label="Filter akun prop firm"
            className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:border-dark-primary focus:ring-dark-primary self-start lg:self-auto"
          >
            <option value="all">Semua Akun ({accounts.length || 3})</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.slug}>
                {a.name}
              </option>
            ))}
          </select>
        </header>

        {/* Top Highlight KPIs */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          <article className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-2">
            <span className="font-label text-label-md text-dark-on-surface-variant">
              Setup Paling Menguntungkan
            </span>
            <p className="font-headline text-headline-md text-dark-on-surface">
              {bestSetup?.name || '-'}
            </p>
            <p className="font-mono text-mono-sm text-dark-primary tabular-nums">
              {bestSetup
                ? `${formatUsd(bestSetup.pnl, true)} · WR ${bestSetup.win_rate.toFixed(1)}%`
                : '-'}
            </p>
          </article>

          <article className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-2">
            <span className="font-label text-label-md text-dark-on-surface-variant">
              Pair Performa Tertinggi
            </span>
            <p className="font-headline text-headline-md text-dark-on-surface">
              {bestPair?.name || '-'}
            </p>
            <p className="font-mono text-mono-sm text-dark-primary tabular-nums">
              {bestPair
                ? `${formatUsd(bestPair.pnl, true)} · ${bestPair.trades_count} trade`
                : '-'}
            </p>
          </article>

          <article className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-2">
            <span className="font-label text-label-md text-dark-on-surface-variant">
              Rata-rata Kepatuhan Aturan
            </span>
            <p className="font-mono text-mono-lg text-dark-primary tabular-nums">
              {data ? `${data.avg_compliance_pct.toFixed(1)}%` : '...'}
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Berdasarkan {data?.total_trades || 0} transaksi yang tercatat
            </p>
          </article>
        </section>

        {/* Breakdowns Grid */}
        <section className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg">
          <BreakdownCard
            title="Performa Berdasarkan Setup"
            subtitle="Akumulasi Net PnL dan Win Rate per konfluensi trading"
            rows={data?.by_setup || []}
          />
          <BreakdownCard
            title="Performa Berdasarkan Pair"
            subtitle="Distribusi profit/loss untuk tiap instrumen"
            rows={data?.by_pair || []}
          />
          <BreakdownCard
            title="Performa Berdasarkan Sesi"
            subtitle="Waktu eksekusi paling konsisten sepanjang bulan"
            rows={data?.by_session || []}
          />
          <BreakdownCard
            title="Korelasi Emosi & Hasil"
            subtitle="Dampak kondisi psikologis terhadap kualitas eksekusi"
            rows={data?.by_emotion || []}
          />
        </section>

        {/* Discipline Rule Adherence */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg">
          <article className="xl:col-span-7 bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
            <header className="pb-3 border-b border-dark-surface-container">
              <h2 className="font-headline text-title-lg text-dark-on-surface">
                Kepatuhan Checklist Aturan Prop Firm
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Persentase transaksi yang mematuhi setiap aturan disiplin
              </p>
            </header>

            <div className="flex flex-col gap-4">
              {(data?.rule_stats || []).map((rs) => (
                <div key={rs.key} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-body text-body-md text-dark-on-surface">
                      {rs.label}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                      {rs.passed}/{rs.total} ({rs.rate.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-dark-surface-container overflow-hidden">
                    <div
                      className={`anim-bar h-full rounded-full ${
                        rs.rate >= 90
                          ? 'bg-dark-primary'
                          : rs.rate >= 75
                          ? 'bg-dark-tertiary'
                          : 'bg-dark-error'
                      }`}
                      style={{ width: `${rs.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="xl:col-span-5 bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
            <header className="pb-3 border-b border-dark-surface-container">
              <h2 className="font-headline text-title-lg text-dark-on-surface">
                Distribusi Grade Disiplin
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Kualitas eksekusi dari A+ hingga D
              </p>
            </header>

            <div className="flex flex-col gap-3">
              {(data?.by_grade || []).map((g) => (
                <div
                  key={g.name}
                  className="flex items-center justify-between p-3 rounded bg-dark-surface-container-low"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container-high font-mono text-label-lg text-dark-on-surface">
                      {g.name}
                    </span>
                    <div>
                      <p className="font-label text-label-md text-dark-on-surface">
                        {g.trades_count} Transaksi
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Win Rate {g.win_rate.toFixed(0)}%
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      g.pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                    }`}
                  >
                    {formatUsd(g.pnl, true)}
                  </span>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>
    </AppShell>
  );
}
