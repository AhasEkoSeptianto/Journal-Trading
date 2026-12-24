'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import type { PropAccount } from '@/lib/types';
import { formatUsd } from '@/lib/format';

const SETUP_OPTIONS = [
  'London Sweep',
  'H1 FVG',
  'Break of Structure',
  'Order Block M15',
  'Supply / Demand',
];

export default function NewTradePage() {
  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [accountId, setAccountId] = useState('');
  const [pair, setPair] = useState('XAUUSD');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>('BUY');
  const [session, setSession] = useState('London Open');
  const [datetime, setDatetime] = useState('2026-12-24T14:30');
  const [entryPrice, setEntryPrice] = useState('2642.50');
  const [stopLoss, setStopLoss] = useState('2634.00');
  const [takeProfit, setTakeProfit] = useState('2666.30');
  const [lotSize, setLotSize] = useState('0.50');
  const [outcome, setOutcome] = useState<'win' | 'loss' | 'be' | 'open'>('win');
  const [netPnl, setNetPnl] = useState('1140.00');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'London Sweep',
    'H1 FVG',
  ]);
  const [emotion, setEmotion] = useState('Tenang & Disiplin');
  const [ruleRisk, setRuleRisk] = useState(true);
  const [ruleNoNews, setRuleNoNews] = useState(true);
  const [notes, setNotes] = useState(
    'Menunggu sweep likuiditas sesi London di area H1 FVG, entry setelah candle konfirmasi M15 ditutup kuat.'
  );
  const [saving, setSaving] = useState(false);
  const [savedTradeId, setSavedTradeId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.getAccounts().then((res) => {
      setAccounts(res.accounts);
      if (res.accounts.length > 0) setAccountId(res.accounts[0].id);
    });
  }, []);

  const selectedAccount = accounts.find((a) => a.id === accountId) || accounts[0];
  const entryNum = parseFloat(entryPrice) || 0;
  const slNum = parseFloat(stopLoss) || 0;
  const tpNum = parseFloat(takeProfit) || 0;
  const lotNum = parseFloat(lotSize) || 0;
  const pnlNum = parseFloat(netPnl) || 0;

  const riskDist = Math.abs(entryNum - slNum);
  const rewardDist = Math.abs(tpNum - entryNum);
  const rrCalc = riskDist > 0 ? rewardDist / riskDist : 0;
  const estimatedRiskUsd = pair.toUpperCase().includes('XAU')
    ? riskDist * lotNum * 100
    : riskDist > 0
    ? Math.max(100, riskDist * lotNum * 10000)
    : 425;
  const initialBal = selectedAccount?.initial_balance || 100000;
  const riskPct = initialBal > 0 ? (estimatedRiskUsd / initialBal) * 100 : 0;
  const impactPct = initialBal > 0 ? (pnlNum / initialBal) * 100 : 0;

  function toggleTag(tag: string) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedAccount) return;
    setSaving(true);
    setError('');
    setSavedTradeId(null);

    try {
      const res = await api.createTrade({
        account_id: selectedAccount.id,
        pair: pair.trim().toUpperCase(),
        direction,
        session,
        entry_time: new Date(`${datetime}:00+07:00`).toISOString(),
        entry_price: entryNum,
        stop_loss: slNum,
        take_profit: tpNum,
        lot_size: lotNum,
        risk_amount: Number(estimatedRiskUsd.toFixed(2)),
        outcome,
        net_pnl: pnlNum,
        rr_ratio: outcome === 'loss' ? -1.0 : outcome === 'be' ? 0 : Number(rrCalc.toFixed(2)),
        setup_tags: selectedTags,
        emotion,
        rule_risk_under_1pct: ruleRisk,
        rule_no_news: ruleNoNews,
        rule_daily_dd_safe: true,
        rule_followed_plan: emotion !== 'FOMO' && emotion !== 'Revenge',
        rule_no_revenge: emotion !== 'Revenge',
        notes,
        review_notes: notes,
      });
      setSavedTradeId(res.trade.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan trade');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface">
      {/* Contextual Top Header */}
      <header className="bg-dark-surface-container-low border-b border-dark-surface-container-high px-gutter-md py-4 lg:px-gutter-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Dashboard</span>
          </Link>

          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-dark-primary text-dark-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                candlestick_chart
              </span>
            </div>
            <span className="font-headline text-title-md text-dark-on-surface">
              JurnalProp
            </span>
          </Link>
        </div>
      </header>

      {/* Main Focused Form Container */}
      <main className="flex-1 px-gutter-md py-gutter-lg lg:px-gutter-xl lg:py-gutter-xl">
        <div className="max-w-4xl mx-auto flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-display-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              Catat Trade Baru
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              Lengkapi detail eksekusi, kalkulasi risiko, dan evaluasi setup untuk menjaga disiplin aturan prop firm.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            {/* Section 1: Akun & Instrumen */}
            <section className="anim-enter card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
              <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dark-surface-container">
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  1. Akun &amp; Instrumen
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-dark-secondary-container text-dark-primary font-mono text-label-sm tabular-nums">
                  Sisa DD Harian:{' '}
                  {selectedAccount ? formatUsd(selectedAccount.daily_dd_remaining) : '—'}
                </span>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-account" className="font-label text-label-md text-dark-on-surface">
                    Akun Prop Firm
                  </label>
                  <select
                    id="entry-account"
                    value={accountId}
                    onChange={(e) => setAccountId(e.target.value)}
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                  >
                    {accounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.phase === 'funded' ? 'Funded' : 'Challenge'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-pair" className="font-label text-label-md text-dark-on-surface">
                    Pair / Instrumen
                  </label>
                  <input
                    id="entry-pair"
                    type="text"
                    value={pair}
                    onChange={(e) => setPair(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-label text-label-lg uppercase focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-dark-on-surface">
                    Arah Posisi
                  </span>
                  <div
                    role="group"
                    aria-label="Pilih arah posisi"
                    className="grid grid-cols-2 gap-2 p-1 rounded bg-dark-surface-container"
                  >
                    <button
                      type="button"
                      aria-pressed={direction === 'BUY'}
                      onClick={() => setDirection('BUY')}
                      className={`py-2 rounded font-label text-label-md transition-colors ${
                        direction === 'BUY'
                          ? 'bg-dark-secondary-container text-dark-primary'
                          : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                      }`}
                    >
                      BUY (Long)
                    </button>
                    <button
                      type="button"
                      aria-pressed={direction === 'SELL'}
                      onClick={() => setDirection('SELL')}
                      className={`py-2 rounded font-label text-label-md transition-colors ${
                        direction === 'SELL'
                          ? 'bg-dark-error-container text-dark-on-error-container'
                          : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                      }`}
                    >
                      SELL (Short)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="entry-session" className="font-label text-label-md text-dark-on-surface">
                      Sesi Trading
                    </label>
                    <select
                      id="entry-session"
                      value={session}
                      onChange={(e) => setSession(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                    >
                      <option value="London Open">London Open</option>
                      <option value="New York Open">New York Open</option>
                      <option value="London-NY Overlap">London-NY Overlap</option>
                      <option value="Asia">Asia</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="entry-datetime" className="font-label text-label-md text-dark-on-surface">
                      Tanggal &amp; Jam
                    </label>
                    <input
                      id="entry-datetime"
                      type="datetime-local"
                      value={datetime}
                      onChange={(e) => setDatetime(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Eksekusi & Manajemen Risiko */}
            <section className="anim-enter anim-delay-1 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
              <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dark-surface-container">
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  2. Eksekusi &amp; Manajemen Risiko
                </h2>
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  R:R dihitung otomatis dari harga
                </span>
              </header>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-price" className="font-label text-label-md text-dark-on-surface">
                    Harga Entry
                  </label>
                  <input
                    id="entry-price"
                    type="number"
                    step="0.0001"
                    value={entryPrice}
                    onChange={(e) => setEntryPrice(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-sl" className="font-label text-label-md text-dark-on-surface">
                    Stop Loss (SL)
                  </label>
                  <input
                    id="entry-sl"
                    type="number"
                    step="0.0001"
                    value={stopLoss}
                    onChange={(e) => setStopLoss(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-tp" className="font-label text-label-md text-dark-on-surface">
                    Take Profit (TP)
                  </label>
                  <input
                    id="entry-tp"
                    type="number"
                    step="0.0001"
                    value={takeProfit}
                    onChange={(e) => setTakeProfit(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-lot" className="font-label text-label-md text-dark-on-surface">
                    Lot Size
                  </label>
                  <input
                    id="entry-lot"
                    type="number"
                    step="0.01"
                    value={lotSize}
                    onChange={(e) => setLotSize(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-outcome" className="font-label text-label-md text-dark-on-surface">
                    Status / Hasil Trade
                  </label>
                  <select
                    id="entry-outcome"
                    value={outcome}
                    onChange={(e) =>
                      setOutcome(e.target.value as 'win' | 'loss' | 'be' | 'open')
                    }
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                  >
                    <option value="win">Profit (Hit Take Profit)</option>
                    <option value="loss">Loss (Hit Stop Loss)</option>
                    <option value="be">Breakeven (SL+)</option>
                    <option value="open">Masih Berjalan (Running)</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-pnl" className="font-label text-label-md text-dark-on-surface">
                    Net PnL Aktual (USD)
                  </label>
                  <input
                    id="entry-pnl"
                    type="number"
                    step="0.01"
                    value={netPnl}
                    onChange={(e) => setNetPnl(e.target.value)}
                    required
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
              </div>

              {/* Live Risk Preview Strip */}
              <div className="rounded bg-dark-surface-container-low p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Rasio Risk : Reward
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    1 : {rrCalc.toFixed(2)}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Risiko per Trade
                  </span>
                  <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {riskPct.toFixed(2)}% ({formatUsd(estimatedRiskUsd)})
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Dampak ke Ekuitas
                  </span>
                  <span
                    className={`font-mono text-mono-md tabular-nums ${
                      pnlNum >= 0 ? 'text-dark-primary' : 'text-dark-error'
                    }`}
                  >
                    {formatUsd(pnlNum, true)} ({impactPct >= 0 ? '+' : ''}
                    {impactPct.toFixed(2)}%)
                  </span>
                </div>
              </div>
            </section>

            {/* Section 3: Setup, Psikologi & Kepatuhan Aturan */}
            <section className="anim-enter anim-delay-2 card-hover bg-dark-surface-container-lowest rounded-md p-6 flex flex-col gap-5">
              <header className="pb-3 border-b border-dark-surface-container">
                <h2 className="font-headline text-title-lg text-dark-on-surface">
                  3. Setup, Psikologi &amp; Kepatuhan Aturan
                </h2>
              </header>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-dark-on-surface">
                  Konfluensi / Setup
                </span>
                <div className="flex flex-wrap gap-2">
                  {SETUP_OPTIONS.map((tag) => {
                    const active = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-3 py-1.5 rounded-full font-label text-label-sm transition-colors ${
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="entry-emotion" className="font-label text-label-md text-dark-on-surface">
                    Kondisi Emosi Saat Entry
                  </label>
                  <select
                    id="entry-emotion"
                    value={emotion}
                    onChange={(e) => setEmotion(e.target.value)}
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                  >
                    <option value="Tenang & Disiplin">Tenang &amp; Disiplin</option>
                    <option value="Percaya Diri">Percaya Diri (Sesuai Rencana)</option>
                    <option value="Ragu-ragu">Ragu-ragu</option>
                    <option value="FOMO">FOMO (Takut Ketinggalan)</option>
                    <option value="Revenge">Revenge Trading</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-dark-on-surface">
                    Checklist Aturan Prop Firm
                  </span>
                  <div className="flex flex-col gap-2">
                    <label className="inline-flex items-center gap-2.5 font-body text-body-md text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ruleRisk}
                        onChange={(e) => setRuleRisk(e.target.checked)}
                        className="rounded border-dark-outline-variant text-dark-primary focus:ring-dark-primary bg-dark-surface-container-low"
                      />
                      <span>Risiko per trade tidak melebihi 1%</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 font-body text-body-md text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ruleNoNews}
                        onChange={(e) => setRuleNoNews(e.target.checked)}
                        className="rounded border-dark-outline-variant text-dark-primary focus:ring-dark-primary bg-dark-surface-container-low"
                      />
                      <span>Tidak entry 15 menit sebelum/sesudah news high-impact</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="entry-notes" className="font-label text-label-md text-dark-on-surface">
                  Catatan Eksekusi &amp; Evaluasi
                </label>
                <textarea
                  id="entry-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan alasan entry, konfirmasi timeframe, dan hal yang bisa diperbaiki..."
                  className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                />
              </div>
            </section>

            {error && (
              <div
                role="alert"
                className="rounded-md bg-dark-error-container text-dark-on-error-container px-5 py-3.5 font-label text-label-md"
              >
                {error}
              </div>
            )}

            {savedTradeId && (
              <div
                role="status"
                className="rounded-md bg-dark-secondary-container text-dark-primary px-5 py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    check_circle
                  </span>
                  <span className="font-label text-label-md">
                    Trade {pair.toUpperCase()} berhasil disimpan ke jurnal{' '}
                    {selectedAccount?.name}.
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <Link
                    href={`/trades/${savedTradeId}`}
                    className="font-label text-label-md underline"
                  >
                    Buka Review
                  </Link>
                  <Link href="/" className="font-label text-label-md underline">
                    Lihat Dashboard
                  </Link>
                </div>
              </div>
            )}

            {/* Form Footer */}
            <footer className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <Link
                href="/"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-dark-surface-container-low text-dark-on-surface border border-dark-outline-variant font-label text-label-lg hover:bg-dark-surface-container transition-colors"
              >
                <span>Batal</span>
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-lg hover:bg-dark-primary-container hover:text-dark-on-primary-container transition-colors disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  save
                </span>
                <span>{saving ? 'Menyimpan...' : 'Simpan ke Jurnal'}</span>
              </button>
            </footer>
          </form>
        </div>
      </main>
    </div>
  );
}
