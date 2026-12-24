'use client';

import React from 'react';
import type { EquityPoint } from '@/lib/types';
import { formatShortDate } from '@/lib/format';

interface EquityCurveChartProps {
  points: EquityPoint[];
}

export default function EquityCurveChart({ points }: EquityCurveChartProps) {
  if (!points || points.length === 0) {
    return (
      <div className="h-[220px] flex items-center justify-center rounded bg-dark-surface-container-low text-dark-on-surface-variant font-body text-body-sm">
        Belum ada data ekuitas untuk ditampilkan.
      </div>
    );
  }

  const series = [
    { date: points[0].date, cumulative_pnl: 0, equity: points[0].equity },
    ...points,
  ];

  const width = 640;
  const height = 240;
  const padLeft = 52;
  const padRight = 20;
  const padTop = 24;
  const padBottom = 32;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const vals = series.map((p) => p.cumulative_pnl);
  const minVal = Math.min(0, ...vals);
  const maxVal = Math.max(1000, ...vals);
  const range = Math.max(1, maxVal - minVal);
  const yMax = maxVal + range * 0.1;
  const yMin = minVal - (minVal < 0 ? range * 0.1 : 0);
  const totalRange = Math.max(1, yMax - yMin);

  const toX = (i: number) =>
    series.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (series.length - 1)) * plotW;
  const toY = (v: number) => padTop + plotH - ((v - yMin) / totalRange) * plotH;

  const coords = series.map((p, i) => ({ x: toX(i), y: toY(p.cumulative_pnl), p }));
  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const baseZeroY = Math.min(padTop + plotH, Math.max(padTop, toY(0)));
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gridCount = 4;
  const gridTicks = Array.from({ length: gridCount + 1 }, (_, i) => {
    const val = yMin + (totalRange * i) / gridCount;
    return { y: toY(val), val };
  });

  const labelStep = Math.max(1, Math.floor((series.length - 1) / 4));
  const xLabels = coords.filter(
    (_, idx) => idx === 0 || idx === coords.length - 1 || idx % labelStep === 0
  );

  const fmtTick = (v: number) => {
    const k = v / 1000;
    if (Math.abs(v) < 50) return '$0';
    return `${v > 0 ? '+$' : '-$'}${Math.abs(k).toFixed(k % 1 === 0 ? 0 : 1)}k`;
  };

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Grafik kurva ekuitas kumulatif"
      >
        <defs>
          <linearGradient id="equityAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#96D5A3" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#96D5A3" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Horizontal Gridlines & Y labels */}
        {gridTicks.map((t, i) => (
          <g key={i}>
            <line
              x1={padLeft}
              y1={t.y}
              x2={width - padRight}
              y2={t.y}
              stroke="#272B27"
              strokeWidth="1"
            />
            <text
              x={0}
              y={t.y + 4}
              fill="#C0C9BE"
              fontFamily="Red Hat Mono, monospace"
              fontSize="11"
            >
              {fmtTick(t.val)}
            </text>
          </g>
        ))}

        {/* Baseline $0 */}
        <line
          x1={padLeft}
          y1={baseZeroY}
          x2={width - padRight}
          y2={baseZeroY}
          stroke="#404941"
          strokeWidth="1"
        />

        {/* Area & Line */}
        <path d={areaPath} fill="url(#equityAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke="#96D5A3"
          className="anim-draw"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Data points */}
        {coords.map((c, idx) => {
          const isLast = idx === coords.length - 1;
          const isMilestone = idx > 0 && idx % Math.max(2, Math.floor(coords.length / 4)) === 0;
          if (!isLast && !isMilestone) return null;
          return (
            <circle
              key={idx}
              cx={c.x}
              cy={c.y}
              r={isLast ? 4.5 : 3.5}
              fill={isLast ? '#96D5A3' : '#0C0F0C'}
              stroke={isLast ? '#0C0F0C' : '#96D5A3'}
              strokeWidth="2"
            />
          );
        })}

        {/* X-Axis Labels */}
        {xLabels.map((c, idx) => (
          <text
            key={idx}
            x={c.x}
            y={height - 8}
            textAnchor={
              idx === 0 ? 'start' : idx === xLabels.length - 1 ? 'end' : 'middle'
            }
            fill="#C0C9BE"
            fontFamily="Lato, sans-serif"
            fontSize="11"
          >
            {formatShortDate(c.p.date)}
          </text>
        ))}
      </svg>
    </div>
  );
}
