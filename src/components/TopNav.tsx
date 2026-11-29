"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, LogIn, LogOut, ShieldCheck, UserCheck } from "lucide-react";
import type { AuthSessionUser } from "@/types/database";

interface TopNavProps {
  user: AuthSessionUser | null;
  storageMode: "supabase" | "local";
}

export function TopNav({ user, storageMode }: TopNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/verify-otp", { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  const navLinkClass = (href: string) => {
    const active = pathname === href;
    return [
      "inline-flex items-center gap-1.5 px-2 py-1 sm:px-3 sm:py-1.5 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap",
      active
        ? "bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]"
        : "text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] border border-transparent",
    ].join(" ");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 text-[#0F172A]">
            <span className="flex h-8 w-8 items-center justify-center rounded-md border border-[#E2E8F0] bg-[#F8FAFC] font-mono text-xs font-semibold text-[#2563EB] tabular-nums">
              41
            </span>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight text-[#0F172A]">
                МБОУ «Лицей №41»
              </div>
              <div className="text-xs text-[#64748B]">
                Младший корпус · 5–7 классы
              </div>
            </div>
          </Link>

          {storageMode === "local" && (
            <span className="hidden rounded border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-0.5 text-[11px] font-medium text-[#64748B] sm:inline-block">
              Локальный режим
            </span>
          )}
        </div>

        <nav className="order-3 flex w-full items-center gap-1 overflow-x-auto border-t border-[#E2E8F0] pt-2 sm:order-2 sm:w-auto sm:border-t-0 sm:pt-0">
          <Link href="/" className={navLinkClass("/")}>
            <Calendar className="h-4 w-4" />
            <span>Расписание</span>
          </Link>
          <Link href="/teacher" className={navLinkClass("/teacher")}>
            <UserCheck className="h-4 w-4" />
            <span>Кабинет учителя</span>
          </Link>
          {(!user || user.role === "admin") && (
            <Link href="/admin" className={navLinkClass("/admin")}>
              <ShieldCheck className="h-4 w-4" />
              <span>Завуч</span>
            </Link>
          )}
        </nav>

        <div className="order-2 flex items-center gap-2 sm:order-3">
          {user ? (
            <>
              <div className="hidden text-right sm:block">
                <div className="text-xs font-medium text-[#0F172A]">
                  {user.full_name || user.email}
                </div>
                <div className="text-[11px] text-[#64748B]">
                  {user.role === "admin" ? "Завуч" : "Учитель"} · {user.email}
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Выйти</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#2563EB] px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
            >
              <LogIn className="h-4 w-4" />
              <span>Войти</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
