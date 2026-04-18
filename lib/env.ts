const SUPABASE_URL_NAMES = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"] as const;
const SUPABASE_PUBLISHABLE_KEY_NAMES = [
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "ANON",
] as const;
const SITE_URL_NAMES = ["NEXT_PUBLIC_SITE_URL", "SITE_URL"] as const;

function readFirstEnv(names: readonly string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  return undefined;
}

function requireEnv(names: readonly string[], label: string): string {
  const value = readFirstEnv(names);

  if (!value) {
    throw new Error(`Missing required environment variable for ${label}. Checked: ${names.join(", ")}.`);
  }

  return value;
}

export interface PublicSupabaseEnv {
  url: string;
  publishableKey: string;
}

export function getPublicSupabaseEnv(): PublicSupabaseEnv {
  return {
    url: requireEnv(SUPABASE_URL_NAMES, "Supabase URL"),
    publishableKey: requireEnv(SUPABASE_PUBLISHABLE_KEY_NAMES, "Supabase publishable key"),
  };
}

export function getSiteUrl(): string {
  const siteUrl = readFirstEnv(SITE_URL_NAMES) ?? "http://localhost:3000";

  return siteUrl.replace(/\/$/, "");
}
