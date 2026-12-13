"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  LogOut,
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
  const highestWeek =
    scores.length > 0 ? Math.max(...scores.map((s) => s.week)) : 0;
  const targetRoute = LEVEL_ROUTE[student.level] ?? "/haftalik-plan";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      {/* Header Profile Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl">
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 border border-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-rose-600/80 transition"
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

      {/* Quick Continue Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-5">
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
