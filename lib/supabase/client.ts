import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/config";

export function createSupabaseServerClient() {
  const env = getEnv();

  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    return null;
  }

  if (!isSupabaseApiUrl(env.supabaseUrl)) {
    return null;
  }

  return createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false }
  });
}

export function isSupabaseApiUrl(url: string) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol.startsWith("http") &&
      parsed.hostname.endsWith(".supabase.co") &&
      !parsed.hostname.includes("supabase.com")
    );
  } catch {
    return false;
  }
}
