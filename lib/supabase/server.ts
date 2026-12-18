import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { supabaseConfigured, supabaseKey, supabaseUrl } from "./config";

/** Supabase client for server components, server actions and route handlers. Null until Supabase is set up. */
export async function createClient() {
  // Read cookies first so every page using this is rendered per request, even before Supabase is set up.
  const cookieStore = await cookies();
  if (!supabaseConfigured) return null;
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a server component, where cookies are read-only. The proxy refreshes the session instead.
        }
      },
    },
  });
}
