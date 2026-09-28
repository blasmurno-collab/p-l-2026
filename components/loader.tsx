"use client";

import { useState } from "react";
import { Panel } from "@/components/ui";
import { usd } from "@/lib/format";
import { LINE_DEFS, MONTHS, HUELLA_HA_KEY, HUELLA_HA_GOAL, type Actuals } from "@/lib/data";

const parseInput = (raw: string): number | null => {
  const cleaned = raw.replace(/\./g, "").replace(",", ".").trim();
  if (cleaned === "") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
};

export default function Loader({
  actuals, cutoff, onSave, saving,
}: {
  actuals: Actuals;
  cutoff: number;
  onSave: (lineId: string, monthIdx: number, amount: number | null) => Promise<void>;
  saving: string | null; // "lineId-monthIdx" en vuelo
}) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [savedFlash, setSavedFlash] = useState<string | null>(null);

  const key = (lineId: string, m: number) => `${lineId}-${m}`;

  const valueFor = (lineId: string, m: number) => {
    const k = key(lineId, m);
    if (k in drafts) return drafts[k];
    const v = actuals[lineId]?.[m];
    return v === null || v === undefined ? "" : String(v);
  };

  const commit = async (lineId: string, m: number) => {
    const k = key(lineId, m);
    if (!(k in drafts)) return;
    const amount = parseInput(drafts[k]);
    await onSave(lineId, m, amount);
    setDrafts((d) => {
      const next = { ...d };
      delete next[k];
      return next;
    });
    setSavedFlash(k);
    setTimeout(() => setSavedFlash((cur) => (cur === k ? null : cur)), 900);
  };

  const totalsByMonth = MONTHS.map((_, m) =>
    LINE_DEFS.reduce((s, d) => s + (Number(valueFor(d.id, m)) || 0), 0)
  );

  return (
    <main className="mx-auto max-w-[1200px] px-5 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      <div>
        <div className="eyebrow mb-1">Carga de ingresos</div>
        <h1 className="font-extrabold" style={{ fontSize: 22, color: "var(--text-strong)" }}>
          Actuals por línea y mes
        </h1>
        <p className="mt-1 text-[13px]" style={{ color: "var(--text-muted)" }}>
          Editá cualquier celda y confirmá con Enter o Tab. Se guarda automáticamente y el
          tablero se actualiza al instante. Vacío = mes sin reportar (no cuenta como $0 en la curva).
        </p>
      </div>

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 text-left px-3 py-2 panel-title" style={{ background: "var(--bg-panel)" }}>
                  Línea
                </th>
                {MONTHS.map((m, i) => (
                  <th
                    key={m}
                    className="px-2 py-2 text-right panel-title"
                    style={i === cutoff ? { color: "var(--ember)" } : undefined}
                  >
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {LINE_DEFS.map((d) => (
                <tr key={d.id} className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                  <td
                    className="sticky left-0 z-10 px-3 py-1.5 font-semibold whitespace-nowrap"
                    style={{ background: "var(--bg-panel)", color: "var(--text-strong)" }}
                  >
                    {d.short}
                  </td>
                  {MONTHS.map((_, m) => {
                    const k = key(d.id, m);
                    const isSaving = saving === k;
                    const flashed = savedFlash === k;
                    return (
                      <td key={m} className="px-1 py-1">
                        <input
                          value={valueFor(d.id, m)}
                          onChange={(e) => setDrafts((dr) => ({ ...dr, [k]: e.target.value }))}
                          onBlur={() => commit(d.id, m)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                          }}
                          placeholder="—"
                          inputMode="decimal"
                          className="tnum w-[92px] rounded-[8px] border px-2 py-1.5 text-right outline-none transition-colors"
                          style={{
                            borderColor: flashed ? "var(--pos)" : "var(--border-default)",
                            background: isSaving ? "var(--bg-sunken)" : "var(--bg-panel)",
                            color: "var(--text-strong)",
                          }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="border-t-2" style={{ borderColor: "var(--border-strong)" }}>
                <td className="sticky left-0 z-10 px-3 py-2 font-extrabold" style={{ background: "var(--bg-panel)", color: "var(--text-strong)" }}>
                  Total
                </td>
                {totalsByMonth.map((t, i) => (
                  <td key={i} className="tnum px-2 py-2 text-right font-bold" style={{ color: "var(--text-strong)" }}>
                    {usd(t, true)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="text-[11px]" style={{ color: "var(--text-subtle)" }}>
        Plan y datos de 2025 son fijos (baseline de planeamiento) — esta grilla solo carga el Actual 2026.
      </div>

      <div>
        <div className="eyebrow mb-1">Huella · métrica de campo</div>
        <h2 className="font-extrabold" style={{ fontSize: 16, color: "var(--text-strong)" }}>
          Hectáreas monitoreadas (ha)
        </h2>
      </div>

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 text-left px-3 py-2 panel-title" style={{ background: "var(--bg-panel)" }}>
                  Huella (ha)
                </th>
                {MONTHS.map((m, i) => (
                  <th
                    key={m}
                    className="px-2 py-2 text-right panel-title"
                    style={i === cutoff ? { color: "var(--ember)" } : undefined}
                  >
                    {m}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <td className="sticky left-0 z-10 px-3 py-1.5 font-semibold whitespace-nowrap" style={{ background: "var(--bg-panel)", color: "var(--text-muted)" }}>
                  Objetivo
                </td>
                {HUELLA_HA_GOAL.map((v, i) => (
                  <td key={i} className="tnum px-1 py-1 text-right" style={{ color: "var(--text-subtle)" }}>
                    {v > 0 ? v.toLocaleString("es-AR") : "—"}
                  </td>
                ))}
              </tr>
              <tr className="border-t" style={{ borderColor: "var(--border-subtle)" }}>
                <td className="sticky left-0 z-10 px-3 py-1.5 font-semibold whitespace-nowrap" style={{ background: "var(--bg-panel)", color: "var(--text-strong)" }}>
                  Medido
                </td>
                {MONTHS.map((_, m) => {
                  const k = key(HUELLA_HA_KEY, m);
                  const isSaving = saving === k;
                  const flashed = savedFlash === k;
                  return (
                    <td key={m} className="px-1 py-1">
                      <input
                        value={valueFor(HUELLA_HA_KEY, m)}
                        onChange={(e) => setDrafts((dr) => ({ ...dr, [k]: e.target.value }))}
                        onBlur={() => commit(HUELLA_HA_KEY, m)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                        }}
                        placeholder="—"
                        inputMode="decimal"
                        className="tnum w-[92px] rounded-[8px] border px-2 py-1.5 text-right outline-none transition-colors"
                        style={{
                          borderColor: flashed ? "var(--pos)" : "var(--border-default)",
                          background: isSaving ? "var(--bg-sunken)" : "var(--bg-panel)",
                          color: "var(--text-strong)",
                        }}
                      />
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </main>
  );
}
