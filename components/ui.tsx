"use client";
import { ReactNode } from "react";

export function Panel({
  title, children, action, className = "", glow = false,
}: { title?: string; children: ReactNode; action?: ReactNode; className?: string; glow?: boolean }) {
  return (
    <div className={`panel ${glow ? "glow-ember" : ""} ${className}`}>
      {title && (
        <div className="panel-head">
          <span className="panel-title">{title}</span>
          {action}
        </div>
      )}
      <div className="p-[18px]">{children}</div>
    </div>
  );
}

export function Delta({ value, suffix = "%" }: { value: number; suffix?: string }) {
  const up = value >= 0;
  return (
    <span
      className="tnum inline-flex items-center gap-1 text-[12px] font-semibold"
      style={{ color: up ? "var(--pos)" : "var(--neg)" }}
    >
      <span style={{ fontSize: 10 }}>{up ? "▲" : "▼"}</span>
      {up ? "+" : ""}{value.toFixed(1)}{suffix}
    </span>
  );
}

const lightColor: Record<string, string> = {
  green: "var(--pos)", amber: "var(--warn)", red: "var(--neg)",
};
export function Light({ level }: { level: "green" | "amber" | "red" }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className="live-dot"
        style={{ width: 8, height: 8, borderRadius: 999, background: lightColor[level], boxShadow: `0 0 8px ${lightColor[level]}` }}
      />
    </span>
  );
}

export function Sparkline({ data, color = "var(--ember)", height = 32 }: { data: number[]; color?: string; height?: number }) {
  const min = Math.min(...data), max = Math.max(...data);
  const w = 96;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = height - ((v - min) / (max - min || 1)) * height;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const id = "g" + Math.round(min + max + data.length);
  return (
    <svg width={w} height={height} viewBox={`0 0 ${w} ${height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline points={`0,${height} ${pts.join(" ")} ${w},${height}`} fill={`url(#${id})`} stroke="none" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function ScoreRing({ value, size = 46, color }: { value: number; size?: number; color?: string }) {
  const c = color ?? (value >= 70 ? "var(--pos)" : value >= 45 ? "var(--warn)" : "var(--neg)");
  const r = size / 2 - 4;
  const circ = 2 * Math.PI * r;
  const off = circ * (1 - value / 100);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth="3.5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth="3.5"
          strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" />
      </svg>
      <span className="tnum absolute font-semibold" style={{ fontSize: size * 0.3, color: "var(--text-strong)" }}>{Math.round(value)}</span>
    </div>
  );
}

export function Bar({ value, max, color = "var(--ember)" }: { value: number; max: number; color?: string }) {
  return (
    <div className="h-1.5 w-full rounded-full" style={{ background: "var(--track)" }}>
      <div className="h-full rounded-full" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} />
    </div>
  );
}

const badgeStyles: Record<string, { bg: string; fg: string }> = {
  Crítica: { bg: "rgba(217,45,32,0.10)", fg: "#d92d20" },
  Alta: { bg: "rgba(201,118,26,0.12)", fg: "#c9761a" },
  Media: { bg: "rgba(79,87,143,0.12)", fg: "#4f578f" },
  Grow: { bg: "rgba(31,143,95,0.12)", fg: "#1f8f5f" },
  Defend: { bg: "rgba(201,118,26,0.12)", fg: "#c9761a" },
  Recover: { bg: "rgba(79,87,143,0.12)", fg: "#4f578f" },
  Exit: { bg: "rgba(217,45,32,0.10)", fg: "#d92d20" },
  accelerating: { bg: "rgba(31,143,95,0.12)", fg: "#1f8f5f" },
  decelerating: { bg: "rgba(217,45,32,0.10)", fg: "#d92d20" },
  stable: { bg: "rgba(79,87,143,0.12)", fg: "#4f578f" },
  new: { bg: "rgba(255,76,36,0.12)", fg: "#e63a14" },
};
export function Badge({ children, tone }: { children: ReactNode; tone?: string }) {
  const s = (tone && badgeStyles[tone]) || { bg: "var(--track)", fg: "var(--text-muted)" };
  return (
    <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
      style={{ background: s.bg, color: s.fg }}>
      {children}
    </span>
  );
}
