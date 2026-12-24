'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { api } from '@/lib/api';
import type { CalendarDay, CalendarResponse, PropAccount } from '@/lib/types';
import {
  formatMonthYear,
  formatPercent,
  formatRR,
  formatShortDate,
  formatUsd,
  formatUsdCompact,
} from '@/lib/format';

export default function CalendarPage() {
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(12);
  const [accountFilter, setAccountFilter] = useState('all');
  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [data, setData] = useState<CalendarResponse | null>(null);
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);

  const loadCalendar = useCallback(async () => {
    const [accRes, calRes] = await Promise.all([
      api.getAccounts(),
      api.getCalendar(year, month, accountFilter),
    ]);
    setAccounts(accRes.accounts);
    setData(calRes);
    setSelectedDay(null);
  }, [year, month, accountFilter]);

  useEffect(() => {
    loadCalendar();
  }, [loadCalendar]);

  function prevMonth() {
    if (month === 1) {
      setYear((y) => y - 1);
      setMonth(12);
    } else {
      setMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (month === 12) {
      setYear((y) => y + 1);
      setMonth(1);
    } else {
      setMonth((m) => m + 1);
    }
  }

  const summary = data?.summary;

  return (
    <AppShell accountCount={accounts.length || 3} mobileTitle="Kalender PnL">
      <div className="flex flex-col gap-gutter-lg">
        {/* Header */}
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              Kalender PnL &amp; Konsistensi Harian
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Evaluasi distribusi hari profit dan loss serta ringkasan performa mingguan di seluruh akun prop firm.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <select
              value={accountFilter}
              onChange={(e) => setAccountFilter(e.target.value)}
              aria-label="Filter akun prop firm"
              className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-md py-2 pl-3 pr-8 focus:border-dark-primary focus:ring-dark-primary"
            >
              <option value="all">Semua Akun ({accounts.length || 3})</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.slug}>
                  {a.name}
                </option>
              ))}
            </select>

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
        </header>

        {/* Top 3 Monthly KPI Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Net PnL {formatMonthYear(year, month)}
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-dark-secondary-container text-dark-primary font-mono text-label-sm tabular-nums">
                {summary ? formatPercent(summary.return_pct, true) : '...'}
              </span>
            </header>
            <div>
              <p
                className={`font-mono text-mono-lg tabular-nums ${
                  (summary?.net_pnl || 0) >= 0 ? 'text-dark-primary' : 'text-dark-error'
                }`}
              >
                {summary ? formatUsd(summary.net_pnl, true) : '...'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                {summary
                  ? `Total ${summary.total_trades} transaksi di ${summary.active_days} hari aktif`
                  : '-'}
              </p>
            </div>
          </article>

          <article className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Rasio Hari Profit
              </h2>
              <span className="font-label text-label-sm text-dark-on-surface-variant tabular-nums">
                {summary ? `${summary.active_days} Hari Aktif` : '...'}
              </span>
            </header>
            <div>
              <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {summary ? `${summary.win_day_rate.toFixed(1)}%` : '...'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                {summary
                  ? `${summary.profit_days} Hari Profit · ${summary.loss_days} Hari Loss`
                  : '-'}
              </p>
            </div>
          </article>

          <article className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-label text-label-md text-dark-on-surface-variant">
                Rata-rata PnL Harian
              </h2>
              <span className="font-label text-label-sm text-dark-primary tabular-nums">
                Terbaik {summary?.best_day?.date ? formatUsdCompact(summary.best_day.pnl, true) : '-'}
              </span>
            </header>
            <div>
              <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                {summary ? formatUsd(summary.avg_daily_pnl, true) : '...'}
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                Loss harian terbesar:{' '}
                {summary?.worst_day?.date ? formatUsd(summary.worst_day.pnl, true) : '-'}
              </p>
            </div>
          </article>
        </section>

        {/* Calendar Grid + Weekly Summary */}
        <section className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-headline-md text-dark-on-surface">
                {formatMonthYear(year, month)}
              </h2>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  aria-label="Bulan sebelumnya"
                  className="w-8 h-8 rounded bg-dark-surface-container-low text-dark-on-surface-variant hover:bg-dark-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  aria-label="Bulan berikutnya"
                  className="w-8 h-8 rounded bg-dark-surface-container-low text-dark-on-surface-variant hover:bg-dark-surface-container flex items-center justify-center"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-dark-secondary-container inline-block" />
                Hari Profit
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-dark-error-container inline-block" />
                Hari Loss
              </span>
              <span className="inline-flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                <span className="w-3 h-3 rounded-sm bg-dark-surface-container-low inline-block" />
                Tidak Ada Trade
              </span>
            </div>
          </header>

          <div className="overflow-x-auto">
            <div className="min-w-[820px] flex flex-col gap-2">
              {/* Header row */}
              <div className="grid grid-cols-8 gap-2 text-center">
                {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min', 'Ringkasan'].map(
                  (h) => (
                    <div
                      key={h}
                      className="py-2 font-label text-label-md text-dark-on-surface-variant"
                    >
                      {h}
                    </div>
                  )
                )}
              </div>

              {/* Weeks */}
              {(data?.weeks || []).map((week) => (
                <div key={week.week_number} className="grid grid-cols-8 gap-2">
                  {week.days.map((day, idx) => {
                    if (!day.in_month) {
                      return (
                        <div
                          key={idx}
                          className="min-h-[88px] rounded bg-dark-surface-dim/40"
                        />
                      );
                    }
                    const hasTrades = day.trades_count > 0;
                    const isProfit = day.pnl > 0;
                    const isLoss = day.pnl < 0;
                    const isSelected = selectedDay?.date === day.date;

                    return (
                      <button
                        key={day.date || idx}
                        type="button"
                        onClick={() => hasTrades && setSelectedDay(day)}
                        className={`min-h-[88px] rounded p-2.5 flex flex-col justify-between text-left transition-colors ${
                          isProfit
                            ? 'bg-dark-secondary-container/70 hover:bg-dark-secondary-container'
                            : isLoss
                            ? 'bg-dark-error-container/60 hover:bg-dark-error-container/80'
                            : 'bg-dark-surface-container-low cursor-default'
                        } ${isSelected ? 'ring-2 ring-dark-primary' : ''}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-body-sm text-dark-on-surface-variant">
                            {day.day}
                          </span>
                          {hasTrades && (
                            <span className="font-label text-xs text-dark-on-surface-variant">
                              {day.trades_count}t
                            </span>
                          )}
                        </div>
                        {hasTrades ? (
                          <div>
                            <p
                              className={`font-mono text-mono-sm font-semibold tabular-nums ${
                                isProfit
                                  ? 'text-dark-primary'
                                  : isLoss
                                  ? 'text-dark-error'
                                  : 'text-dark-on-surface'
                              }`}
                            >
                              {formatUsdCompact(day.pnl, true)}
                            </p>
                            <p className="font-body text-xs text-dark-on-surface-variant">
                              {day.wins}W · {day.losses}L
                            </p>
                          </div>
                        ) : (
                          <span className="font-body text-xs text-dark-outline">—</span>
                        )}
                      </button>
                    );
                  })}

                  {/* Weekly Summary Cell */}
                  <div className="min-h-[88px] rounded bg-dark-surface-container p-2.5 flex flex-col justify-between border border-dark-surface-container-high">
                    <span className="font-label text-xs text-dark-on-surface-variant">
                      Minggu {week.week_number}
                    </span>
                    <div>
                      <p
                        className={`font-mono text-mono-sm font-semibold tabular-nums ${
                          week.summary.pnl > 0
                            ? 'text-dark-primary'
                            : week.summary.pnl < 0
                            ? 'text-dark-error'
                            : 'text-dark-on-surface-variant'
                        }`}
                      >
                        {week.summary.trades_count > 0
                          ? formatUsdCompact(week.summary.pnl, true)
                          : '$0'}
                      </p>
                      <p className="font-body text-xs text-dark-on-surface-variant">
                        {week.summary.active_days} hari · {week.summary.trades_count} trade
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Selected Day Trades Breakdown */}
        {selectedDay && (
          <section className="anim-enter bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4 border border-dark-outline-variant/40">
            <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dark-surface-container">
              <div>
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  Detail Transaksi — {formatShortDate(selectedDay.date || '')} {year}
                </h2>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {selectedDay.trades_count} transaksi ({selectedDay.wins} Win ·{' '}
                  {selectedDay.losses} Loss)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`font-mono text-headline-md tabular-nums ${
                    selectedDay.pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                  }`}
                >
                  {formatUsd(selectedDay.pnl, true)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="w-8 h-8 rounded bg-dark-surface-container-low text-dark-on-surface-variant flex items-center justify-center"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            </header>

            <div className="divide-y divide-dark-surface-container">
              {selectedDay.trades.map((t) => (
                <Link
                  key={t.id}
                  href={`/trades/${t.id}`}
                  className="py-3 flex flex-wrap items-center justify-between gap-4 hover:bg-dark-surface-container-low px-2 rounded transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {t.trade_code}
                    </span>
                    <span className="font-label text-label-lg text-dark-on-surface">
                      {t.pair}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-label text-xs ${
                        t.direction === 'BUY'
                          ? 'bg-dark-secondary-container text-dark-primary'
                          : 'bg-dark-error-container text-dark-on-error-container'
                      }`}
                    >
                      {t.direction}
                    </span>
                    <span className="font-body text-body-sm text-dark-on-surface-variant">
                      {t.account_name}
                    </span>
                  </div>
                  <div className="flex items-center gap-5">
                    <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                      {formatRR(t.rr_ratio)}
                    </span>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        t.net_pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                      }`}
                    >
                      {formatUsd(t.net_pnl, true)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
