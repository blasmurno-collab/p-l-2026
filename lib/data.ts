// P&L Económico 2026 — Agrology
// Fuente base: "KPI Ventas - Ventas.csv".
// Plan y PY (2025) son baseline de planeamiento (config estática).
// Los ACTUALS los carga el CEO y viven en el store (Supabase / localStorage).
// Todo el dashboard se deriva de: plan[] + py[] (config) + actuals (store) + mes de corte.

export const MONTHS = [
  "Ene", "Feb", "Mar", "Abr", "May", "Jun",
  "Jul", "Ago", "Sep", "Oct", "Nov", "Dic",
] as const;

export const MONTHS_LONG = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
] as const;

// Mes de corte por defecto (0 = Ene). Julio = 6.
export const DEFAULT_CUTOFF = 6;

export type LineDef = {
  id: string;
  name: string;
  short: string;
  goal: number; // Objetivo anual 2026
  plan: number[]; // 12 meses
  py: number[]; // 12 meses (2025)
  seedActual: (number | null)[]; // valores iniciales del CSV (para sembrar el store)
  note?: string;
  owner?: string; // responsable del producto
};

// —— Definición de líneas (Plan + PY + seed de Actuals desde el CSV) ——
export const LINE_DEFS: LineDef[] = [
  {
    id: "huella",
    name: "Huella",
    short: "Huella",
    goal: 1_000_000,
    note: "El plan arranca en julio; el 2º semestre es el grueso.",
    owner: "Blas Murno",
    plan: [0, 0, 0, 0, 0, 0, 100_000, 100_000, 100_000, 100_000, 100_000, 500_000],
    py: [0, 0, 24_466, 0, 104_370, 65_221, 103_850, 158_829, 393_485, 209_340, 0, 37_406],
    seedActual: [0, 0, 0, 0, 0, 0, null, null, null, null, null, null],
  },
  {
    id: "agroview",
    name: "Agroview",
    short: "Agroview",
    goal: 178_500,
    owner: "Santiago Zuberbuler",
    plan: [25_000, 66_700, 15_000, 16_700, 6_700, 1_700, 16_700, 0, 0, 0, 0, 30_000],
    py: [67_728, 3_392, 16_662, 16_700, 6_381, 1_639, 16_153, 0, 0, 6_469, 0, 0],
    seedActual: [-22, 113_500, 16_360, 34_413, 1_377, 29_744, null, null, null, null, null, null],
  },
  {
    id: "adama",
    name: "Embedded Finance",
    short: "Emb. Finance",
    goal: 77_250,
    owner: "Genaro Malpeli",
    plan: [0, 7_000, 3_000, 4_000, 0, 0, 7_000, 2_250, 0, 4_000, 50_000, 0],
    py: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    seedActual: [0, 7_583, 73, 7_642, 0, 0, 7_677, null, null, null, null, null],
  },
  {
    id: "logistics",
    name: "Logistics",
    short: "Logistics",
    goal: 54_000,
    owner: "Genaro Malpeli",
    plan: [4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500, 4_500],
    py: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    seedActual: [4_540, 6_394, 6_567, 5_503, 4_555, 5_443, 4_528, null, null, null, null, null],
  },
  {
    id: "connect",
    name: "Connect",
    short: "Connect",
    goal: 25_000,
    owner: "Lionel Zaga",
    plan: [0, 0, 0, 0, 0, 0, 25_000, 0, 0, 0, 0, 0],
    py: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    seedActual: [0, 0, 0, 12_340, -12_203, 0, null, null, null, null, null, null],
  },
  {
    id: "insights",
    name: "Insights",
    short: "Insights",
    goal: 160_000,
    owner: "Genaro Malpeli",
    note: "El plan arranca en mayo; sin facturación aún.",
    plan: [0, 0, 0, 0, 23_000, 9_000, 29_000, 15_000, 18_000, 21_000, 24_000, 21_000],
    py: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    seedActual: [0, 0, 0, 0, 0, 0, null, null, null, null, null, null],
  },
];

// Actuals = { lineId: (number|null)[12] }
export type Actuals = Record<string, (number | null)[]>;

// —— Huella · hectáreas monitoreadas (métrica aparte, no factura) ——
// Objetivo en ha = mismos valores que el Plan de Huella (mismo criterio, otra unidad).
export const HUELLA_HA_KEY = "huella_ha";
export const HUELLA_HA_GOAL: number[] = [0, 0, 0, 0, 0, 0, 100_000, 100_000, 100_000, 100_000, 100_000, 500_000];

export function seedActuals(): Actuals {
  const a: Actuals = {};
  for (const d of LINE_DEFS) a[d.id] = [...d.seedActual];
  a[HUELLA_HA_KEY] = Array(12).fill(null);
  return a;
}

// —— Línea derivada (config + actuals + corte) ——
export type Line = {
  id: string;
  name: string;
  short: string;
  goal: number;
  note?: string;
  owner?: string;
  monthly: { plan: number[]; py: number[]; actual: (number | null)[] };
  ytdPlan: number;
  ytdPY: number;
  ytdActual: number;
  annualPlan: number;
  annualPY: number;
};

const sumTo = (arr: (number | null)[], cutoff: number) =>
  arr.slice(0, cutoff + 1).reduce((s: number, v) => s + (v ?? 0), 0);
const sumAll = (arr: (number | null)[]) => arr.reduce((s: number, v) => s + (v ?? 0), 0);

export function computeLine(def: LineDef, actual: (number | null)[], cutoff: number): Line {
  return {
    id: def.id,
    name: def.name,
    short: def.short,
    goal: def.goal,
    note: def.note,
    owner: def.owner,
    monthly: { plan: def.plan, py: def.py, actual },
    ytdPlan: sumTo(def.plan, cutoff),
    ytdPY: sumTo(def.py, cutoff),
    ytdActual: sumTo(actual, cutoff),
    annualPlan: sumAll(def.plan),
    annualPY: sumAll(def.py),
  };
}

export function computeTotal(lines: Line[]): Line {
  const z = () => Array(12).fill(0);
  const plan = z(), py = z(), actual: (number | null)[] = z();
  const actualLoaded = Array(12).fill(false);
  for (const l of lines) {
    for (let i = 0; i < 12; i++) {
      plan[i] += l.monthly.plan[i];
      py[i] += l.monthly.py[i];
      const v = l.monthly.actual[i];
      if (v !== null && v !== undefined) {
        actual[i] = (actual[i] ?? 0) + v;
        actualLoaded[i] = true;
      }
    }
  }
  // meses sin ninguna carga quedan como null (para cortar la curva de actual)
  for (let i = 0; i < 12; i++) if (!actualLoaded[i]) actual[i] = null;

  return {
    id: "total",
    name: "Ventas Totales",
    short: "Total",
    goal: lines.reduce((s, l) => s + l.goal, 0),
    monthly: { plan, py, actual },
    ytdPlan: lines.reduce((s, l) => s + l.ytdPlan, 0),
    ytdPY: lines.reduce((s, l) => s + l.ytdPY, 0),
    ytdActual: lines.reduce((s, l) => s + l.ytdActual, 0),
    annualPlan: lines.reduce((s, l) => s + l.annualPlan, 0),
    annualPY: lines.reduce((s, l) => s + l.annualPY, 0),
  };
}

export function derive(actuals: Actuals, cutoff: number): { total: Line; lines: Line[] } {
  const lines = LINE_DEFS.map((d) => computeLine(d, actuals[d.id] ?? d.seedActual, cutoff));
  return { total: computeTotal(lines), lines };
}

// —— Métricas ——
export function attainment(l: Line): number {
  return l.ytdPlan > 0 ? l.ytdActual / l.ytdPlan : 0;
}
export function vsPY(l: Line): number | null {
  return l.ytdPY > 0 ? l.ytdActual / l.ytdPY - 1 : null;
}
export function annualAttainment(l: Line): number {
  return l.goal > 0 ? l.ytdActual / l.goal : 0;
}
export function light(a: number): "green" | "amber" | "red" {
  if (a >= 0.95) return "green";
  if (a >= 0.6) return "amber";
  return "red";
}

// —— Serie acumulada para la curva (corta el actual en el último mes cargado) ——
export function cumulative(arr: (number | null)[]): (number | null)[] {
  let acc = 0;
  let stopped = false;
  return arr.map((v) => {
    if (v === null || v === undefined) stopped = true;
    if (stopped) return null;
    acc += v ?? 0;
    return acc;
  });
}

export function buildTrend(l: Line) {
  const cPlan = cumulative(l.monthly.plan);
  const cPY = cumulative(l.monthly.py);
  const cActual = cumulative(l.monthly.actual);
  return MONTHS.map((m, i) => ({
    mes: m,
    plan: cPlan[i],
    py: cPY[i],
    actual: cActual[i],
  }));
}
