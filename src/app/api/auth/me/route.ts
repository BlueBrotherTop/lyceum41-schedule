import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({
    user,
    mode: isSupabaseConfigured() ? "supabase" : "local",
  });
}
