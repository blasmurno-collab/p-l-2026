"use client";

import { useState } from "react";
import Image from "next/image";
import { signIn, signOut } from "@/lib/auth";
import { GradientHeading } from "@/components/cult/gradient-heading";
import { TextureButton } from "@/components/cult/texture-button";
import {
  TextureCardStyled,
  TextureCardHeader,
  TextureCardContent,
  TextureCardFooter,
  TextureSeparator,
} from "@/components/cult/texture-card";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-hero min-h-screen flex items-center justify-center px-5">
      <div className="relative z-10 w-full max-w-[400px] flex flex-col items-center">
        <Image
          src="/brand/agrology-wordmark-white.png"
          alt="Agrology"
          width={132}
          height={28}
          priority
          className="h-7 w-auto mb-3"
        />
        <div
          className="text-[11px] font-semibold uppercase mb-6"
          style={{ color: "var(--thermal-ember, var(--ember))", letterSpacing: "0.16em" }}
        >
          Acceso privado · P&L Económico 2026
        </div>
        {children}
      </div>
    </div>
  );
}

export function NotConfiguredScreen() {
  return (
    <Shell>
      <TextureCardStyled className="w-full">
        <TextureCardHeader className="px-6 pt-6 pb-2">
          <GradientHeading size="xs" weight="semi">
            Autenticación no configurada
          </GradientHeading>
        </TextureCardHeader>
        <TextureCardContent>
          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            Faltan las variables de entorno de Supabase (<code className="mono">NEXT_PUBLIC_SUPABASE_URL</code> y{" "}
            <code className="mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>). Sin esto el tablero no puede
            verificar quién entra, así que queda bloqueado por defecto.
          </p>
        </TextureCardContent>
      </TextureCardStyled>
    </Shell>
  );
}

export function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await signIn(email.trim(), password);
      // onAuthStateChange en useAuth() detecta la sesión y renderiza el dashboard.
    } catch (err: any) {
      setError(err?.message ?? "No se pudo iniciar sesión.");
      setBusy(false);
    }
  };

  return (
    <Shell>
      <TextureCardStyled className="w-full">
        <TextureCardHeader className="px-6 pt-7 pb-1 flex flex-col items-center text-center">
          <Image
            src="/brand/agrology-iso-ink.png"
            alt=""
            width={30}
            height={34}
            className="h-8 w-auto mb-3 opacity-90"
          />
          <GradientHeading size="xs" weight="semi" className="mb-1">
            Iniciar sesión
          </GradientHeading>
          <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
            Acceso con tu email y contraseña de Agrology.
          </p>
        </TextureCardHeader>

        <TextureSeparator />

        <TextureCardContent className="pt-5">
          <form onSubmit={submit} className="flex flex-col gap-3">
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nombre@agrology.com"
              className="rounded-[10px] border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--border-default)", color: "var(--text-strong)", background: "var(--bg-panel)" }}
            />
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Contraseña"
              className="rounded-[10px] border px-3 py-2.5 text-[14px] outline-none"
              style={{ borderColor: "var(--border-default)", color: "var(--text-strong)", background: "var(--bg-panel)" }}
            />
            {error && <div className="text-[12px]" style={{ color: "var(--neg)" }}>{error}</div>}
            <TextureButton type="submit" variant="accent" disabled={busy} className="mt-1">
              {busy ? "Ingresando…" : "Ingresar"}
            </TextureButton>
          </form>
        </TextureCardContent>

        <TextureSeparator />

        <TextureCardFooter className="justify-center px-6 py-3">
          <span className="text-[11px]" style={{ color: "var(--text-subtle)" }}>
            Acceso restringido al equipo de Agrology
          </span>
        </TextureCardFooter>
      </TextureCardStyled>
    </Shell>
  );
}

export function ForbiddenScreen({ email }: { email?: string | null }) {
  return (
    <Shell>
      <TextureCardStyled className="w-full">
        <TextureCardHeader className="px-6 pt-6 pb-2">
          <GradientHeading size="xs" weight="semi">
            Sin acceso
          </GradientHeading>
        </TextureCardHeader>
        <TextureCardContent>
          <p className="text-[13px] mb-4" style={{ color: "var(--text-muted)" }}>
            {email ? <><strong style={{ color: "var(--text-strong)" }}>{email}</strong> no</> : "Esta cuenta no"} tiene acceso a este tablero.
          </p>
          <TextureButton variant="secondary" onClick={() => signOut()}>
            Probar con otra cuenta
          </TextureButton>
        </TextureCardContent>
      </TextureCardStyled>
    </Shell>
  );
}
