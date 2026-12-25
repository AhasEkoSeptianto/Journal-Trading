'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import EntryImagesUploader from '@/components/EntryImagesUploader';
import type { PropAccount, Trade } from '@/lib/types';
import {
  formatUsd,
  getCurrentDateTimeLocal,
  toDateTimeLocal,
} from '@/lib/format';

const SETUP_OPTIONS = [
  'Break of Structure',
  'Retest Break of Structure',
  'Supply & Demand',
  'Momentum Candle',
];

interface TradeEntryFormProps {
  trade?: Trade | null;
}

export default function TradeEntryForm({ trade }: TradeEntryFormProps) {
  const router = useRouter();
  const isEdit = Boolean(trade);

  const [accounts, setAccounts] = useState<PropAccount[]>([]);
  const [accountId, setAccountId] = useState(trade?.account_id || '');
  const [pair, setPair] = useState(trade?.pair || 'XAUUSD');
  const [direction, setDirection] = useState<'BUY' | 'SELL'>(
    trade?.direction || 'BUY'
  );
  const [session, setSession] = useState(trade?.session || 'London Open');
  // Kosong saat SSR agar tidak terjadi hydration mismatch; langsung diisi tanggal & jam hari ini saat mount
  const [datetime, setDatetime] = useState(
    trade ? toDateTimeLocal(trade.entry_time) : ''
  );
  const [exitDatetime, setExitDatetime] = useState(
    trade?.exit_time ? toDateTimeLocal(trade.exit_time) : ''
  );
  const [entryPrice, setEntryPrice] = useState(
    trade ? String(trade.entry_price) : '2642.50'
  );
  const [stopLoss, setStopLoss] = useState(
    trade ? String(trade.stop_loss) : '2634.00'
  );
  const [takeProfit, setTakeProfit] = useState(
    trade ? String(trade.take_profit) : '2666.30'
  );
  const [exitPrice, setExitPrice] = useState(
    trade && trade.exit_price !== null && trade.exit_price !== undefined
      ? String(trade.exit_price)
      : ''
  );
  const [lotSize, setLotSize] = useState(
    trade ? String(trade.lot_size) : '0.50'
  );
  const [commissionSwap, setCommissionSwap] = useState(
    trade ? String(trade.commission_swap ?? -3.0) : '-3.00'
  );
  const [pips, setPips] = useState(trade ? String(trade.pips ?? 0) : '');
  const [maePips, setMaePips] = useState(
    trade ? String(trade.mae_pips ?? 0) : ''
  );
  const [mfePips, setMfePips] = useState(
    trade ? String(trade.mfe_pips ?? 0) : ''
  );
  const [outcome, setOutcome] = useState<'win' | 'loss' | 'be' | 'open'>(
    trade?.outcome || 'win'
  );
  const [netPnl, setNetPnl] = useState(
    trade ? String(trade.net_pnl) : '1140.00'
  );
  const [selectedTags, setSelectedTags] = useState<string[]>(
    trade ? trade.setup_tags || [] : ['Break of Structure', 'Retest Break of Structure']
  );
  const [emotion, setEmotion] = useState(trade?.emotion || 'Tenang & Disiplin');
  const [ruleRisk, setRuleRisk] = useState(trade?.rule_risk_under_1pct ?? true);
  const [ruleNoNews, setRuleNoNews] = useState(trade?.rule_no_news ?? true);
  const [ruleDailyDd, setRuleDailyDd] = useState(
    trade?.rule_daily_dd_safe ?? true
  );
  const [ruleFollowedPlan, setRuleFollowedPlan] = useState(
    trade?.rule_followed_plan ?? true
  );
  const [ruleNoRevenge, setRuleNoRevenge] = useState(
    trade?.rule_no_revenge ?? true
  );
  const [notes, setNotes] = useState(
    trade
      ? trade.notes || ''
      : 'Break of Structure terkonfirmasi, retest area Supply & Demand dengan Momentum Candle.'
  );
  const [reviewNotes, setReviewNotes] = useState(
    trade ? trade.review_notes || '' : ''
  );
  const [entryImages, setEntryImages] = useState<string[]>(
    trade ? trade.entry_images || [] : []
  );

  const [saving, setSaving] = useState(false);
  const [savedTradeId, setSavedTradeId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) {
      setDatetime(getCurrentDateTimeLocal());
    }
  }, [isEdit]);

  useEffect(() => {
    api.getAccounts().then((res) => {
      setAccounts(res.accounts);
      if (trade?.account_id) {
        setAccountId(trade.account_id);
      } else if (res.accounts.length > 0) {
        setAccountId(res.accounts[0].id);
      }
    });
  }, [trade?.account_id]);

  const selectedAccount =
    accounts.find((a) => a.id === accountId) || accounts[0];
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
      const effectiveDatetime = datetime || getCurrentDateTimeLocal();
      const entryIso = new Date(effectiveDatetime).toISOString();
      const exitIso =
        outcome === 'open'
          ? null
          : exitDatetime
          ? new Date(exitDatetime).toISOString()
          : trade?.exit_time || undefined;

      const payload: Record<string, unknown> = {
        account_id: selectedAccount.id,
        pair: pair.trim().toUpperCase(),
        direction,
        session,
        entry_time: entryIso,
        exit_time: exitIso,
        entry_price: entryNum,
        stop_loss: slNum,
        take_profit: tpNum,
        exit_price:
          outcome === 'open'
            ? null
            : exitPrice !== ''
            ? Number(exitPrice)
            : undefined,
        lot_size: lotNum,
        risk_amount: Number(estimatedRiskUsd.toFixed(2)),
        commission_swap: Number(commissionSwap) || 0,
        pips: pips !== '' ? Number(pips) : undefined,
        mae_pips: maePips !== '' ? Number(maePips) : undefined,
        mfe_pips: mfePips !== '' ? Number(mfePips) : undefined,
        outcome,
        net_pnl: pnlNum,
        rr_ratio:
          outcome === 'loss'
            ? -1.0
            : outcome === 'be'
            ? 0
            : Number(rrCalc.toFixed(2)),
        setup_tags: selectedTags,
        emotion,
        rule_risk_under_1pct: ruleRisk,
        rule_no_news: ruleNoNews,
        rule_daily_dd_safe: ruleDailyDd,
        rule_followed_plan: ruleFollowedPlan,
        rule_no_revenge: ruleNoRevenge,
        notes: notes.trim(),
        review_notes: isEdit ? reviewNotes.trim() : notes.trim(),
        entry_images: entryImages,
      };

      if (isEdit && trade) {
        await api.updateTrade(trade.id, payload);
        router.push(`/trades/${trade.id}`);
        router.refresh();
        return;
      }

      const res = await api.createTrade(payload);
      setSavedTradeId(res.trade.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan trade');
    } finally {
      setSaving(false);
    }
  }

  const backHref = isEdit && trade ? `/trades/${trade.id}` : '/';
  const backLabel =
    isEdit && trade ? 'Kembali ke Detail Trade' : 'Kembali ke Dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-dark-surface text-dark-on-surface">
      {/* Contextual Top Header */}
      <header className="bg-dark-surface-container-low border-b border-dark-surface-container-high px-gutter-md py-4 lg:px-gutter-xl">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-dark-surface-container-lowest text-dark-on-surface hover:bg-dark-surface-container font-label text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>{backLabel}</span>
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
              {isEdit && trade
                ? `Edit Transaksi ${trade.trade_code}`
                : 'Catat Trade Baru'}
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              {isEdit
                ? 'Ubah detail eksekusi, akun prop firm, waktu trade, risiko, atau evaluasi setup.'
                : 'Lengkapi detail eksekusi, kalkulasi risiko, dan evaluasi setup untuk menjaga disiplin aturan prop firm.'}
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
                      Tanggal &amp; Jam Entry
                    </label>
                    <input
                      id="entry-datetime"
                      type="datetime-local"
                      value={datetime}
                      onChange={(e) => setDatetime(e.target.value)}
                      required
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                </div>

                {isEdit && outcome !== 'open' && (
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="exit-datetime" className="font-label text-label-md text-dark-on-surface">
                      Tanggal &amp; Jam Exit (Opsional)
                    </label>
                    <input
                      id="exit-datetime"
                      type="datetime-local"
                      value={exitDatetime}
                      onChange={(e) => setExitDatetime(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                )}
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
                    step="any"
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
                    step="any"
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
                    step="any"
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

              {isEdit && (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-dark-surface-container">
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="exit-price" className="font-label text-label-sm text-dark-on-surface-variant">
                      Harga Exit
                    </label>
                    <input
                      id="exit-price"
                      type="number"
                      step="any"
                      value={exitPrice}
                      onChange={(e) => setExitPrice(e.target.value)}
                      placeholder="Opsional"
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="commission-swap" className="font-label text-label-sm text-dark-on-surface-variant">
                      Komisi &amp; Swap
                    </label>
                    <input
                      id="commission-swap"
                      type="number"
                      step="0.01"
                      value={commissionSwap}
                      onChange={(e) => setCommissionSwap(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="trade-pips" className="font-label text-label-sm text-dark-on-surface-variant">
                      Pips
                    </label>
                    <input
                      id="trade-pips"
                      type="number"
                      step="0.1"
                      value={pips}
                      onChange={(e) => setPips(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="mae-pips" className="font-label text-label-sm text-dark-on-surface-variant">
                      MAE (pips)
                    </label>
                    <input
                      id="mae-pips"
                      type="number"
                      step="0.1"
                      value={maePips}
                      onChange={(e) => setMaePips(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor="mfe-pips" className="font-label text-label-sm text-dark-on-surface-variant">
                      MFE (pips)
                    </label>
                    <input
                      id="mfe-pips"
                      type="number"
                      step="0.1"
                      value={mfePips}
                      onChange={(e) => setMfePips(e.target.value)}
                      className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm tabular-nums focus:border-dark-primary focus:ring-dark-primary"
                    />
                  </div>
                </div>
              )}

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
                  {Array.from(new Set([...SETUP_OPTIONS, ...selectedTags])).map((tag) => {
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
                    <label className="inline-flex items-center gap-2.5 font-body text-body-md text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ruleDailyDd}
                        onChange={(e) => setRuleDailyDd(e.target.checked)}
                        className="rounded border-dark-outline-variant text-dark-primary focus:ring-dark-primary bg-dark-surface-container-low"
                      />
                      <span>Batas daily drawdown aman</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 font-body text-body-md text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ruleFollowedPlan}
                        onChange={(e) => setRuleFollowedPlan(e.target.checked)}
                        className="rounded border-dark-outline-variant text-dark-primary focus:ring-dark-primary bg-dark-surface-container-low"
                      />
                      <span>Eksekusi sesuai trading plan</span>
                    </label>
                    <label className="inline-flex items-center gap-2.5 font-body text-body-md text-dark-on-surface cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ruleNoRevenge}
                        onChange={(e) => setRuleNoRevenge(e.target.checked)}
                        className="rounded border-dark-outline-variant text-dark-primary focus:ring-dark-primary bg-dark-surface-container-low"
                      />
                      <span>Bebas revenge trading</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="entry-notes" className="font-label text-label-md text-dark-on-surface">
                  Catatan Eksekusi
                </label>
                <textarea
                  id="entry-notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tuliskan alasan entry, konfirmasi timeframe, dan ringkasan eksekusi..."
                  className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                />
              </div>

              <div className="pt-2 border-t border-dark-surface-container">
                <EntryImagesUploader
                  images={entryImages}
                  onChange={setEntryImages}
                />
              </div>

              {isEdit && (
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="review-notes" className="font-label text-label-md text-dark-on-surface">
                    Catatan Review &amp; Evaluasi
                  </label>
                  <textarea
                    id="review-notes"
                    rows={3}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Pelajaran yang didapat dari transaksi ini..."
                    className="rounded border-dark-outline-variant bg-dark-surface-container-lowest text-dark-on-surface font-body text-body-md focus:border-dark-primary focus:ring-dark-primary"
                  />
                </div>
              )}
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
                href={backHref}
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
                <span>
                  {saving
                    ? 'Menyimpan...'
                    : isEdit
                    ? 'Simpan Perubahan'
                    : 'Simpan ke Jurnal'}
                </span>
              </button>
            </footer>
          </form>
        </div>
      </main>
    </div>
  );
}
