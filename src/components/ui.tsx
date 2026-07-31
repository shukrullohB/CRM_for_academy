"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import {
  AlertTriangle, Bell, CheckCircle2, ChevronDown, ChevronUp, Info, X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* ---------------- formatters ---------------- */

export const fmtInt = (n: number) => new Intl.NumberFormat("en-US").format(n);

/** Full amount with a space every 3 digits: 4 000 000 */
export const fmtAmount = (n: number) =>
  Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

export const fmtUZS = (n: number) => `${fmtAmount(n)} so'm`;

export const parseAmount = (s: string) => Number(s.replace(/\s/g, "")) || 0;

export function MoneyInput({
  value,
  onChange,
  className = "",
  placeholder = "0",
  ...rest
}: {
  value: string;
  onChange: (raw: string) => void;
  className?: string;
  placeholder?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  const display = value ? fmtAmount(parseAmount(value)) : "";
  return (
    <input
      {...rest}
      type="text"
      inputMode="numeric"
      className={className}
      placeholder={placeholder}
      value={display}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
    />
  );
}

/* ---------------- toast system ---------------- */

export type ToastTone = "success" | "info" | "warn" | "error";
interface Toast { id: number; title: string; desc?: string; tone: ToastTone }

const ToastCtx = createContext<(t: Omit<Toast, "id">) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

const toneIcon: Record<ToastTone, LucideIcon> = {
  success: CheckCircle2, info: Info, warn: AlertTriangle, error: Bell,
};
const toneColor: Record<ToastTone, string> = {
  success: "text-pine-500", info: "text-lake-500", warn: "text-gold-600", error: "text-coral-500",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-80 flex-col gap-2">
        {toasts.map((t) => {
          const Icon = toneIcon[t.tone];
          return (
            <div
              key={t.id}
              className="anim-slidein pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-white/95 p-3.5 shadow-lift backdrop-blur"
            >
              <Icon size={18} className={`${toneColor[t.tone]} mt-0.5 shrink-0`} />
              <div className="min-w-0">
                <p className="text-[13px] font-semibold text-ink">{t.title}</p>
                {t.desc && <p className="mt-0.5 text-xs text-ink/60">{t.desc}</p>}
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
                className="ml-auto rounded-md p-1 text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                <X size={13} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------------- reveal on scroll ---------------- */

export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } },
      { threshold: 0.08 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${inView ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ---------------- Card ---------------- */

export function Card({
  title, icon, action, children, className = "", collapsible = false, pad = true,
}: {
  title?: ReactNode; icon?: ReactNode; action?: ReactNode; children: ReactNode;
  className?: string; collapsible?: boolean; pad?: boolean;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className={`lift rounded-2xl border border-line bg-white ${className}`}>
      {(title || action || collapsible) && (
        <div className="flex items-center gap-2.5 border-b border-line/70 px-5 py-3.5">
          {icon && <span className="text-pine-600">{icon}</span>}
          <h3 className="font-display text-[15px] font-bold tracking-tight text-ink">{title}</h3>
          <div className="ml-auto flex items-center gap-2">{action}</div>
          {collapsible && (
            <button
              onClick={() => setOpen((o) => !o)}
              className={`rounded-lg p-1.5 text-ink/40 transition-all hover:bg-pine-50 hover:text-pine-700 ${open ? "" : "-rotate-180"}`}
              aria-label="Collapse"
            >
              <ChevronDown size={15} />
            </button>
          )}
        </div>
      )}
      <div className={`${open ? "" : "hidden"} ${pad ? "p-5" : ""}`}>{children}</div>
    </div>
  );
}

/* ---------------- PageHead ---------------- */

export function PageHead({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="anim-rise mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-[28px] leading-tight font-extrabold tracking-tight text-ink sm:text-[32px]">{title}</h1>
        {sub && <p className="mt-1 max-w-xl text-sm text-ink/55">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------- Stat card with count-up ---------------- */

export function useCountUp(target: number, dur = 900) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setVal(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return val;
}

export function Stat({
  label, value, icon: Icon, tone = "pine", delta, up, spark, hint, onClick,
}: {
  label: string; value: number; icon: LucideIcon; tone?: "pine" | "gold" | "coral" | "lake";
  delta?: string; up?: boolean; spark?: number[]; hint?: string; onClick?: () => void;
}) {
  const n = useCountUp(value);
  const tones = {
    pine: "bg-pine-50 text-pine-700 group-hover:bg-pine-600",
    gold: "bg-gold-50 text-gold-700 group-hover:bg-gold-500",
    coral: "bg-coral-50 text-coral-600 group-hover:bg-coral-500",
    lake: "bg-lake-50 text-lake-600 group-hover:bg-lake-500",
  } as const;
  return (
    <button
      onClick={onClick}
      className="group lift relative w-full overflow-hidden rounded-2xl border border-line bg-white p-4 text-left"
      title={hint}
    >
      <div className="flex items-start justify-between">
        <span className={`flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-300 group-hover:text-white ${tones[tone]}`}>
          <Icon size={17} strokeWidth={2.2} />
        </span>
        {delta && (
          <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${up ? "bg-pine-50 text-pine-700" : "bg-coral-50 text-coral-600"}`}>
            {up ? "▲" : "▼"} {delta}
          </span>
        )}
      </div>
      <p className="font-display mt-3 text-[26px] leading-none font-extrabold tracking-tight text-ink tabular">{fmtInt(n)}</p>
      <p className="mt-1.5 text-xs font-medium text-ink/50">{label}</p>
    </button>
  );
}

/* ---------------- Badge / Chip / Btn ---------------- */

const badgeTones: Record<string, string> = {
  green: "bg-pine-50 text-pine-700 border-pine-200",
  red: "bg-coral-50 text-coral-600 border-coral-200",
  amber: "bg-gold-50 text-gold-800 border-gold-200",
  blue: "bg-lake-50 text-lake-700 border-lake-200",
  gray: "bg-ink/5 text-ink/60 border-line",
  dark: "bg-pine-900 text-pine-50 border-pine-800",
};

export function Badge({ tone = "gray", children, dot = false }: { tone?: keyof typeof badgeTones; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10.5px] font-bold whitespace-nowrap ${badgeTones[tone]}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function Chip({
  active, onClick, children, icon: Icon, count,
}: {
  active?: boolean; onClick?: () => void; children: ReactNode; icon?: LucideIcon; count?: number;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
        active
          ? "border-pine-800 bg-pine-900 text-white shadow-sm"
          : "border-line bg-white text-ink/60 hover:border-pine-300 hover:bg-pine-50 hover:text-pine-800"
      }`}
    >
      {Icon && <Icon size={13} strokeWidth={2.4} />}
      {children}
      {count !== undefined && (
        <span className={`rounded-full px-1.5 font-mono text-[10px] font-bold ${active ? "bg-white/20" : "bg-ink/8"}`}>{count}</span>
      )}
    </button>
  );
}

export function Btn({
  variant = "outline", icon: Icon, children, onClick, size = "md", type = "button", disabled, className = "",
}: {
  variant?: "primary" | "gold" | "outline" | "ghost" | "danger";
  icon?: LucideIcon; children?: ReactNode; onClick?: () => void;
  size?: "sm" | "md" | "lg"; type?: "button" | "submit"; disabled?: boolean; className?: string;
}) {
  const v = {
    primary: "bg-pine-900 text-white hover:bg-pine-700 shadow-sm hover:shadow",
    gold: "bg-gold-500 text-ink hover:bg-gold-400 shadow-sm hover:shadow font-bold",
    outline: "border border-line bg-white text-ink/75 hover:border-pine-400 hover:text-pine-800 hover:bg-pine-50",
    ghost: "text-ink/60 hover:bg-ink/6 hover:text-ink",
    danger: "bg-coral-500 text-white hover:bg-coral-600 shadow-sm",
  }[variant];
  const s = { sm: "px-2.5 py-1.5 text-xs gap-1.5", md: "px-3.5 py-2 text-[13px] gap-2", lg: "px-5 py-2.5 text-sm gap-2" }[size];
  return (
    <button
      type={type} onClick={onClick} disabled={disabled}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 ${v} ${s} ${className}`}
    >
      {Icon && <Icon size={size === "sm" ? 13 : 15} strokeWidth={2.3} />}
      {children}
    </button>
  );
}

/* ---------------- Avatar ---------------- */

const avatarHues = [152, 210, 38, 280, 0, 180, 95, 330, 25, 250];

export function Avatar({
  name, size = 36, hue, online, ring = false, className = "",
}: {
  name: string; size?: number; hue?: number; online?: boolean; ring?: boolean; className?: string;
}) {
  const initials = name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const h = hue ?? avatarHues[(name.charCodeAt(0) + name.length) % avatarHues.length];
  return (
    <span className={`relative inline-block shrink-0 ${className}`}>
      <span
        className={`flex items-center justify-center rounded-full font-display font-bold text-white select-none ${ring ? "ring-2 ring-white" : ""}`}
        style={{
          width: size, height: size, fontSize: size * 0.36,
          background: `linear-gradient(135deg, hsl(${h} 55% 42%), hsl(${h + 24} 60% 32%))`,
        }}
      >
        {initials}
      </span>
      {online !== undefined && (
        <span
          className={`absolute -right-0.5 -bottom-0.5 rounded-full border-2 border-white ${online ? "live-dot bg-emerald-400" : "bg-ink/25"}`}
          style={{ width: size * 0.3, height: size * 0.3 }}
        />
      )}
    </span>
  );
}

/* ---------------- Ring (radial progress) ---------------- */

export function Ring({
  value, size = 92, stroke = 9, color = "var(--color-pine-500)", children,
}: {
  value: number; size?: number; stroke?: number; color?: string; children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(value), 80);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgb(22 40 31 / 0.09)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeDasharray={c} strokeDashoffset={c - (c * v) / 100} strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/* ---------------- Progress bar ---------------- */

export function Bar({ value, color = "var(--color-pine-500)", h = 6, className = "" }: { value: number; color?: string; h?: number; className?: string }) {
  const [w, setW] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setW(value), 60);
    return () => clearTimeout(t);
  }, [value]);
  return (
    <div className={`overflow-hidden rounded-full bg-ink/8 ${className}`} style={{ height: h }}>
      <div className="h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${Math.min(100, w)}%`, background: color }} />
    </div>
  );
}

/* ---------------- Tabs ---------------- */

export function Tabs({
  tabs, active, onChange, className = "",
}: {
  tabs: { id: string; label: string; icon?: LucideIcon; count?: number }[];
  active: string; onChange: (id: string) => void; className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-1 rounded-xl border border-line bg-white p-1 ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all duration-200 ${
            active === t.id ? "bg-pine-900 text-white shadow" : "text-ink/55 hover:bg-pine-50 hover:text-pine-800"
          }`}
        >
          {t.icon && <t.icon size={13} strokeWidth={2.4} />}
          {t.label}
          {t.count !== undefined && (
            <span className={`rounded-full px-1.5 font-mono text-[10px] ${active === t.id ? "bg-white/20" : "bg-ink/8"}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Modal ---------------- */

export function Modal({
  open, onClose, title, children, width = "max-w-2xl",
}: {
  open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; width?: string;
}) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-pine-950/45 p-4 backdrop-blur-[3px] sm:p-8" onClick={onClose}>
      <div className={`anim-pop w-full ${width} rounded-2xl border border-line bg-white shadow-2xl`} onClick={(e) => e.stopPropagation()}>
        {title && (
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="font-display text-lg font-extrabold tracking-tight text-ink">{title}</div>
            <button onClick={onClose} className="rounded-lg p-1.5 text-ink/40 transition-colors hover:bg-coral-50 hover:text-coral-600">
              <X size={17} />
            </button>
          </div>
        )}
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

/* ---------------- Misc ---------------- */

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded-md border border-line bg-ink/4 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink/50">{children}</kbd>;
}

export function Dot({ className = "bg-emerald-400" }: { className?: string }) {
  return <span className={`live-dot inline-block h-2 w-2 rounded-full ${className}`} />;
}

export function Empty({ icon: Icon, title, sub }: { icon: LucideIcon; title: string; sub?: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line py-10 text-center">
      <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-pine-50 text-pine-500">
        <Icon size={20} />
      </span>
      <p className="text-sm font-bold text-ink/70">{title}</p>
      {sub && <p className="mt-1 max-w-xs text-xs text-ink/45">{sub}</p>}
    </div>
  );
}

export function RiskMeter({ value }: { value: number }) {
  const color = value >= 60 ? "var(--color-coral-500)" : value >= 30 ? "var(--color-gold-500)" : "var(--color-pine-500)";
  return (
    <div className="flex items-center gap-2">
      <Bar value={value} color={color} h={5} className="w-16" />
      <span className="font-mono text-[10px] font-bold" style={{ color }}>{value}</span>
    </div>
  );
}

export function scoreTone(score: number) {
  if (score >= 4.5) return "green" as const;
  if (score >= 3.5) return "blue" as const;
  if (score >= 3) return "amber" as const;
  return "red" as const;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 flex items-center gap-2">
      <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-ink/40 uppercase">{children}</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function Toggle({ on, onChange }: { on: boolean; onChange: () => void }) {
  return (
    <button
      onClick={onChange}
      className={`relative h-5.5 w-10 rounded-full transition-colors duration-300 ${on ? "bg-pine-600" : "bg-ink/15"}`}
      aria-pressed={on}
    >
      <span className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white shadow transition-all duration-300 ${on ? "left-5" : "left-0.5"}`} />
    </button>
  );
}

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/* fake QR code — deterministic pattern from a seed string */
export function QrCode({ seed, size = 96 }: { seed: string; size?: number }) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  const rand = () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  const n = 21;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) cells.push(rand() > 0.52);
  const finder = (cx: number, cy: number, x: number, y: number) => {
    const dx = x - cx, dy = y - cy;
    if (dx < 0 || dx > 6 || dy < 0 || dy > 6) return null;
    return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} className="rounded-lg bg-white p-0">
      <rect width={n} height={n} fill="white" />
      {cells.map((c, i) => {
        const x = i % n, y = Math.floor(i / n);
        const f = finder(0, 0, x, y) ?? finder(14, 0, x, y) ?? finder(0, 14, x, y);
        const on = f !== null ? f : c;
        return on ? <rect key={i} x={x} y={y} width={1} height={1} fill="var(--color-ink)" /> : null;
      })}
    </svg>
  );
}

export function ChevronToggle({ open }: { open: boolean }) {
  return <ChevronUp size={15} className={`transition-transform duration-300 ${open ? "" : "rotate-180"}`} />;
}
