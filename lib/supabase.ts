// Cliente único de Supabase, compartido por datos (store.ts) y auth (auth.ts).
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let _client: SupabaseClient | null = null;

export function supabaseConfigured(): boolean {
  return Boolean(URL && KEY);
}

export function getSupabase(): SupabaseClient {
  if (!_client) _client = createClient(URL!, KEY!);
  return _client;
}
