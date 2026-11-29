"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, KeyRound, Loader2, Mail } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

interface LoginClientProps {
  storageMode: "supabase" | "local";
  initialError?: string | null;
}

export function LoginClient({ storageMode, initialError }: LoginClientProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [info, setInfo] = useState<string | null>(null);
  const [localHintCode, setLocalHintCode] = useState<string | null>(null);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail }),
      });

      const data = (await res.json()) as {
        allowed?: boolean;
        mode?: "supabase" | "local";
        devHintCode?: string;
        error?: string;
      };

      if (!res.ok || !data.allowed) {
        setError(data.error || "Доступ закрыт. Обратитесь к администратору");
        return;
      }

      if (data.mode === "supabase") {
        const supabase = createBrowserSupabaseClient();
        const { error: otpError } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (otpError) {
          setError(otpError.message);
          return;
        }
        setInfo(
          "На вашу почту отправлена ссылка для входа — откройте письмо и перейдите по ней (либо введите 6-значный код, если настроен шаблон с кодом)."
        );
      } else {
        setLocalHintCode(data.devHintCode ?? null);
        setInfo(
          "Локальный режим: письмо не отправляется. Используйте проверочный код ниже."
        );
      }

      setStep("otp");
    } catch {
      setError("Ошибка сети. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanOtp = otp.trim();

      if (storageMode === "supabase") {
        const supabase = createBrowserSupabaseClient();
        const { error: verError } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: cleanOtp,
          type: "email",
        });
        if (verError) {
          setError("Неверный или просроченный код");
          return;
        }
      } else {
        const res = await fetch("/api/auth/verify-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, token: cleanOtp }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setError(data.error || "Неверный код");
          return;
        }
      }

      const meRes = await fetch("/api/auth/me", { cache: "no-store" });
      const meData = (await meRes.json()) as {
        user?: { role: "teacher" | "admin" } | null;
      };
      if (meData.user?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/teacher");
      }
      router.refresh();
    } catch {
      setError("Не удалось подтвердить код");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-lg border border-[#E2E8F0] bg-white p-6">
        <div className="mb-5 border-b border-[#E2E8F0] pb-4">
          <h1 className="text-lg font-semibold text-[#0F172A]">
            Вход для учителей и завуча
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Вход без пароля по одноразовому коду на корпоративный или личный
            email из белого списка.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            data-testid="login-error"
            className="mb-4 flex items-start gap-2 rounded-md border border-[#FECACA] bg-[#FEF2F2] px-3 py-2.5 text-sm text-[#B91C1C]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-2.5 text-sm text-[#1E40AF]">
            <div>{info}</div>
            {localHintCode && (
              <div className="mt-1.5 font-mono text-sm font-semibold text-[#2563EB] tabular-nums">
                Код для входа: <span data-testid="local-otp-hint">{localHintCode}</span>
              </div>
            )}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-[#0F172A]"
              >
                Электронная почта
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="teacher@lyceum41.ru"
                  className="w-full rounded-md border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="request-otp-btn"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>Получить одноразовый код</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label
                htmlFor="login-otp"
                className="mb-1.5 block text-xs font-medium text-[#0F172A]"
              >
                Одноразовый код из письма ({email})
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-md border border-[#E2E8F0] bg-white py-2 pl-9 pr-3 font-mono text-sm tracking-widest text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              data-testid="verify-otp-btn"
              className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>Подтвердить и войти</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("email");
                setOtp("");
                setError(null);
                setInfo(null);
                setLocalHintCode(null);
              }}
              className="w-full text-center text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
            >
              Указать другой email
            </button>
          </form>
        )}

        {storageMode === "local" && (
          <div className="mt-6 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs text-[#475569]">
            <div className="font-semibold text-[#0F172A]">
              Тестовые учётные записи (Локальный режим):
            </div>
            <ul className="mt-1.5 space-y-1 font-mono text-[11px]">
              <li>
                <button
                  type="button"
                  onClick={() => setEmail("zavuch@lyceum41.ru")}
                  className="text-[#2563EB] hover:underline"
                >
                  zavuch@lyceum41.ru
                </button>{" "}
                — Завуч (admin)
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setEmail("rus23@lyceum41.ru")}
                  className="text-[#2563EB] hover:underline"
                >
                  rus23@lyceum41.ru
                </button>{" "}
                — Русский язык (каб. 23)
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setEmail("hist21@lyceum41.ru")}
                  className="text-[#2563EB] hover:underline"
                >
                  hist21@lyceum41.ru
                </button>{" "}
                — История (каб. 21)
              </li>
            </ul>
          </div>
        )}
      </div>
    </main>
  );
}
