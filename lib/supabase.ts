import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { getPublicSupabaseEnv } from "@/lib/env";
import type { Database } from "@/lib/types";

type AppSupabaseClient = SupabaseClient<Database>;

const SUPABASE_SERVICE_ROLE_NAMES = ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SERVICE_ROLE"] as const;

let browserClient: AppSupabaseClient | null = null;

function getSupabaseClientOptions() {
  return {
    auth: {
      autoRefreshToken: false,
      detectSessionInUrl: false,
      persistSession: false,
    },
  };
}

function getServiceRoleKey(): string {
  if (typeof window !== "undefined") {
    throw new Error("The Supabase service role client can only be created on the server.");
  }

  for (const name of SUPABASE_SERVICE_ROLE_NAMES) {
    const value = process.env[name];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  throw new Error(
    `Missing required environment variable for the Supabase service role key. Checked: ${SUPABASE_SERVICE_ROLE_NAMES.join(
      ", ",
    )}.`,
  );
}

export const QUEST_EVIDENCE_BUCKET = "quest-evidence";

export function createSupabaseBrowserClient(): AppSupabaseClient {
  if (browserClient) {
    return browserClient;
  }

  const { url, publishableKey } = getPublicSupabaseEnv();

  browserClient = createBrowserClient<Database>(url, publishableKey, {
    ...getSupabaseClientOptions(),
    isSingleton: true,
  });

  return browserClient;
}

export function createSupabaseServerClient(): AppSupabaseClient {
  const { url, publishableKey } = getPublicSupabaseEnv();

  return createClient<Database>(url, publishableKey, getSupabaseClientOptions());
}

export function createSupabaseAdminClient(): AppSupabaseClient {
  const { url } = getPublicSupabaseEnv();
  const serviceRoleKey = getServiceRoleKey();

  return createClient<Database>(url, serviceRoleKey, getSupabaseClientOptions());
}
