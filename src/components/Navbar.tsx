"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, CalendarDays, Code2, Cpu, GraduationCap, Menu, Puzzle, Trophy, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import {
  StudentAccount,
  TeacherAccount,
  getActiveStudent,
  getActiveTeacher,
} from "@/lib/platformStore";

const navItems = [
  {
    href: "/haftalik-plan",
    label: "Haftalık Kodlama Ligi",
    badge: "Lig",
    icon: CalendarDays,
    activeClass: "bg-indigo-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700",
    badgeActive: "bg-white/25 text-white",
    badgeIdle: "bg-indigo-100 text-indigo-700",
  },
  {
    href: "/okul-oncesi",
    label: "Okul Öncesi",
    badge: "4–6",
    icon: Puzzle,
    activeClass: "bg-amber-500 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-amber-50 hover:text-amber-700",
    badgeActive: "bg-white/25 text-white",
    badgeIdle: "bg-amber-100 text-amber-700",
  },
  {
    href: "/ilkokul",
    label: "İlkokul",
    badge: "7–10",
    icon: Bot,
    activeClass: "bg-emerald-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700",
    badgeActive: "bg-white/25 text-white",
    badgeIdle: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/ortaokul",
    label: "Ortaokul",
    badge: "10–14",
    icon: Cpu,
    activeClass: "bg-sky-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-sky-50 hover:text-sky-700",
    badgeActive: "bg-white/25 text-white",
    badgeIdle: "bg-sky-100 text-sky-700",
  },
  {
    href: "/lise",
    label: "Lise",
    badge: "14–18",
    icon: Code2,
    activeClass: "bg-violet-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-violet-50 hover:text-violet-700",
    badgeActive: "bg-white/25 text-white",
    badgeIdle: "bg-violet-100 text-violet-700",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentAccount | null>(null);
  const [activeTeacher, setActiveTeacher] = useState<TeacherAccount | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      setActiveStudent(getActiveStudent());
      setActiveTeacher(getActiveTeacher());
    };
    syncAuth();
    window.addEventListener("rk-auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("rk-auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, [pathname]);

  return (
    <header className="relative z-40 bg-transparent print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop clean text nav with vibrant League trophy pill */}
        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            if (item.href === "/haftalik-plan") {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs sm:text-sm font-extrabold text-white shadow-sm shadow-orange-500/25 transition hover:-translate-y-0.5 ${
                    active
                      ? "bg-gradient-to-r from-orange-600 to-amber-500 ring-2 ring-orange-300"
                      : "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400"
                  }`}
                >
                  <Trophy className="h-4 w-4 text-yellow-100" />
                  <span>Haftalık Kodlama Ligi</span>
                  <span className="h-2 w-2 rounded-full bg-yellow-200 animate-pulse" />
                </Link>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-bold transition-colors ${
                  active
                    ? "text-sky-700 underline decoration-2 underline-offset-8"
                    : "text-slate-700 hover:text-[#0f2942]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {activeStudent ? (
            <Link
              href="/profil"
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-indigo-500"
              title="Profilim, Robotum, Rozetlerim ve Gelişim Raporum"
            >
              <User className="h-4 w-4" />
              <span>{activeStudent.name.split(" ")[0]} • Robotum &amp; Profil</span>
            </Link>
          ) : activeTeacher ? (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-emerald-500"
            >
              <GraduationCap className="h-4 w-4" />
              <span>{activeTeacher.name.split(" ")[0]} • Panelim</span>
            </Link>
          ) : (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-indigo-600"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Giriş Yap</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-200/70 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold transition ${
                    active ? item.activeClass : "bg-slate-50 text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      active ? item.badgeActive : item.badgeIdle
                    }`}
                  >
                    {item.badge} Yaş
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
