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
    activeClass: "bg-sky-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-sky-50 hover:text-sky-700",
    badgeActive: "bg-white/20 text-white",
    badgeIdle: "bg-sky-100 text-sky-700",
  },
  {
    href: "/ilkokul",
    label: "İlkokul",
    badge: "7–10 Yaş",
    icon: Bot,
    activeClass: "bg-amber-500 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-amber-50 hover:text-amber-700",
    badgeActive: "bg-white/20 text-white",
    badgeIdle: "bg-amber-100 text-amber-800",
  },
  {
    href: "/ortaokul",
    label: "Ortaokul",
    badge: "10–14 Yaş",
    icon: Cpu,
    activeClass: "bg-emerald-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-emerald-50 hover:text-emerald-700",
    badgeActive: "bg-white/20 text-white",
    badgeIdle: "bg-emerald-100 text-emerald-700",
  },
  {
    href: "/lise",
    label: "Lise",
    badge: "14–18 Yaş",
    icon: Code2,
    activeClass: "bg-indigo-600 text-white shadow-sm",
    idleClass: "text-slate-700 hover:bg-indigo-50 hover:text-indigo-700",
    badgeActive: "bg-white/20 text-white",
    badgeIdle: "bg-indigo-100 text-indigo-700",
  },
  {
    href: "/haftalik-plan",
    label: "Haftalık Lig",
    badge: "Yıllık Plan",
    icon: CalendarDays,
    isLeague: true,
    activeClass: "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm shadow-orange-500/25",
    idleClass: "text-slate-700 hover:bg-orange-50 hover:text-orange-700",
    badgeActive: "bg-white/20 text-white",
    badgeIdle: "bg-orange-100 text-orange-700",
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
    <header className="relative z-40 bg-transparent print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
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
                  className={`ml-1.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-1.5 text-sm font-bold text-white shadow-sm shadow-orange-500/25 transition hover:-translate-y-0.5 hover:from-amber-400 hover:to-orange-400 ${
                    active ? "ring-2 ring-orange-300 ring-offset-1" : ""
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5 text-white" />
                  <span>{item.label}</span>
                </Link>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active ? item.activeClass : item.idleClass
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
              className="group inline-flex items-center gap-2 rounded-full bg-indigo-600 pl-1.5 pr-3 py-1 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-500"
              title="Profilim, Robotum ve Gelişim Raporum"
            >
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={activeStudent.name}
                  className="h-7 w-7 rounded-full object-cover ring-2 ring-white/40"
                />
              ) : gamify ? (
                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-white/40">
                  <RobotAvatar config={gamify.avatar} size="sm" />
                </div>
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
                  <User className="h-4 w-4" />
                </span>
              )}
              <span className="max-w-[92px] truncate">{activeStudent.name.split(" ")[0]}</span>
              {gamify && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">
                  <Zap className="h-3 w-3 text-amber-900" />
                  {gamify.xp.toLocaleString("tr-TR")} XP
                </span>
              )}
              {hasUnlockableSkin && (
                <span
                  className="hidden sm:inline-flex items-center rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold text-white"
                  title="Mağazada açılabilir yeni robot öğesi var"
                >
                  Yeni Öğe
                </span>
              )}
            </Link>
          ) : activeTeacher ? (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-emerald-600/20 transition hover:bg-emerald-500"
            >
              <GraduationCap className="h-4 w-4" />
              <span>{activeTeacher.name.split(" ")[0]} · Panel</span>
            </Link>
          ) : (
            <Link
              href="/ogretmen-paneli"
              className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-sm shadow-indigo-500/25 transition hover:bg-indigo-500"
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sky-200/80 bg-white/90 text-slate-700 shadow-xs hover:bg-white md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="mx-4 mb-2 rounded-2xl border border-sky-100 bg-white/95 p-3 shadow-lg backdrop-blur-md md:hidden">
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
                    active ? item.activeClass : `bg-slate-50/70 ${item.idleClass}`
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      active ? item.badgeActive : item.badgeIdle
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
