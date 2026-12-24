'use client';

import React from 'react';
import type { PropAccount } from '@/lib/types';
import { formatShortDate } from '@/lib/format';

interface AccountRulesChartProps {
  account: PropAccount;
}

export default function AccountRulesChart({ account }: AccountRulesChartProps) {
  const series = account.equity_series || [];
  const base = Number(account.initial_balance);
  const targetVal =
    account.phase === 'funded'
      ? Math.max(base * 1.1, account.equity * 1.03)
      : base + account.profit_target_amount;
  const maxLossVal = base - account.max_loss_limit;

  const width = 640;
  const height = 230;
  const padLeft = 58;
  const padRight = 20;
  const padTop = 28;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yMax = Math.max(targetVal, ...series.map((s) => s.equity));
  const yMin = Math.min(maxLossVal, ...series.map((s) => s.equity));
  const range = Math.max(1, yMax - yMin);

  const toX = (i: number) =>
    series.length <= 1 ? padLeft + plotW / 2 : padLeft + (i / (series.length - 1)) * plotW;
  const toY = (v: number) => padTop + plotH - ((v - yMin) / range) * plotH;

  const path = series
    .map((s, i) => `${i === 0 ? 'M' : 'L'} ${toX(i).toFixed(1)} ${toY(s.equity).toFixed(1)}`)
    .join(' ');

  const last = series[series.length - 1];
  const lastX = last ? toX(series.length - 1) : padLeft;
  const lastY = last ? toY(last.equity) : toY(base);

  const fmtK = (v: number) => `$${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 2)}k`;

  const xStep = Math.max(1, Math.floor(Math.max(series.length - 1, 1) / 3));
  const xTicks = series
    .map((s, i) => ({ s, i }))
    .filter(({ i }) => i === 0 || i === series.length - 1 || i % xStep === 0);

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik ekuitas akun terhadap garis target dan batas max loss"
      >
        {/* Target Line */}
        <line
          x1={padLeft}
          y1={toY(targetVal)}
          x2={width - padRight}
          y2={toY(targetVal)}
          stroke="#96D5A3"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={0}
          y={toY(targetVal) + 4}
          fill="#96D5A3"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          {fmtK(targetVal)}
        </text>

        {/* Baseline */}
        <line
          x1={padLeft}
          y1={toY(base)}
          x2={width - padRight}
          y2={toY(base)}
          stroke="#404941"
          strokeWidth="1"
        />
        <text
          x={0}
          y={toY(base) + 4}
          fill="#C0C9BE"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
        >
          {fmtK(base)}
        </text>

        {/* Max Loss Floor */}
        <line
          x1={padLeft}
          y1={toY(maxLossVal)}
          x2={width - padRight}
          y2={toY(maxLossVal)}
          stroke="#FFB4AB"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={0}
          y={toY(maxLossVal) + 4}
          fill="#FFB4AB"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          {fmtK(maxLossVal)}
        </text>

        {/* Equity Progression Line */}
        {series.length > 1 && (
          <path
            d={path}
            fill="none"
            stroke="#96D5A3"
            className="anim-draw"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Current Point */}
        <circle
          cx={lastX}
          cy={lastY}
          r="4.5"
          fill="#96D5A3"
          stroke="#0C0F0C"
          strokeWidth="2"
        />
        <text
          x={Math.min(width - padRight, lastX)}
          y={Math.max(16, lastY - 12)}
          textAnchor="end"
          fill="#96D5A3"
          fontFamily="Red Hat Mono, monospace"
          fontSize="11"
          fontWeight="600"
        >
          {fmtK(account.equity)}
        </text>

        {/* X Axis */}
        {xTicks.map(({ s, i }) => (
          <text
            key={i}
            x={toX(i)}
            y={height - 6}
            textAnchor={
              i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle'
            }
            fill="#C0C9BE"
            fontFamily="Lato, sans-serif"
            fontSize="11"
          >
            {formatShortDate(s.date)}
          </text>
        ))}
      </svg>
    </div>
  );
}
