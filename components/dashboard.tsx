"use client";

import { Fragment, useMemo, useState } from "react";
import {
  ResponsiveContainer, LineChart, Line as RLine, XAxis, YAxis,
  CartesianGrid, Tooltip, ReferenceLine, BarChart, Bar as RBar,
} from "recharts";
import { Panel, Delta, Light, Bar } from "@/components/ui";
import { usd, ha, haCompact } from "@/lib/format";
import {
  MONTHS, attainment, vsPY, annualAttainment, light, buildTrend,
  HUELLA_HA_GOAL, type Line,
} from "@/lib/data";

const C = { actual: "#ff4c24", plan: "#4f578f", py: "#2f9e6b" };
const pctFmt = (n: number) => `${n >= 0 ? "+" : ""}${(n * 100).toFixed(0)}%`;

function AttainmentRing({ value, size = 132 }: { value: number; size?: number }) {
  const l = light(value);
  const color = l === "green" ? "var(--pos)" : l === "amber" ? "var(--warn)" : "var(--neg)";
  const r = size / 2 - 9;
  const circ = 2 * Math.PI * r;
  const shown = Math.min(value, 1);
  const off = circ * (1 - shown);
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--track)" strokeWidth="9" />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="9"
          strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset .6s ease" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center leading-none">
        <span className="tnum font-extrabold" style={{ fontSize: size * 0.26, color: "var(--text-strong)" }}>
          {Math.round(value * 100)}%
        </span>
        <span className="eyebrow mt-1">vs plan</span>
      </div>
    </div>
  );
}

function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const rows = [
    { k: "actual", name: "Actual", color: C.actual },
    { k: "plan", name: "Plan", color: C.plan },
    { k: "py", name: "2025", color: C.py },
  ];
  const get = (k: string) => payload.find((p: any) => p.dataKey === k)?.value;
  return (
    <div className="rounded-[10px] border px-3 py-2" style={{ background: "var(--bg-raised)", borderColor: "var(--border-default)", boxShadow: "var(--shadow-md)" }}>
      <div className="eyebrow mb-1.5">{label} · acumulado</div>
      {rows.map((r) => {
        const v = get(r.k);
        if (v === undefined || v === null) return null;
        return (
          <div key={r.k} className="flex items-center gap-2 text-[12px]">
            <span style={{ width: 8, height: 8, borderRadius: 2, background: r.color }} />
            <span style={{ color: "var(--text-muted)", minWidth: 44 }}>{r.name}</span>
            <span className="tnum font-semibold" style={{ color: "var(--text-strong)" }}>{usd(v, false)}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function Dashboard({
  total, lines, cutoff, haActual,
}: { total: Line; lines: Line[]; cutoff: number; haActual: (number | null)[] }) {
  const allLines = [total, ...lines];
  const [sel, setSel] = useState<string>("total");
  const line = allLines.find((l) => l.id === sel) ?? total;

  const trend = useMemo(() => buildTrend(line), [line]);
  const gap = total.ytdActual - total.ytdPlan;
  const annualGoalPct = annualAttainment(total);
  const remaining = total.goal - total.ytdActual;
  const monthsLeft = 11 - cutoff;

  return (
    <main className="mx-auto max-w-[1200px] px-5 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      {/* HERO */}
      <section>
        <div className="eyebrow mb-2">Resumen · YTD a {MONTHS[cutoff]}</div>
        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <Panel className="flex flex-col items-center justify-center py-7">
            <AttainmentRing value={attainment(total)} />
            <div className="mt-4 text-center">
              <div className="tnum text-[26px] font-extrabold" style={{ color: "var(--text-strong)" }}>
                {usd(total.ytdActual, false)}
              </div>
              <div className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                de {usd(total.ytdPlan, false)} plan YTD
              </div>
            </div>
          </Panel>

          <div className="grid gap-4 sm:grid-cols-2">
            <StatTile
              label="Gap vs plan YTD"
              value={usd(gap, false)}
              tone={gap >= 0 ? "pos" : "neg"}
              sub={`${pctFmt(attainment(total) - 1)} respecto al plan al corte`}
            />
            <StatTile
              label={`vs 2025 (a ${MONTHS[cutoff]})`}
              value={vsPY(total) !== null ? pctFmt(vsPY(total)!) : "—"}
              tone={(vsPY(total) ?? 0) >= 0 ? "pos" : "neg"}
              sub={`PY YTD ${usd(total.ytdPY, false)}`}
            />
            <StatTile
              label="Objetivo anual 2026"
              value={usd(total.goal, false)}
              tone="neutral"
              sub={`${Math.round(annualGoalPct * 100)}% alcanzado`}
            >
              <div className="mt-2.5">
                <Bar value={total.ytdActual} max={total.goal} color="var(--ember)" />
              </div>
            </StatTile>
            <StatTile
              label="Falta para el goal"
              value={usd(remaining, false)}
              tone="neutral"
              sub={monthsLeft > 0 ? `en ${monthsLeft} meses (${MONTHS[cutoff + 1]}–Dic)` : "año completo"}
            />
          </div>
        </div>
      </section>

      {/* TENDENCIA */}
      <section>
        <Panel
          title="Tendencia acumulada · Actual vs Plan vs 2025"
          action={
            <div className="flex items-center gap-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
              <LegendDot color={C.actual} label="Actual" />
              <LegendDot color={C.plan} label="Plan" dashed />
              <LegendDot color={C.py} label="2025" />
            </div>
          }
        >
          <div className="flex flex-wrap gap-1.5 mb-4">
            {allLines.map((l) => (
              <button
                key={l.id}
                onClick={() => setSel(l.id)}
                className="rounded-full px-3 py-1 text-[12px] font-semibold transition-colors"
                style={
                  sel === l.id
                    ? { background: "var(--text-strong)", color: "#fff" }
                    : { background: "var(--bg-sunken)", color: "var(--text-muted)" }
                }
              >
                {l.short}
              </button>
            ))}
          </div>

          <div style={{ height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trend} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
                <CartesianGrid stroke="var(--grid-line)" vertical={false} />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} width={48} tick={{ fontSize: 11 }}
                  tickFormatter={(v) => usd(v as number, true)} />
                <Tooltip content={<TrendTooltip />} cursor={{ stroke: "var(--track-strong)" }} />
                <ReferenceLine x={MONTHS[cutoff]} stroke="var(--border-strong)" strokeDasharray="3 3" />
                <RLine type="monotone" dataKey="py" stroke={C.py} strokeWidth={1.5} dot={false} connectNulls />
                <RLine type="monotone" dataKey="plan" stroke={C.plan} strokeWidth={1.75} strokeDasharray="5 4" dot={false} connectNulls />
                <RLine type="monotone" dataKey="actual" stroke={C.actual} strokeWidth={2.75} dot={{ r: 2.5, fill: C.actual, strokeWidth: 0 }} connectNulls />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-[11px]" style={{ color: "var(--text-subtle)" }}>
            Línea punteada vertical = mes de corte ({MONTHS[cutoff]}).
            {line.note ? ` · ${line.note}` : ""}
          </div>
        </Panel>
      </section>

      {/* SCOREBOARD MENSUAL */}
      <Scoreboard lines={lines} cutoff={cutoff} onSelect={setSel} sel={sel} />

      {/* POR LÍNEA */}
      <section>
        <div className="eyebrow mb-2">Cumplimiento por línea · Actual vs Plan YTD</div>
        <div className="grid gap-3 md:grid-cols-2">
          {lines.map((l) => (
            <LineCard key={l.id} l={l} active={sel === l.id} onClick={() => setSel(l.id)} />
          ))}
        </div>
      </section>

      {/* HUELLA · HECTÁREAS */}
      <HuellaHaSection haActual={haActual} cutoff={cutoff} />
    </main>
  );
}

const HA_C = { objetivo: "#4f578f", medido: "#2f9e6b" };

function HuellaHaSection({ haActual, cutoff }: { haActual: (number | null)[]; cutoff: number }) {
  const data = MONTHS.map((m, i) => ({
    mes: m,
    objetivo: HUELLA_HA_GOAL[i] || null,
    medido: haActual[i],
  }));
  const sumTo = (arr: (number | null)[], c: number) =>
    arr.slice(0, c + 1).reduce((s: number, v) => s + (v ?? 0), 0);
  const objetivoYTD = sumTo(HUELLA_HA_GOAL, cutoff);
  const medidoYTD = sumTo(haActual, cutoff);
  const pctYTD = objetivoYTD > 0 ? medidoYTD / objetivoYTD : 0;

  return (
    <section>
      <Panel
        title="Huella · Hectáreas monitoreadas"
        action={
          <div className="flex items-center gap-4 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <LegendDot color={HA_C.objetivo} label="Objetivo" />
            <LegendDot color={HA_C.medido} label="Medido" />
          </div>
        }
      >
        <div className="flex items-center gap-6 mb-4">
          <div>
            <div className="tnum text-[22px] font-extrabold" style={{ color: "var(--text-strong)" }}>
              {ha(medidoYTD)}
            </div>
            <div className="text-[12px]" style={{ color: "var(--text-muted)" }}>
              medidas de {ha(objetivoYTD)} objetivo YTD
            </div>
          </div>
          <div className="tnum text-[18px] font-bold" style={{ color: objetivoYTD > 0 && pctYTD >= 0.95 ? "var(--pos)" : "var(--warn)" }}>
            {Math.round(pctYTD * 100)}%
          </div>
        </div>

        <div style={{ height: 260 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: 4 }} barGap={4}>
              <CartesianGrid stroke="var(--grid-line)" vertical={false} />
              <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
              <YAxis tickLine={false} axisLine={false} width={52} tick={{ fontSize: 11 }}
                tickFormatter={(v) => haCompact(v as number)} />
              <Tooltip
                cursor={{ fill: "var(--cursor-fill)" }}
                formatter={(v: number, name: string) => [ha(v), name === "objetivo" ? "Objetivo" : "Medido"]}
                labelFormatter={(l) => `${l} · mensual`}
                contentStyle={{ background: "var(--bg-raised)", border: "1px solid var(--border-default)", borderRadius: 10, boxShadow: "var(--shadow-md)" }}
              />
              <ReferenceLine x={MONTHS[cutoff]} stroke="var(--border-strong)" strokeDasharray="3 3" />
              <RBar dataKey="objetivo" fill={HA_C.objetivo} radius={[4, 4, 0, 0]} maxBarSize={18} />
              <RBar dataKey="medido" fill={HA_C.medido} radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 text-[11px]" style={{ color: "var(--text-subtle)" }}>
          Comparación mensual (no acumulada) · el plan arranca en julio.
        </div>
      </Panel>
    </section>
  );
}

function StatTile({
  label, value, sub, tone = "neutral", children,
}: {
  label: string; value: string; sub?: string;
  tone?: "pos" | "neg" | "neutral"; children?: React.ReactNode;
}) {
  const color = tone === "pos" ? "var(--pos)" : tone === "neg" ? "var(--neg)" : "var(--text-strong)";
  return (
    <div className="panel p-[18px] flex flex-col justify-between">
      <div className="panel-title">{label}</div>
      <div className="tnum mt-2 text-[24px] font-extrabold leading-none" style={{ color }}>{value}</div>
      {sub && <div className="mt-1.5 text-[12px]" style={{ color: "var(--text-muted)" }}>{sub}</div>}
      {children}
    </div>
  );
}

function LegendDot({ color, label, dashed }: { color: string; label: string; dashed?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span style={{ width: 14, height: 0, borderTop: `2px ${dashed ? "dashed" : "solid"} ${color}` }} />
      {label}
    </span>
  );
}

function LineCard({ l, active, onClick }: { l: Line; active: boolean; onClick: () => void }) {
  const a = attainment(l);
  const lv = light(a);
  const color = lv === "green" ? "var(--pos)" : lv === "amber" ? "var(--warn)" : "var(--neg)";
  return (
    <button
      onClick={onClick}
      className="panel p-[16px] text-left transition-shadow hover:shadow-md"
      style={active ? { boxShadow: "0 0 0 1.5px var(--text-strong)" } : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Light level={lv} />
          <span className="font-bold" style={{ color: "var(--text-strong)", fontSize: 14 }}>{l.name}</span>
        </div>
        <span className="tnum text-[15px] font-extrabold" style={{ color }}>{Math.round(a * 100)}%</span>
      </div>
      <div className="mt-3">
        <Bar value={l.ytdActual} max={Math.max(l.ytdPlan, l.ytdActual, 1)} color={color} />
      </div>
      <div className="mt-2.5 flex items-center justify-between text-[12px]">
        <span style={{ color: "var(--text-muted)" }}>
          <span className="tnum font-semibold" style={{ color: "var(--text-strong)" }}>{usd(l.ytdActual, false)}</span>
          {" "}/ {usd(l.ytdPlan, false)} plan
        </span>
        <Delta value={(a - 1) * 100} />
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px]" style={{ color: "var(--text-subtle)" }}>
        <span>Objetivo anual {usd(l.goal, true)}</span>
        <span>{Math.round(annualAttainment(l) * 100)}% del año</span>
      </div>
      {l.owner && (
        <div
          className="mt-2.5 pt-2.5 flex items-center gap-1.5 border-t"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <span
            className="grid place-items-center rounded-full font-bold uppercase"
            style={{
              width: 18, height: 18, fontSize: 9,
              background: "var(--bg-sunken)", color: "var(--text-muted)",
            }}
          >
            {ownerInitials(l.owner)}
          </span>
          <span className="text-[11px]" style={{ color: "var(--text-subtle)" }}>{l.owner}</span>
        </div>
      )}
    </button>
  );
}

// —— Scoreboard mensual con semáforo por responsable ——
type MonthStatus = "green" | "amber" | "red" | "none";

const STATUS_STYLE: Record<MonthStatus, { bg: string; fg: string }> = {
  green: { bg: "rgba(31,143,95,0.14)", fg: "var(--pos)" },
  amber: { bg: "rgba(201,118,26,0.16)", fg: "var(--warn)" },
  red: { bg: "rgba(217,45,32,0.12)", fg: "var(--neg)" },
  none: { bg: "var(--bg-sunken)", fg: "var(--text-subtle)" },
};

function statusOf(actual: number | null, plan: number): MonthStatus {
  if (actual === null || actual === undefined) return "none";
  if (plan <= 0) {
    if (actual > 0) return "green";
    if (actual < 0) return "red";
    return "none";
  }
  const r = actual / plan;
  if (r >= 0.95) return "green";
  if (r >= 0.6) return "amber";
  return "red";
}

function ownerInitials(owner: string) {
  return owner.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
}

function LegendChip({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span style={{ width: 8, height: 8, borderRadius: 3, background: color }} />
      {label}
    </span>
  );
}

// Construye las 3 series (2025/Plan/Actual) por mes, mensual o acumulado.
function buildSeries(l: Line, cutoff: number, mode: "mensual" | "acumulado") {
  const py: (number | null)[] = [];
  const plan: (number | null)[] = [];
  const actual: (number | null)[] = [];
  const status: MonthStatus[] = [];

  let lastReported = -1;
  for (let m = 0; m < 12; m++) {
    const a = l.monthly.actual[m];
    if (a !== null && a !== undefined) lastReported = m;
  }

  let cumPy = 0, cumPlan = 0, cumAct = 0;
  for (let m = 0; m < 12; m++) {
    cumPy += l.monthly.py[m];
    cumPlan += l.monthly.plan[m];
    const aRaw = l.monthly.actual[m];
    if (aRaw !== null && aRaw !== undefined) cumAct += aRaw;

    if (mode === "mensual") {
      py[m] = l.monthly.py[m];
      plan[m] = l.monthly.plan[m];
      actual[m] = aRaw ?? null;
      status[m] = m > cutoff ? "none" : statusOf(aRaw ?? null, l.monthly.plan[m]);
    } else {
      const reported = m <= lastReported;
      py[m] = cumPy;
      plan[m] = cumPlan;
      actual[m] = reported ? cumAct : null;
      status[m] = m > cutoff || !reported ? "none" : statusOf(cumAct, cumPlan);
    }
  }
  return { py, plan, actual, status };
}

function Scoreboard({
  lines, cutoff, sel, onSelect,
}: { lines: Line[]; cutoff: number; sel: string; onSelect: (id: string) => void }) {
  const [mode, setMode] = useState<"mensual" | "acumulado">("mensual");

  const fmt = (v: number | null) => (v === null || v === undefined ? "·" : usd(v, true));

  return (
    <section>
      <Panel
        title="Scoreboard mensual · 2025 / Plan / Actual"
        action={
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 text-[10px] font-semibold uppercase tracking-wider" style={{ color: "var(--text-subtle)" }}>
              <LegendChip color="var(--pos)" label="≥95%" />
              <LegendChip color="var(--warn)" label="60–95%" />
              <LegendChip color="var(--neg)" label="<60%" />
            </div>
            <div className="flex items-center gap-1 rounded-full p-0.5" style={{ background: "var(--bg-sunken)" }}>
              {(["mensual", "acumulado"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize transition-colors"
                  style={mode === m ? { background: "var(--text-strong)", color: "#fff" } : { color: "var(--text-muted)" }}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[11px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 text-left px-3 py-2 panel-title" style={{ background: "var(--bg-panel)" }}>
                  Línea · Responsable
                </th>
                <th className="px-1 py-2" />
                {MONTHS.map((mm, i) => (
                  <th
                    key={mm}
                    className="px-1.5 py-2 text-right panel-title"
                    style={i === cutoff ? { color: "var(--ember)" } : undefined}
                  >
                    {mm}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lines.map((l) => {
                const s = buildSeries(l, cutoff, mode);
                const isSel = sel === l.id;
                const rowClick = () => onSelect(l.id);
                const stickyBg = { background: "var(--bg-panel)", boxShadow: isSel ? "inset 2px 0 0 var(--text-strong)" : undefined } as const;

                return (
                  <Fragment key={l.id}>
                    {/* 2025 (PY) */}
                    <tr
                      className="cursor-pointer border-t-2"
                      style={{ borderColor: "var(--border-default)" }}
                      onClick={rowClick}
                    >
                      <td rowSpan={3} className="sticky left-0 z-10 px-3 py-2 align-middle whitespace-nowrap" style={stickyBg}>
                        <div className="font-bold" style={{ color: "var(--text-strong)", fontSize: 13 }}>{l.name}</div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {l.owner ? (
                            <>
                              <span
                                className="grid place-items-center rounded-full font-bold uppercase"
                                style={{ width: 16, height: 16, fontSize: 8, background: "var(--bg-sunken)", color: "var(--text-muted)" }}
                              >
                                {ownerInitials(l.owner)}
                              </span>
                              <span className="text-[11px]" style={{ color: "var(--text-subtle)" }}>{l.owner}</span>
                            </>
                          ) : (
                            <span className="text-[11px] italic" style={{ color: "var(--text-subtle)" }}>Sin asignar</span>
                          )}
                        </div>
                      </td>
                      <td className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-subtle)" }}>2025</td>
                      {s.py.map((v, i) => (
                        <td key={i} className="tnum px-1.5 py-1 text-right" style={{ color: "var(--text-subtle)" }}>{fmt(v)}</td>
                      ))}
                    </tr>
                    {/* Plan */}
                    <tr className="cursor-pointer" onClick={rowClick}>
                      <td className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Plan</td>
                      {s.plan.map((v, i) => (
                        <td key={i} className="tnum px-1.5 py-1 text-right font-medium" style={{ color: "var(--text-muted)" }}>{fmt(v)}</td>
                      ))}
                    </tr>
                    {/* Actual (coloreado por semáforo) */}
                    <tr className="cursor-pointer" onClick={rowClick}>
                      <td className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide" style={{ color: "var(--text-strong)" }}>Actual</td>
                      {s.actual.map((v, i) => {
                        const st = STATUS_STYLE[s.status[i]];
                        return (
                          <td key={i} className="px-1 py-1">
                            <div
                              className="tnum rounded-[6px] px-1.5 py-1 text-right font-bold"
                              style={{ background: st.bg, color: st.fg, fontSize: 11 }}
                            >
                              {fmt(v)}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-[11px]" style={{ color: "var(--text-subtle)" }}>
          Tres filas por línea: <strong>2025</strong> (año anterior) y <strong>Plan</strong> como referencia, <strong>Actual</strong> coloreado según cómo viene contra el
          {" "}{mode === "mensual" ? "objetivo del mes" : "objetivo acumulado"}. Meses futuros o sin cargar quedan neutros; el mes de corte ({MONTHS[cutoff]}) va resaltado.
        </div>
      </Panel>
    </section>
  );
}
