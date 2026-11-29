import { redirect } from "next/navigation";
import { LoginClient } from "@/components/LoginClient";
import { TopNav } from "@/components/TopNav";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; pending?: string; email?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    redirect(user.role === "admin" ? "/admin" : "/teacher");
  }

  const sp = await searchParams;
  const storageMode = isSupabaseConfigured() ? "supabase" : "local";

  let initialError: string | null = null;
  if (sp.error === "not_whitelisted") {
    initialError = "Доступ закрыт. Обратитесь к администратору";
  } else if (sp.error === "auth_failed") {
    initialError = "Не удалось завершить вход. Попробуйте ещё раз.";
  }

  const initialPending = sp.pending === "1";
  const pendingEmail = sp.email ?? null;

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <TopNav user={null} storageMode={storageMode} />
      <LoginClient
        storageMode={storageMode}
        initialError={initialError}
        initialPending={initialPending}
        pendingEmail={pendingEmail}
      />
    </div>
  );
}
