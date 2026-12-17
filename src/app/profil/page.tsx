"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Gauge,
  GraduationCap,
  LogOut,
  Printer,
  Star,
  Trophy,
  User,
} from "lucide-react";
import {
  StudentAccount,
  WeeklyScoreEntry,
  getActiveStudent,
  loadPlatformData,
  setActiveStudent,
} from "@/lib/platformStore";
import { GamificationHUD } from "@/components/GamificationHUD";

const LEVEL_ROUTE: Record<StudentAccount["level"], string> = {
  "Okul Öncesi": "/okul-oncesi",
  İlkokul: "/ilkokul",
  Ortaokul: "/ortaokul",
  Lise: "/lise",
};

export default function StudentProfilePage() {
  const router = useRouter();
  const [student, setStudent] = useState<StudentAccount | null>(null);
  const [scores, setScores] = useState<WeeklyScoreEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const active = getActiveStudent();
    setStudent(active);
    if (active) {
      const data = loadPlatformData();
      const mine = data.weeklyScores
        .filter((w) => w.studentId === active.id)
        .sort((a, b) => a.week - b.week);
      setScores(mine);
    }
    setLoaded(true);
  }, []);

  const handleLogout = () => {
    setActiveStudent(null);
    setStudent(null);
    router.push("/ogretmen-paneli?mode=student");
  };

  if (!loaded) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Profil yükleniyor...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <User className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Öğrenci Profili
        </h1>
        <p className="text-sm text-slate-600">
          İlerleme durumunu, puanlarını ve tamamladığın haftaları görmek için öğrenci hesabınla giriş yapmalısın.
        </p>
        <Link
          href="/ogretmen-paneli?mode=student"
          className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow hover:bg-indigo-500 transition"
        >
          <GraduationCap className="h-4 w-4" />
          Öğrenci Girişi Yap
        </Link>
      </div>
    );
  }

  const totalWeeklyPoints = scores.reduce((acc, s) => acc + s.points, 0);
  const totalTasks = scores.reduce((acc, s) => acc + s.completedCount, 0);
  const progressPct = Math.min(100, Math.round((scores.length / 37) * 100));
  const avgSec =
    scores.length > 0
      ? Math.round(
          scores.reduce((acc, s) => acc + s.totalTimeMs, 0) / scores.length / 1000
        )
      : 0;
  const maxWeekPoints =
    scores.length > 0 ? Math.max(...scores.map((s) => s.points), 1) : 1;
  const highestWeek =
    scores.length > 0 ? Math.max(...scores.map((s) => s.week)) : 0;
  const targetRoute = LEVEL_ROUTE[student.level] ?? "/haftalik-plan";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Print-only Header */}
      <div className="hidden print:block border-b border-slate-300 pb-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">
              robotikkodla.com — Öğrenci Gelişim Raporu
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Öğrenci: <strong>{student.name}</strong> (@{student.username})
              {student.school ? ` • ${student.school}` : ""} • Sınıf:{" "}
              {student.className} • Kademe: {student.level}
            </p>
          </div>
          <span className="text-xs text-slate-500">
            Tarih: {new Date().toLocaleDateString("tr-TR")}
          </span>
        </div>
      </div>

      {/* Header Profile Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl print:bg-slate-900 print:shadow-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600/30 border border-indigo-400/40 text-2xl font-extrabold">
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold">
                  {student.name}
                </h1>
                <span className="rounded-full bg-indigo-500/30 border border-indigo-400/40 px-3 py-0.5 text-xs font-bold text-indigo-200">
                  {student.level}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Kullanıcı Adı:{" "}
                <strong className="text-white">@{student.username}</strong> •
                Sınıf: <strong className="text-white">{student.className}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="print:hidden inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600/80 transition"
          >
            <LogOut className="h-4 w-4" />
            Çıkış Yap
          </button>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <Trophy className="h-4 w-4 text-amber-400" />
              Toplam Puan
            </div>
            <div className="mt-1 text-xl font-extrabold text-white">
              {totalWeeklyPoints.toLocaleString("tr-TR")}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <Star className="h-4 w-4 text-yellow-400" />
              Yıldızlarım
            </div>
            <div className="mt-1 text-xl font-extrabold text-white">
              {student.stars}
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <CalendarDays className="h-4 w-4 text-sky-400" />
              Tamamlanan Hafta
            </div>
            <div className="mt-1 text-xl font-extrabold text-white">
              {scores.length} Hafta
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/10 p-3.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-300">
              <Award className="h-4 w-4 text-emerald-400" />
              Güncel Aşama
            </div>
            <div className="mt-1 text-xl font-extrabold text-white">
              {highestWeek > 0 ? `${highestWeek}. Hafta` : "Başlangıç"}
            </div>
          </div>
        </div>
      </div>

      {/* Personal Robot, Badges, Daily Bonus & XP (Only for logged-in student) */}
      <div className="print:hidden">
        <GamificationHUD />
      </div>

      {/* Visual Student Analytics & PDF Report (Strictly Personal) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
              <BarChart3 className="h-5 w-5 text-indigo-600" />
              Gelişim Analizim &amp; Aşama Durumu
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              37 haftalık müfredat ilerlemen, çözüm hızın ve kişisel performans özetin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="print:hidden inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 transition"
          >
            <Printer className="h-4 w-4" />
            PDF Olarak Kaydet / Yazdır
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
              <span>Müfredat İlerlemesi</span>
              <span>%{progressPct}</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-[11px] text-indigo-700">
              {scores.length} / 37 hafta tamamlandı
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
              <Gauge className="h-4 w-4 text-emerald-600" />
              Ortalama Çözüm Hızı
            </div>
            <div className="text-2xl font-extrabold text-emerald-950">
              {scores.length > 0 ? `${avgSec} sn` : "—"}
            </div>
            <p className="text-[11px] text-emerald-700">
              Tamamlanan haftaların ortalama süresi
            </p>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <CheckCircle2 className="h-4 w-4 text-amber-600" />
              Toplam Tamamlanan Görev
            </div>
            <div className="text-2xl font-extrabold text-amber-950">
              {totalTasks} Görev
            </div>
            <p className="text-[11px] text-amber-700">
              Kişisel kademe ve haftalık plan görevlerin
            </p>
          </div>
        </div>

        {scores.length > 0 && (
          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
              Haftalık Puan &amp; Hız Grafiği
            </h3>
            <div className="space-y-2">
              {scores.map((entry) => {
                const barWidth = Math.max(
                  8,
                  Math.round((entry.points / maxWeekPoints) * 100)
                );
                return (
                  <div
                    key={`bar-${entry.week}-${entry.updatedAt}`}
                    className="grid grid-cols-12 items-center gap-3 text-xs"
                  >
                    <span className="col-span-3 sm:col-span-2 font-bold text-slate-700">
                      {entry.week}. Hafta
                    </span>
                    <div className="col-span-6 sm:col-span-7 h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    <span className="col-span-3 text-right font-bold text-slate-700">
                      {entry.points}p • {Math.round(entry.totalTimeMs / 1000)}sn
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Quick Continue Card */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Kaldığın Yerden Devam Et ({student.level})
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Kendi eğitim kademene veya 37 haftalık plan sayfasına geçerek puanını artırabilirsin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={targetRoute}
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-2.5 text-xs font-extrabold text-white shadow hover:bg-indigo-500 transition"
          >
            {student.level} Bölümüne Git
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/haftalik-plan"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Haftalık Plan
          </Link>
        </div>
      </div>

      {/* Completed Weeks Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">
          Haftalık Başarı &amp; Aşama Geçmişim
        </h2>

        {scores.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            Henüz tamamladığın bir hafta yok. Yukarıdaki{" "}
            <strong>{student.level} Bölümüne Git</strong> butonuna tıklayarak ilk görevini çözebilirsin!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {scores.map((entry) => (
              <div
                key={`${entry.week}-${entry.updatedAt}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    {entry.week}. Hafta
                  </span>
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700">
                    {entry.points} Puan
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-600">
                  <span>Süre: {Math.round(entry.totalTimeMs / 1000)} sn</span>
                  <span>Görev: {entry.completedCount}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
