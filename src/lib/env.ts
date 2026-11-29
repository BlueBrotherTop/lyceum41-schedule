function isRealValue(val: string | undefined): boolean {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.includes("YOUR_PROJECT_ID") || trimmed.includes("YOUR_SUPABASE")) {
    return false;
  }
  return true;
}

export function isSupabaseConfigured(): boolean {
  if (process.env.ENABLE_LOCAL_STORE === "true") {
    return false;
  }
  return (
    isRealValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isRealValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function hasServiceRoleKey(): boolean {
  return isRealValue(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

export function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function getSupabaseServiceRoleKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
}
