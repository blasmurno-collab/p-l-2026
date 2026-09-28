export function usd(n: number, compact = true): string {
  if (compact) {
    if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
    if (Math.abs(n) >= 1e3) return `$${(n / 1e3).toFixed(0)}K`;
  }
  return `$${Math.round(n).toLocaleString("es-AR")}`;
}

export function tn(n: number): string {
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(2)}M TN`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(1)}k TN`;
  return `${Math.round(n)} TN`;
}

export function ha(n: number): string {
  return `${Math.round(n).toLocaleString("es-AR")} ha`;
}

export function haCompact(n: number): string {
  if (Math.abs(n) >= 1e6) return `${(n / 1e6).toFixed(1)}M ha`;
  if (Math.abs(n) >= 1e3) return `${(n / 1e3).toFixed(0)}K ha`;
  return `${Math.round(n)} ha`;
}

export function pct(n: number, withSign = false): string {
  const s = withSign && n > 0 ? "+" : "";
  return `${s}${n.toFixed(1)}%`;
}

export function fmtValue(value: number, unit: string): string {
  switch (unit) {
    case "USD": return usd(value);
    case "TN": return tn(value);
    case "%": return `${value.toFixed(0)}%`;
    case "ha": return ha(value);
    case "rinde": return `${value.toFixed(2)} t/ha`;
    case "n": return `${Math.round(value)}`;
    case "score": return `${Math.round(value)}`;
    default: return value.toLocaleString("es-AR");
  }
}
