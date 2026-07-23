"use client";
import { useId } from "react";
import type { ReactNode } from "react";

/* ---------------- helpers ---------------- */

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0].x.toFixed(2)},${pts[0].y.toFixed(2)}`;
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const cx = (p0.x + p1.x) / 2;
    d += ` C${cx.toFixed(2)},${p0.y.toFixed(2)} ${cx.toFixed(2)},${p1.y.toFixed(2)} ${p1.x.toFixed(2)},${p1.y.toFixed(2)}`;
  }
  return d;
}

/* ---------------- Spark ---------------- */

export function Spark({
  data, w = 110, h = 34, color = "var(--color-pine-500)", fill = true, sw = 2,
}: {
  data: number[]; w?: number; h?: number; color?: string; fill?: boolean; sw?: number;
}) {
  const id = useId();
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pad = 3;
  const pts = data.map((v, i) => ({
    x: pad + (i * (w - pad * 2)) / (data.length - 1),
    y: pad + (1 - (v - min) / span) * (h - pad * 2),
  }));
  const line = smoothPath(pts);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} className="overflow-visible">
      {fill && (
        <>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.28" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L${pts[pts.length - 1].x},${h} L${pts[0].x},${h} Z`} fill={`url(#${id})`} />
        </>
      )}
      <path d={line} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} className="draw-path" />
    </svg>
  );
}

/* ---------------- Trend (area line with axes) ---------------- */

export function Trend({
  data, labels, h = 150, color = "var(--color-pine-500)", unit = "",
}: {
  data: number[]; labels?: string[]; h?: number; color?: string; unit?: string;
}) {
  const id = useId();
  const w = 320;
  const padL = 30, padR = 12, padT = 12, padB = labels ? 22 : 10;
  const min = Math.min(...data) * 0.98;
  const max = Math.max(...data) * 1.02;
  const span = max - min || 1;
  const pts = data.map((v, i) => ({
    x: padL + (i * (w - padL - padR)) / (data.length - 1),
    y: padT + (1 - (v - min) / span) * (h - padT - padB),
  }));
  const line = smoothPath(pts);
  const last = pts[pts.length - 1];
  const gridLines = 3;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.30" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {Array.from({ length: gridLines + 1 }).map((_, i) => {
        const y = padT + (i * (h - padT - padB)) / gridLines;
        const val = max - (i * span) / gridLines;
        return (
          <g key={i}>
            <line x1={padL} x2={w - padR} y1={y} y2={y} stroke="rgb(22 40 31 / 0.09)" strokeDasharray="3 4" />
            <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="8.5" fill="rgb(22 40 31 / 0.45)" className="font-mono">
              {val.toFixed(val >= 100 ? 0 : 1)}{unit}
            </text>
          </g>
        );
      })}
      <path d={`${line} L${last.x},${h - padB} L${pts[0].x},${h - padB} Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" pathLength={1} className="draw-path" />
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2.6" fill="#fff" stroke={color} strokeWidth="1.8">
          <title>{data[i]}{unit}</title>
        </circle>
      ))}
      <circle cx={last.x} cy={last.y} r="4" fill={color} className="opacity-90">
        <animate attributeName="r" values="3.4;5.2;3.4" dur="2s" repeatCount="indefinite" />
      </circle>
      {labels?.map((l, i) =>
        i % Math.ceil(labels.length / 8) === 0 ? (
          <text key={i} x={pts[i].x} y={h - 6} textAnchor="middle" fontSize="8.5" fill="rgb(22 40 31 / 0.45)" className="font-mono">
            {l}
          </text>
        ) : null,
      )}
    </svg>
  );
}

/* ---------------- Bars ---------------- */

export function Bars({
  data, h = 150, color = "var(--color-pine-500)", format = (v: number) => String(v),
}: {
  data: { label: string; value: number }[]; h?: number; color?: string; format?: (v: number) => string;
}) {
  const w = 340;
  const padB = 20, padT = 14;
  const max = Math.max(...data.map((d) => d.value)) * 1.08;
  const bw = (w - 20) / data.length;
  const active = data.reduce((m, d, i) => (d.value > data[m].value ? i : m), 0);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full overflow-visible group/bars">
      {data.map((d, i) => {
        const bh = ((h - padB - padT) * d.value) / max;
        const x = 10 + i * bw + bw * 0.22;
        const y = h - padB - bh;
        const isActive = i === active;
        return (
          <g key={d.label} className="cursor-pointer">
            <rect
              x={x} y={y} width={bw * 0.56} height={bh} rx="4"
              fill={color} opacity={isActive ? 1 : 0.55}
              className="grow-bar transition-opacity duration-200 hover:opacity-100"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <title>{d.label}: {format(d.value)}</title>
            </rect>
            <text x={x + bw * 0.28} y={y - 5} textAnchor="middle" fontSize="8.5"
              className="font-mono" fill="rgb(22 40 31 / 0.55)" opacity={isActive ? 1 : 0}>
              {format(d.value)}
            </text>
            <text x={x + bw * 0.28} y={h - 6} textAnchor="middle" fontSize="8.5"
              fill={isActive ? "var(--color-ink)" : "rgb(22 40 31 / 0.45)"} className="font-mono">
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- Donut ---------------- */

export function Donut({
  segments, size = 150, thickness = 16, center,
}: {
  segments: { value: number; color: string; label: string }[];
  size?: number; thickness?: number; center?: ReactNode;
}) {
  const total = segments.reduce((n, s) => n + s.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(22 40 31 / 0.08)" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const frac = s.value / total;
          const dash = `${frac * c} ${c}`;
          const off = -acc * c;
          acc += frac;
          return (
            <circle
              key={i} cx={size / 2} cy={size / 2} r={r} fill="none"
              stroke={s.color} strokeWidth={thickness} strokeDasharray={dash} strokeDashoffset={off}
              strokeLinecap="butt" className="transition-all duration-700"
            >
              <title>{s.label}: {s.value} ({Math.round(frac * 100)}%)</title>
            </circle>
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{center}</div>
    </div>
  );
}

/* ---------------- Horizontal comparison bar ---------------- */

export function HBar({
  label, value, max, color = "var(--color-pine-500)", right, delay = 0,
}: {
  label: ReactNode; value: number; max: number; color?: string; right?: ReactNode; delay?: number;
}) {
  return (
    <div className="group">
      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 text-ink/70">{label}</span>
        <span className="font-mono text-[11px] font-semibold text-ink/80">{right ?? value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink/8">
        <div
          className="grow-x h-full rounded-full transition-all duration-300 group-hover:brightness-110"
          style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color, animationDelay: `${delay}ms` }}
        />
      </div>
    </div>
  );
}

/* ---------------- Heatmap ---------------- */

export function Heat({
  rows, rowLabels, colLabels, colorFor,
}: {
  rows: number[][]; rowLabels: string[]; colLabels: string[];
  colorFor: (v: number) => string;
}) {
  return (
    <div className="overflow-x-auto">
      <div className="inline-grid gap-1" style={{ gridTemplateColumns: `44px repeat(${colLabels.length}, 1fr)` }}>
        <div />
        {colLabels.map((c) => (
          <div key={c} className="pb-1 text-center font-mono text-[9px] text-ink/45">{c}</div>
        ))}
        {rows.map((row, ri) => (
          <FragmentRow key={ri} row={row} label={rowLabels[ri]} colorFor={colorFor} />
        ))}
      </div>
    </div>
  );
}

function FragmentRow({
  row, label, colorFor,
}: {
  row: number[]; label: string; colorFor: (v: number) => string;
}) {
  return (
    <>
      <div className="flex items-center font-mono text-[10px] font-semibold text-ink/60">{label}</div>
      {row.map((v, ci) => (
        <div
          key={ci}
          title={`${label} · ${v}%`}
          className="h-5 min-w-5 cursor-pointer rounded-[4px] transition-transform duration-150 hover:scale-110 hover:shadow"
          style={{ background: colorFor(v) }}
        />
      ))}
    </>
  );
}
