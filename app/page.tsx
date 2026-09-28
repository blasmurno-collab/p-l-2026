"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Light } from "@/components/ui";
import Dashboard from "@/components/dashboard";
import Loader from "@/components/loader";
import { NotConfiguredScreen, LoginScreen, ForbiddenScreen } from "@/components/auth-screens";
import {
  MONTHS, DEFAULT_CUTOFF, derive, seedActuals, HUELLA_HA_KEY, type Actuals,
} from "@/lib/data";
import { loadActuals, saveActual, activeBackend } from "@/lib/store";
import { useAuth } from "@/lib/useAuth";
import { signOut } from "@/lib/auth";

type Tab = "panel" | "carga";

export default function Page() {
  const { session, status } = useAuth();

  if (status === "not-configured") return <NotConfiguredScreen />;
  if (status === "signed-out") return <LoginScreen />;
  if (status === "forbidden") return <ForbiddenScreen email={session?.user.email} />;
  if (status === "loading") {
    return (
      <div className="grid-bg min-h-screen flex items-center justify-center text-[13px]" style={{ color: "var(--text-muted)" }}>
        Verificando acceso…
      </div>
    );
  }

  return <PianelApp userEmail={session!.user.email ?? ""} />;
}

function PianelApp({ userEmail }: { userEmail: string }) {
  const [tab, setTab] = useState<Tab>("panel");
  const [cutoff, setCutoff] = useState(DEFAULT_CUTOFF);
  const [actuals, setActuals] = useState<Actuals>(seedActuals());
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [backend, setBackend] = useState<"supabase" | "local">("local");

  useEffect(() => {
    setBackend(activeBackend());
    loadActuals()
      .then(setActuals)
      .finally(() => setReady(true));
  }, []);

  const { total, lines } = derive(actuals, cutoff);

  const handleSave = async (lineId: string, monthIdx: number, amount: number | null) => {
    setSaving(`${lineId}-${monthIdx}`);
    try {
      const next = { ...actuals, [lineId]: [...(actuals[lineId] ?? Array(12).fill(null))] };
      await saveActual(next, lineId, monthIdx, amount);
      setActuals(next);
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="grid-bg min-h-screen">
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-5 md:px-8 h-[60px] border-b"
        style={{ background: "var(--bg-panel)", borderColor: "var(--border-default)" }}
      >
        <div className="flex items-center gap-3">
          <Image
            src="/brand/agrology-iso-ink.png"
            alt="Agrology"
            width={30}
            height={34}
            priority
            className="h-7 w-auto"
          />
          <div className="leading-tight">
            <div className="font-bold tracking-tight" style={{ color: "var(--text-strong)", fontSize: 15 }}>
              P&L Económico 2026
            </div>
            <div className="eyebrow">Agrology · Facturación por línea</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <nav className="flex items-center gap-1 rounded-full p-1" style={{ background: "var(--bg-sunken)" }}>
            <TabButton active={tab === "panel"} onClick={() => setTab("panel")}>Panel</TabButton>
            <TabButton active={tab === "carga"} onClick={() => setTab("carga")}>Carga</TabButton>
          </nav>

          <label className="flex items-center gap-1.5 text-[12px]" style={{ color: "var(--text-muted)" }}>
            Corte
            <select
              value={cutoff}
              onChange={(e) => setCutoff(Number(e.target.value))}
              className="rounded-[8px] border px-2 py-1 text-[12px] font-semibold outline-none"
              style={{ borderColor: "var(--border-default)", color: "var(--text-strong)", background: "var(--bg-panel)" }}
            >
              {MONTHS.map((m, i) => (
                <option key={m} value={i}>{m}</option>
              ))}
            </select>
          </label>

          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
            <Light level={backend === "supabase" ? "green" : "amber"} />
            <span className="font-semibold uppercase tracking-wider">
              {backend === "supabase" ? "Supabase" : "Local"}
            </span>
          </div>

          <div className="flex items-center gap-2 pl-3 border-l" style={{ borderColor: "var(--border-default)" }}>
            <span className="text-[12px]" style={{ color: "var(--text-muted)" }}>{userEmail}</span>
            <button
              onClick={() => signOut()}
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-subtle)" }}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      {!ready ? (
        <div className="flex items-center justify-center py-24 text-[13px]" style={{ color: "var(--text-muted)" }}>
          Cargando datos…
        </div>
      ) : tab === "panel" ? (
        <Dashboard
          total={total}
          lines={lines}
          cutoff={cutoff}
          haActual={actuals[HUELLA_HA_KEY] ?? Array(12).fill(null)}
        />
      ) : (
        <Loader actuals={actuals} cutoff={cutoff} onSave={handleSave} saving={saving} />
      )}
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-colors"
      style={active ? { background: "var(--text-strong)", color: "#fff" } : { color: "var(--text-muted)" }}
    >
      {children}
    </button>
  );
}
