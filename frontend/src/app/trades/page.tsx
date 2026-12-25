'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { api } from '@/lib/api';
import type { PropAccount, Trade } from '@/lib/types';
import { formatRR, formatTradeDateTime, formatUsd } from '@/lib/format';

export default function TradesLogPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [accountFilter, setAccountFilter] = useState('all');
  const [outcomeFilter, setOutcomeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTrades = useCallback(async () => {
    setLoading(true);
    try {
      const [accRes, tradeRes] = await Promise.all([
        api.getAccounts(),
        api.getTrades({
          account_id: accountFilter !== 'all' ? accountFilter : undefined,
          outcome: outcomeFilter !== 'all' ? outcomeFilter : undefined,
          search: search.trim() || undefined,
        }),
      ]);
      setAccounts(accRes.accounts);
      setTrades(tradeRes.trades);
    } finally {
      setLoading(false);
    }
  }, [accountFilter, outcomeFilter, search]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const totalPnl = trades.reduce((s, t) => s + Number(t.net_pnl || 0), 0);
  const wins = trades.filter((t) => t.net_pnl > 0).length;
  const winRate = trades.length ? (wins / trades.length) * 100 : 0;

  return (
    <AppShell accountCount={accounts.length || 3} mobileTitle="Log Transaksi">
      <div className="flex flex-col gap-gutter-lg">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface">
              Log Transaksi &amp; Riwayat Jurnal
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant">
              Telusuri seluruh eksekusi, filter berdasarkan akun atau hasil, lalu buka detail untuk review mendalam.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={api.getExportCsvUrl({
                account_id: accountFilter !== 'all' ? accountFilter : undefined,
                outcome: outcomeFilter !== 'all' ? outcomeFilter : undefined,
                search: search.trim() || undefined,
              })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                download
              </span>
              <span>Ekspor CSV</span>
            </a>
            <Link
              href="/trades/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                add
              </span>
              <span>Catat Trade</span>
            </Link>
          </div>
        </header>

        {/* Filter Bar + Mini Summary */}
        <section className="bg-dark-surface-container-lowest rounded-md p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pair, setup, kode, atau catatan..."
              className="w-full sm:w-64 rounded border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface font-body text-body-sm focus:border-dark-primary focus:ring-dark-primary"
            />
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              className="rounded border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:border-dark-primary focus:ring-dark-primary"
            >
              <option value="all">Semua Akun</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              value={outcomeFilter}
              onChange={(e) => setOutcomeFilter(e.target.value)}
              className="rounded border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:border-dark-primary focus:ring-dark-primary"
            >
              <option value="all">Semua Hasil</option>
              <option value="win">Profit (Win)</option>
              <option value="loss">Loss</option>
              <option value="be">Breakeven</option>
              <option value="open">Running</option>
            </select>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Total Ditampilkan
              </p>
              <p className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                {trades.length} trade · {winRate.toFixed(1)}% WR
              </p>
            </div>
            <div>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Net PnL
              </p>
              <p
                className={`font-mono text-mono-sm tabular-nums ${
                  totalPnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                }`}
              >
                {formatUsd(totalPnl, true)}
              </p>
            </div>
          </div>
        </section>

        {/* Full Trades Table */}
        <div className="bg-dark-surface-container-lowest rounded-md overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead className="bg-dark-surface-container-low">
              <tr>
                <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                  Kode &amp; Waktu
                </th>
                <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                  Pair
                </th>
                <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                  Arah
                </th>
                <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                  Akun &amp; Sesi
                </th>
                <th className="px-5 py-3.5 text-dark-on-surface-variant font-label text-label-md">
                  Setup &amp; Catatan
                </th>
                <th className="px-5 py-3.5 text-center text-dark-on-surface-variant font-label text-label-md">
                  Grade
                </th>
                <th className="px-5 py-3.5 text-right text-dark-on-surface-variant font-label text-label-md">
                  R:R
                </th>
                <th className="px-5 py-3.5 text-right text-dark-on-surface-variant font-label text-label-md">
                  Net PnL
                </th>
                <th className="px-5 py-3.5 text-center text-dark-on-surface-variant font-label text-label-md">
                  Aksi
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
                    <td className="px-5 py-4 whitespace-nowrap">
                      <Link href={`/trades/${trade.id}`} className="block group">
                        <span className="font-mono text-mono-sm text-dark-on-surface group-hover:text-dark-primary">
                          {trade.trade_code}
                        </span>
                        <span className="block font-mono text-body-sm text-dark-on-surface-variant tabular-nums">
                          {formatTradeDateTime(trade.entry_time)}
                        </span>
                      </Link>
                    </td>
                    <td className="px-5 py-4 font-label text-label-lg text-dark-on-surface">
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
                    <td className="px-5 py-4">
                      <span className="block font-body text-body-md text-dark-on-surface whitespace-nowrap">
                        {trade.account_name}
                      </span>
                      <span className="block font-body text-body-sm text-dark-on-surface-variant">
                        {trade.session}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-body text-body-md text-dark-on-surface-variant">
                        {trade.notes}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(trade.setup_tags || []).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded-full bg-dark-surface-container text-dark-on-surface-variant font-label text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-full bg-dark-surface-container-high text-dark-on-surface font-mono text-label-sm">
                        {trade.discipline_grade}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-mono text-mono-sm text-dark-on-surface tabular-nums whitespace-nowrap">
                      {formatRR(trade.rr_ratio)}
                    </td>
                    <td
                      className={`px-5 py-4 text-right font-mono text-mono-sm tabular-nums whitespace-nowrap ${
                        isWin ? 'text-dark-primary' : 'text-dark-error'
                      }`}
                    >
                      {formatUsd(trade.net_pnl, true)}
                    </td>
                    <td className="px-5 py-4 text-center whitespace-nowrap">
                      <Link
                        href={`/trades/${trade.id}/edit`}
                        aria-label={`Edit ${trade.trade_code}`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-dark-surface-container-low text-dark-on-surface hover:bg-dark-surface-container font-label text-label-sm transition-colors"
                      >
                        <span className="material-symbols-outlined text-base" aria-hidden="true">
                          edit
                        </span>
                        <span>Edit</span>
                      </Link>
                    </td>
                  </tr>
                );
              })}

              {!loading && trades.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="px-5 py-10 text-center text-dark-on-surface-variant font-body text-body-md"
                  >
                    Tidak ada transaksi yang sesuai filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
