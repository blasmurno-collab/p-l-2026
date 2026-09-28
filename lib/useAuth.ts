"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase, supabaseConfigured } from "./supabase";
import { isAllowed } from "./auth";

export type AuthStatus = "not-configured" | "loading" | "signed-out" | "forbidden" | "signed-in";

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>(supabaseConfigured() ? "loading" : "not-configured");

  useEffect(() => {
    if (!supabaseConfigured()) return;
    const sb = getSupabase();

    const apply = (sess: Session | null) => {
      setSession(sess);
      if (!sess) setStatus("signed-out");
      else setStatus(isAllowed(sess.user.email) ? "signed-in" : "forbidden");
    };

    sb.auth.getSession().then(({ data }) => apply(data.session));
    const { data: sub } = sb.auth.onAuthStateChange((_event, sess) => apply(sess));
    return () => sub.subscription.unsubscribe();
  }, []);

  return { session, status };
}
