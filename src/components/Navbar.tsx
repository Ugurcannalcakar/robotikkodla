"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  CalendarDays,
  Code2,
  Cpu,
  GraduationCap,
  Menu,
  Puzzle,
  Trophy,
  User,
  X,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import { RobotAvatar } from "./RobotAvatar";
import {
  GamificationState,
  SHOP_ITEMS,
  loadGamification,
} from "@/lib/gamification";
import {
  StudentAccount,
  TeacherAccount,
  getActiveStudent,
  getActiveTeacher,
} from "@/lib/platformStore";

const navItems = [
  {
    href: "/okul-oncesi",
    label: "Okul Öncesi",
    badge: "4–6 Yaş",
    icon: Puzzle,
  },
  {
    href: "/ilkokul",
    label: "İlkokul",
    badge: "7–10 Yaş",
    icon: Bot,
  },
  {
    href: "/ortaokul",
    label: "Ortaokul",
    badge: "10–14 Yaş",
    icon: Cpu,
  },
  {
    href: "/lise",
    label: "Lise",
    badge: "14–18 Yaş",
    icon: Code2,
  },
  {
    href: "/haftalik-plan",
    label: "Haftalık Lig",
    badge: "Yıllık Plan",
    icon: CalendarDays,
    isLeague: true,
  },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [activeStudent, setActiveStudent] = useState<StudentAccount | null>(null);
  const [activeTeacher, setActiveTeacher] = useState<TeacherAccount | null>(null);
  const [gamify, setGamify] = useState<GamificationState | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    const syncAuth = () => {
      const st = getActiveStudent();
      setActiveStudent(st);
      setActiveTeacher(getActiveTeacher());
      setGamify(loadGamification());
      if (st) {
        try {
          setPhotoUrl(localStorage.getItem(`rk_student_photo_${st.id}`));
        } catch {
          setPhotoUrl(null);
        }
      } else {
        setPhotoUrl(null);
      }
    };
    syncAuth();
    window.addEventListener("rk-auth-changed", syncAuth);
    window.addEventListener("rk-gamification-changed", syncAuth);
    window.addEventListener("rk-profile-photo-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("rk-auth-changed", syncAuth);
      window.removeEventListener("rk-gamification-changed", syncAuth);
      window.removeEventListener("rk-profile-photo-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, [pathname]);

  const hasUnlockableSkin = Boolean(
    gamify &&
      SHOP_ITEMS.some(
        (item) =>
          item.cost > 0 &&
          !gamify.unlockedItems.includes(item.id) &&
          gamify.xp >= item.cost
      )
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop navigation */}
        <nav aria-label="Ana menü" className="hidden md:flex items-center gap-1 lg:gap-1.5">
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            if (item.isLeague) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`ml-1 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-amber-300 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-slate-50/80 text-slate-700 hover:border-amber-200 hover:bg-amber-50/70 hover:text-amber-900"
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-600" />
                  <span>{item.label}</span>
                </Link>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-100 font-semibold text-[#0f2942]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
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
              className="group inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1.5 pr-3 py-1 text-xs sm:text-sm font-semibold text-slate-900 shadow-xs transition hover:border-slate-300 hover:bg-slate-50"
              title="Profilim, Robotum ve Gelişim Raporum"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={activeStudent.name}
                  className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-200"
                />
              ) : gamify ? (
                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-slate-100 p-0.5 ring-1 ring-slate-200">
                  <RobotAvatar config={gamify.avatar} size="sm" />
                </div>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                  <User className="h-4 w-4" />
                </span>
              )}
              <span className="max-w-[92px] truncate">{activeStudent.name.split(" ")[0]}</span>
              {gamify && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-800 border border-amber-200/70">
                  <Zap className="h-3 w-3 text-amber-600" />
                  {gamify.xp.toLocaleString("tr-TR")} XP
                </span>
              )}
              {hasUnlockableSkin && (
                <span
                  className="hidden sm:inline-flex items-center rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-bold text-sky-700 border border-sky-200"
                  title="Mağazada açılabilir yeni robot öğesi var"
                >
                  Yeni Öğe
                </span>
              )}
            </Link>
          ) : activeTeacher ? (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <GraduationCap className="h-4 w-4" />
              <span>{activeTeacher.name.split(" ")[0]} · Panel</span>
            </Link>
          ) : (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <GraduationCap className="h-4 w-4" />
              <span>Giriş Yap</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-[#0f2942] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                      active
                        ? "bg-white/15 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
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
