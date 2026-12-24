'use client';

import React from 'react';
import type { Trade } from '@/lib/types';
import { formatPrice } from '@/lib/format';

interface TradeExecutionMapProps {
  trade: Trade;
}

export default function TradeExecutionMap({ trade }: TradeExecutionMapProps) {
  const isBuy = trade.direction === 'BUY';
  const isWin = trade.outcome === 'win' || trade.net_pnl > 0;
  const entry = Number(trade.entry_price);
  const sl = Number(trade.stop_loss);
  const tp = Number(trade.take_profit);

  const high = Math.max(entry, sl, tp);
  const low = Math.min(entry, sl, tp);
  const pad = Math.max((high - low) * 0.14, 0.0001);
  const yMax = high + pad;
  const yMin = low - pad;
  const range = Math.max(yMax - yMin, 0.0001);

  const chartTop = 26;
  const chartBottom = 208;
  const chartH = chartBottom - chartTop;
  const toY = (price: number) =>
    chartTop + chartH - ((price - yMin) / range) * chartH;

  const yEntry = toY(entry);
  const yTp = toY(tp);
  const ySl = toY(sl);

  const profitRectY = Math.min(yEntry, yTp);
  const profitRectH = Math.abs(yEntry - yTp);
  const riskRectY = Math.min(yEntry, ySl);
  const riskRectH = Math.abs(yEntry - ySl);

  const endPriceY = isWin ? yTp : trade.outcome === 'loss' ? ySl : yEntry;
  const mid1Y = yEntry + (endPriceY - yEntry) * 0.25;
  const mid2Y = yEntry + (endPriceY - yEntry) * 0.55;
  const mid3Y = yEntry + (endPriceY - yEntry) * 0.8;
  const preY = yEntry + (isBuy ? -10 : 10);
  const preDipY = yEntry + (isBuy ? 14 : -14);

  const pricePath = `M 76 ${preY.toFixed(1)} L 116 ${preDipY.toFixed(1)} L 156 ${(
    (preDipY + yEntry) /
    2
  ).toFixed(1)} L 196 ${yEntry.toFixed(1)} L 250 ${mid1Y.toFixed(1)} L 296 ${(
    mid1Y + (isWin ? (isBuy ? 10 : -10) : 0)
  ).toFixed(1)} L 352 ${mid2Y.toFixed(1)} L 404 ${(
    mid2Y + (isBuy ? -8 : 8)
  ).toFixed(1)} L 448 ${mid3Y.toFixed(1)} L 496 ${endPriceY.toFixed(1)}`;

  const ticks = [high, (high + low) / 2, low];

  return (
    <div className="w-full rounded bg-dark-surface-container-low p-4">
      <svg
        viewBox="0 0 600 240"
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label={`Diagram level Entry, Stop Loss, dan Take Profit pada ${trade.pair}`}
      >
        {/* Profit Zone */}
        <rect
          x="64"
          y={profitRectY}
          width="446"
          height={Math.max(4, profitRectH)}
          fill="#1F3525"
          fillOpacity="0.55"
        />
        {/* Risk Zone */}
        <rect
          x="64"
          y={riskRectY}
          width="446"
          height={Math.max(4, riskRectH)}
          fill="#690005"
          fillOpacity="0.45"
        />

        {/* TP Line */}
        <line
          x1="64"
          y1={yTp}
          x2="510"
          y2={yTp}
          stroke="#96D5A3"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x="518"
          y={yTp + 4}
          fill="#96D5A3"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          TP {formatPrice(tp, trade.pair)}
        </text>

        {/* Entry Line */}
        <line
          x1="64"
          y1={yEntry}
          x2="510"
          y2={yEntry}
          stroke="#E1E3DD"
          strokeWidth="1.5"
        />
        <text
          x="518"
          y={yEntry + 4}
          fill="#E1E3DD"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          EN {formatPrice(entry, trade.pair)}
        </text>

        {/* SL Line */}
        <line
          x1="64"
          y1={ySl}
          x2="510"
          y2={ySl}
          stroke="#FFB4AB"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x="518"
          y={ySl + 4}
          fill="#FFB4AB"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          SL {formatPrice(sl, trade.pair)}
        </text>

        {/* Simulated Price Path */}
        <path
          d={pricePath}
          fill="none"
          stroke="#E1E3DD"
          className="anim-draw"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Entry Marker */}
        <circle
          cx="196"
          cy={yEntry}
          r="5"
          fill="#96D5A3"
          stroke="#0C0F0C"
          strokeWidth="2"
        />
        <text
          x="166"
          y={yEntry - 10}
          fill="#96D5A3"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="11"
          fontWeight="700"
        >
          Entry {trade.direction}
        </text>

        {/* Exit Marker */}
        <circle
          cx="496"
          cy={endPriceY}
          r="5"
          fill={isWin ? '#96D5A3' : '#FFB4AB'}
          stroke="#0C0F0C"
          strokeWidth="2"
        />
        <text
          x="456"
          y={Math.max(16, endPriceY - 10)}
          fill={isWin ? '#96D5A3' : '#FFB4AB'}
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="11"
          fontWeight="700"
        >
          {isWin ? 'Exit TP' : trade.outcome === 'loss' ? 'Exit SL' : 'Exit'}
        </text>

        {/* Y-axis ticks */}
        {ticks.map((tick, idx) => (
          <text
            key={idx}
            x="2"
            y={toY(tick) + 4}
            fill="#C0C9BE"
            fontFamily="Red Hat Mono, monospace"
            fontSize="10"
          >
            {formatPrice(tick, trade.pair)}
          </text>
        ))}
      </svg>
    </div>
  );
}
