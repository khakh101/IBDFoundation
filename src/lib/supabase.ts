import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Null until the project's keys are set, so the site still builds and runs without a database. */
export function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}
