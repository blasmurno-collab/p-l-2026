import { getSupabase } from "./supabase";

// Lista blanca de acceso al tablero. Editar acá para agregar/quitar personas
// (y replicar la misma lista en las políticas RLS de supabase.sql).
export const ALLOWED_EMAILS = [
  "blas.murno@agrology.com",
  "lionel.zaga@agrology.com",
  "natalia.greco@agrology.com",
  "ngreco@agrology.com",
  "anibal.guanca@agrology.com",
  "felipe.belamendia@agrology.com",
  "nahuel.ponce@agrology.com",
  "fermin.perez@agrology.com",
  "manuel.morales@agrology.com",
];

export function isAllowed(email?: string | null): boolean {
  return !!email && ALLOWED_EMAILS.includes(email.toLowerCase());
}

export async function signIn(email: string, password: string): Promise<void> {
  // No golpea a Supabase si el email no está en la lista blanca: evita intentos
  // de login (y quema de rate-limit) para cualquiera que no sea del equipo.
  if (!isAllowed(email)) {
    throw new Error("Este email no tiene acceso a este tablero.");
  }
  const { error } = await getSupabase().auth.signInWithPassword({ email, password });
  if (error) {
    if (error.message.toLowerCase().includes("invalid login credentials")) {
      throw new Error("Email o contraseña incorrectos.");
    }
    throw error;
  }
}

export async function signOut(): Promise<void> {
  await getSupabase().auth.signOut();
}
