'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import TradeExecutionMap from '@/components/TradeExecutionMap';
import { api } from '@/lib/api';
import type { Trade } from '@/lib/types';
import {
  formatDuration,
  formatFullDateTimeRange,
  formatPercent,
  formatPrice,
  formatRR,
  formatUsd,
} from '@/lib/format';

export default function TradeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id || '');

  const [trade, setTrade] = useState<Trade | null>(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);
  const [error, setError] = useState('');
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const loadTrade = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getTrade(id);
      setTrade(res.trade);
      setReviewNotes(res.trade.review_notes || res.trade.notes || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaksi tidak ditemukan');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) loadTrade();
  }, [id, loadTrade]);

  async function handleSaveReview(e: React.FormEvent) {
    e.preventDefault();
    if (!trade) return;
    setSaving(true);
    setSavedMsg(false);
    try {
      const res = await api.updateTrade(trade.id, { review_notes: reviewNotes });
      setTrade(res.trade);
      setSavedMsg(true);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!trade) return;
    const confirmed = window.confirm(
      `Hapus transaksi ${trade.trade_code} (${trade.pair})?`
    );
    if (!confirmed) return;
    await api.deleteTrade(trade.id);
    router.push('/trades');
  }

  const ruleScore = trade
    ? [
        trade.rule_risk_under_1pct,
        trade.rule_no_news,
        trade.rule_daily_dd_safe,
        trade.rule_followed_plan,
        trade.rule_no_revenge,
      ].filter(Boolean).length
    : 0;

  const initialBal = trade?.account_initial_balance || 100000;
  const pnlPctOfAccount = trade ? (trade.net_pnl / initialBal) * 100 : 0;
  const riskPctOfAccount = trade ? (trade.risk_amount / initialBal) * 100 : 0;

  return (
    <AppShell mobileTitle="Detail Trade">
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
            {trade && (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-dark-error hover:underline"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  delete
                </span>
                <span>Hapus Trade</span>
              </button>
            )}
          </div>

          {trade && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface">
                    {trade.pair}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      trade.direction === 'BUY'
                        ? 'bg-dark-secondary-container text-dark-primary'
                        : 'bg-dark-error-container text-dark-on-error-container'
                    }`}
                  >
                    {trade.direction}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-dark-tertiary-container text-dark-on-tertiary-container font-label text-label-sm">
                    {trade.account_name}
                  </span>
                </div>
                <p className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  ID {trade.trade_code} ·{' '}
                  {formatFullDateTimeRange(trade.entry_time, trade.exit_time)} · Sesi{' '}
                  {trade.session}
                </p>
              </div>

              <Link
                href={`/trades/${trade.id}/edit`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  edit
                </span>
                <span>Edit Transaksi</span>
              </Link>
            </div>
          )}
        </header>

        {loading && (
          <div className="bg-dark-surface-container-lowest rounded-md p-10 text-center text-dark-on-surface-variant">
            Memuat detail transaksi...
          </div>
        )}

        {error && (
          <div className="bg-dark-error-container text-dark-on-error-container rounded-md p-6">
            {error}
          </div>
        )}

        {trade && (
          <>
            {/* Key Trade Outcome Metrics */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
              <article className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    Net PnL Realisasi
                  </h2>
                  <span
                    className={`px-2 py-0.5 rounded-full font-label text-label-sm ${
                      trade.outcome === 'win'
                        ? 'bg-dark-secondary-container text-dark-primary'
                        : trade.outcome === 'loss'
                        ? 'bg-dark-error-container text-dark-on-error-container'
                        : 'bg-dark-surface-container text-dark-on-surface-variant'
                    }`}
                  >
                    {trade.outcome === 'win'
                      ? 'Hit TP'
                      : trade.outcome === 'loss'
                      ? 'Hit SL'
                      : trade.outcome === 'be'
                      ? 'Breakeven'
                      : 'Running'}
                  </span>
                </header>
                <div>
                  <p
                    className={`font-mono text-mono-lg tabular-nums ${
                      trade.net_pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                    }`}
                  >
                    {formatUsd(trade.net_pnl, true)}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                    {formatPercent(pnlPctOfAccount, true)} terhadap saldo awal{' '}
                    {formatUsd(initialBal)}
                  </p>
                </div>
              </article>

              <article className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    Risk : Reward Tercapai
                  </h2>
                  <span className="font-label text-label-sm text-dark-on-surface-variant tabular-nums">
                    {trade.pips > 0 ? `+${trade.pips}` : trade.pips} pips
                  </span>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                    {formatRR(trade.rr_ratio)}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1 tabular-nums">
                    Risiko awal {formatUsd(trade.risk_amount)} (
                    {riskPctOfAccount.toFixed(2)}%)
                  </p>
                </div>
              </article>

              <article className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col justify-between gap-2 h-full">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-label text-label-md text-dark-on-surface-variant">
                    Skor Disiplin Eksekusi
                  </h2>
                  <span className="px-2 py-0.5 rounded-full bg-dark-secondary-container text-dark-primary font-label text-label-sm">
                    {trade.discipline_grade} Setup
                  </span>
                </header>
                <div>
                  <p className="font-mono text-mono-lg text-dark-on-surface tabular-nums">
                    {ruleScore} / 5
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface-variant mt-1">
                    {ruleScore === 5
                      ? 'Seluruh aturan prop firm terpenuhi'
                      : `${5 - ruleScore} poin aturan perlu diperbaiki`}
                  </p>
                </div>
              </article>
            </section>

            {/* 2-Column Detail Grid */}
            <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
              {/* Left Column */}
              <div className="xl:col-span-7 flex flex-col gap-gutter-lg">
                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4">
                  <header className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-headline text-title-lg text-dark-on-surface">
                        Peta Level Eksekusi (M15)
                      </h2>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        Zona risiko vs target profit pada {trade.pair} sesi{' '}
                        {trade.session}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                      {Number(trade.lot_size).toFixed(2)} Lot
                    </span>
                  </header>

                  <TradeExecutionMap trade={trade} />
                </article>

                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4">
                  <h2 className="font-headline text-title-lg text-dark-on-surface">
                    Parameter Eksekusi
                  </h2>
                  <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-dark-surface-container">
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Harga Entry
                      </dt>
                      <dd className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                        {formatPrice(trade.entry_price, trade.pair)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Harga Exit
                      </dt>
                      <dd
                        className={`font-mono text-mono-md tabular-nums ${
                          trade.net_pnl >= 0 ? 'text-dark-primary' : 'text-dark-error'
                        }`}
                      >
                        {trade.exit_price !== null
                          ? formatPrice(trade.exit_price, trade.pair)
                          : '-'}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Stop Loss
                      </dt>
                      <dd className="font-mono text-mono-md text-dark-error tabular-nums">
                        {formatPrice(trade.stop_loss, trade.pair)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Lot Size
                      </dt>
                      <dd className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                        {Number(trade.lot_size).toFixed(2)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Durasi Posisi
                      </dt>
                      <dd className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {formatDuration(trade.entry_time, trade.exit_time)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Komisi &amp; Swap
                      </dt>
                      <dd className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {formatUsd(trade.commission_swap)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Max Adverse (MAE)
                      </dt>
                      <dd className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {trade.mae_pips} pips
                      </dd>
                    </div>
                    <div>
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        Max Favorable (MFE)
                      </dt>
                      <dd className="font-mono text-mono-sm text-dark-primary tabular-nums">
                        +{Math.abs(trade.mfe_pips)} pips
                      </dd>
                    </div>
                  </dl>
                </article>
              </div>

              {/* Right Column */}
              <div className="xl:col-span-5 flex flex-col gap-gutter-lg">
                {/* Rule Compliance */}
                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4">
                  <header className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-title-lg text-dark-on-surface">
                      Kepatuhan Aturan Prop Firm
                    </h2>
                    <span
                      className={`material-symbols-outlined text-title-lg ${
                        ruleScore === 5 ? 'text-dark-primary' : 'text-dark-tertiary'
                      }`}
                      aria-hidden="true"
                    >
                      verified
                    </span>
                  </header>

                  <ul className="flex flex-col gap-3">
                    {[
                      {
                        label: 'Risiko per trade ≤ 1.0%',
                        ok: trade.rule_risk_under_1pct,
                        val: `${riskPctOfAccount.toFixed(2)}%`,
                      },
                      {
                        label: 'Batas Daily Drawdown aman',
                        ok: trade.rule_daily_dd_safe,
                        val: trade.rule_daily_dd_safe ? 'Aman' : 'Melebihi',
                      },
                      {
                        label: 'Bebas jendela News High-Impact',
                        ok: trade.rule_no_news,
                        val: trade.rule_no_news ? 'Patuh' : 'Melanggar',
                      },
                      {
                        label: 'Eksekusi sesuai trading plan',
                        ok: trade.rule_followed_plan,
                        val: trade.rule_followed_plan ? 'Patuh' : 'Impulsif',
                      },
                      {
                        label: 'Bebas revenge trading',
                        ok: trade.rule_no_revenge,
                        val: trade.rule_no_revenge ? 'Patuh' : 'Terindikasi',
                      },
                    ].map((r, i) => (
                      <li
                        key={r.label}
                        className={`flex items-center justify-between gap-3 py-2 ${
                          i < 4 ? 'border-b border-dark-surface-container' : ''
                        }`}
                      >
                        <span className="flex items-center gap-2 font-body text-body-md text-dark-on-surface">
                          <span
                            className={`material-symbols-outlined text-title-md ${
                              r.ok ? 'text-dark-primary' : 'text-dark-error'
                            }`}
                            aria-hidden="true"
                          >
                            {r.ok ? 'check_circle' : 'cancel'}
                          </span>
                          <span>{r.label}</span>
                        </span>
                        <span
                          className={`font-mono text-mono-sm tabular-nums ${
                            r.ok ? 'text-dark-primary' : 'text-dark-error'
                          }`}
                        >
                          {r.val}
                        </span>
                      </li>
                    ))}
                  </ul>
                </article>

                {/* Review Form */}
                <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
                  <h2 className="font-headline text-title-lg text-dark-on-surface">
                    Review Setup &amp; Psikologi
                  </h2>

                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-dark-on-surface-variant">
                      Konfluensi Setup
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {(trade.setup_tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1 rounded-full bg-dark-secondary-container text-dark-on-secondary-container font-label text-label-sm"
                        >
                          {tag}
                        </span>
                      ))}
                      <span className="px-3 py-1 rounded-full bg-dark-surface-container text-dark-on-surface font-label text-label-sm">
                        {trade.emotion}
                      </span>
                    </div>
                  </div>

                  <form onSubmit={handleSaveReview} className="flex flex-col gap-3">
                    <label
                      htmlFor="review-notes"
                      className="font-label text-label-md text-dark-on-surface"
                    >
                      Catatan &amp; Pelajaran Trade
                    </label>
                    <textarea
                      id="review-notes"
                      rows={4}
                      value={reviewNotes}
                      onChange={(e) => setReviewNotes(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                    />

                    {savedMsg && (
                      <div
                        role="status"
                        className="rounded bg-dark-secondary-container text-dark-primary px-3 py-2 font-label text-label-sm"
                      >
                        Catatan review berhasil diperbarui.
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors disabled:opacity-60"
                      >
                        <span>{saving ? 'Menyimpan...' : 'Simpan Review'}</span>
                      </button>
                    </div>
                  </form>
                </article>

                {/* Screenshot Alasan Entry (Cloudinary Gallery) */}
                {(trade.entry_images || []).length > 0 && (
                  <article className="bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-4">
                    <header className="flex items-center justify-between gap-2">
                      <h2 className="font-headline text-title-lg text-dark-on-surface">
                        Screenshot Alasan Entry
                      </h2>
                      <span className="font-label text-label-sm text-dark-on-surface-variant tabular-nums">
                        {trade.entry_images!.length} gambar
                      </span>
                    </header>
                    <div className="grid grid-cols-2 gap-3">
                      {trade.entry_images!.map((url, idx) => (
                        <button
                          key={`${url}-${idx}`}
                          type="button"
                          onClick={() => setLightboxUrl(url)}
                          className="rounded overflow-hidden border border-dark-surface-container-high bg-dark-surface-container-low aspect-video hover:border-dark-primary transition-colors"
                          title="Klik untuk memperbesar"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Screenshot alasan entry ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  </article>
                )}
              </div>
            </section>
          </>
        )}
      </div>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-dark-surface-container-lowest/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div
            className="relative max-w-5xl max-h-[90vh] w-full flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Tutup pratinjau"
              className="self-end w-9 h-9 rounded-full bg-dark-surface-container-high text-dark-on-surface flex items-center justify-center"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightboxUrl}
              alt="Pratinjau screenshot alasan entry"
              className="max-h-[82vh] w-auto rounded-md border border-dark-surface-container-high object-contain"
            />
          </div>
        </div>
      )}
    </AppShell>
  );
}
