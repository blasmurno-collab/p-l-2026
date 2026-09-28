// Store de actuals: Supabase si está configurado, si no localStorage.
// Interfaz única para el resto de la app.
import { Actuals, LINE_DEFS, HUELLA_HA_KEY, seedActuals } from "./data";
import { getSupabase, supabaseConfigured } from "./supabase";

const ALL_KEYS = [...LINE_DEFS.map((d) => d.id), HUELLA_HA_KEY];

const LS_KEY = "pianel-2026-actuals";
const TABLE = "revenue_actuals";

const sb = getSupabase;

export type Backend = "supabase" | "local";
export function activeBackend(): Backend {
  return supabaseConfigured() ? "supabase" : "local";
}

function emptyActuals(): Actuals {
  const a: Actuals = {};
  for (const id of ALL_KEYS) a[id] = Array(12).fill(null);
  return a;
}

// —— localStorage ——
function localLoad(): Actuals {
  if (typeof window === "undefined") return seedActuals();
  try {
    const raw = window.localStorage.getItem(LS_KEY);
    if (!raw) {
      const seeded = seedActuals();
      window.localStorage.setItem(LS_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as Actuals;
    // asegura shape completo
    const base = emptyActuals();
    for (const id of ALL_KEYS) if (Array.isArray(parsed[id])) base[id] = parsed[id];
    return base;
  } catch {
    return seedActuals();
  }
}
function localSave(all: Actuals) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LS_KEY, JSON.stringify(all));
}

// —— Supabase ——
async function sbLoad(): Promise<Actuals> {
  const base = emptyActuals();
  const { data, error } = await sb().from(TABLE).select("line_id, month, amount");
  if (error) throw error;
  for (const row of data ?? []) {
    const arr = base[row.line_id as string];
    if (arr && row.month >= 1 && row.month <= 12) arr[row.month - 1] = row.amount;
  }
  return base;
}
async function sbUpsert(lineId: string, monthIdx: number, amount: number | null) {
  const { error } = await sb()
    .from(TABLE)
    .upsert(
      { line_id: lineId, month: monthIdx + 1, amount, updated_at: new Date().toISOString() },
      { onConflict: "line_id,month" }
    );
  if (error) throw error;
}

// —— API pública ——
export async function loadActuals(): Promise<Actuals> {
  if (supabaseConfigured()) return sbLoad();
  return localLoad();
}

export async function saveActual(
  all: Actuals,
  lineId: string,
  monthIdx: number,
  amount: number | null
): Promise<void> {
  // actualiza copia en memoria
  if (!all[lineId]) all[lineId] = Array(12).fill(null);
  all[lineId][monthIdx] = amount;
  if (supabaseConfigured()) {
    await sbUpsert(lineId, monthIdx, amount);
  } else {
    localSave(all);
  }
}

// Siembra el store con los valores del CSV (útil la primera vez).
export async function seedStore(): Promise<Actuals> {
  const seeded = seedActuals();
  if (supabaseConfigured()) {
    const rows = LINE_DEFS.flatMap((d) =>
      seeded[d.id]
        .map((amount, i) => ({ line_id: d.id, month: i + 1, amount }))
        .filter((r) => r.amount !== null)
    );
    const { error } = await sb().from(TABLE).upsert(rows, { onConflict: "line_id,month" });
    if (error) throw error;
  } else {
    localSave(seeded);
  }
  return seeded;
}
