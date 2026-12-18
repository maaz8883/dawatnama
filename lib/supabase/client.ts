"use client";

import { createBrowserClient } from "@supabase/ssr";
import { supabaseConfigured, supabaseKey, supabaseUrl } from "./config";

export function createClient() {
  if (!supabaseConfigured) return null;
  return createBrowserClient(supabaseUrl, supabaseKey);
}
