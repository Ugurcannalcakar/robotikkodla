"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  Camera,
  CheckCircle2,
  Gamepad2,
  Gauge,
  GraduationCap,
  Lock,
  LogOut,
  Printer,
  Sparkles,
  Star,
  Swords,
  Trash2,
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
import {
  getAllDetailedGameProgress,
  type DetailedGameProgress,
} from "@/lib/arenaStore";
import {
  GamificationState,
  SHOP_ITEMS,
  loadGamification,
} from "@/lib/gamification";
import { TOTAL_WEEKS } from "@/lib/proceduralEngine";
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
  const [allWeeklyScores, setAllWeeklyScores] = useState<WeeklyScoreEntry[]>([]);
  const [gameStats, setGameStats] = useState<DetailedGameProgress[]>([]);
  const [catFilter, setCatFilter] = useState<"all" | "Okul Öncesi" | "İlkokul" | "Ortaokul" | "Lise">("all");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [gamify, setGamify] = useState<GamificationState | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let initializedFilter = false;
    const syncAll = () => {
      const active = getActiveStudent();
      setGamify(loadGamification());
      if (active) {
        const data = loadPlatformData();
        const freshStudent = data.students.find((s) => s.id === active.id) ?? active;
        setStudent(freshStudent);
        setAllWeeklyScores(data.weeklyScores);
        const mine = data.weeklyScores
          .filter((w) => w.studentId === freshStudent.id)
          .sort((a, b) => a.week - b.week);
        setScores(mine);
        setGameStats(getAllDetailedGameProgress(freshStudent.id));
        if (!initializedFilter) {
          setCatFilter(freshStudent.level);
          initializedFilter = true;
        }
        try {
          setPhotoUrl(localStorage.getItem(`rk_student_photo_${freshStudent.id}`));
        } catch {
          setPhotoUrl(null);
        }
      } else {
        setStudent(null);
        setScores([]);
        setGameStats([]);
        setPhotoUrl(null);
      }
      setLoaded(true);
    };

    syncAll();

    const onGamify = () => setGamify(loadGamification());
    window.addEventListener("rk-gamification-changed", onGamify);
    window.addEventListener("rk-auth-changed", syncAll);
    window.addEventListener("rk-arena-stats-changed", syncAll);
    window.addEventListener("rk-profile-photo-changed", syncAll);
    return () => {
      window.removeEventListener("rk-gamification-changed", onGamify);
      window.removeEventListener("rk-auth-changed", syncAll);
      window.removeEventListener("rk-arena-stats-changed", syncAll);
      window.removeEventListener("rk-profile-photo-changed", syncAll);
    };
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !student) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Lütfen yalnızca geçerli bir görsel dosyası seçin.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Profil fotoğrafı en fazla 5 MB olabilir.");
      return;
    }
    setPhotoError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        try {
          localStorage.setItem(`rk_student_photo_${student.id}`, dataUrl);
          setPhotoUrl(dataUrl);
          window.dispatchEvent(new Event("rk-profile-photo-changed"));
        } catch {
          setPhotoError("Tarayıcı depolama alanı dolu olduğu için fotoğraf kaydedilemedi.");
        }
      };
      img.onerror = () => {
        setPhotoError("Görsel dosyası okunamadı.");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    if (!student) return;
    try {
      localStorage.removeItem(`rk_student_photo_${student.id}`);
      setPhotoUrl(null);
      window.dispatchEvent(new Event("rk-profile-photo-changed"));
    } catch {
      // ignore
    }
  };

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
  const progressPct = Math.min(100, Math.round((scores.length / TOTAL_WEEKS) * 100));
  const avgSec =
    scores.length > 0
      ? Math.round(
          scores.reduce((acc, s) => acc + Math.max(0, s.totalTimeMs || 0), 0) / scores.length / 1000
        )
      : 0;
  const maxWeekPoints =
    scores.length > 0 ? Math.max(...scores.map((s) => s.points), 1) : 1;
  const highestWeek =
    scores.length > 0 ? Math.max(...scores.map((s) => s.week)) : 0;
  const targetRoute = LEVEL_ROUTE[student.level] ?? "/haftalik-plan";

  // Compute Haftalık Kodlama Ligi overall rank & per-week rank
  const overallTotals = new Map<string, number>();
  allWeeklyScores.forEach((w) => {
    overallTotals.set(w.studentId, (overallTotals.get(w.studentId) ?? 0) + w.points);
  });
  const sortedOverall = Array.from(overallTotals.entries()).sort((a, b) => b[1] - a[1]);
  const myOverallRankIdx = sortedOverall.findIndex(([sid]) => sid === student.id);
  const myOverallRank = myOverallRankIdx >= 0 ? myOverallRankIdx + 1 : null;
  const totalLeaguePlayers = sortedOverall.length;

  const getWeekRank = (week: number): { rank: number; total: number } | null => {
    const weekEntries = allWeeklyScores
      .filter((w) => w.week === week)
      .sort((a, b) => b.points - a.points || a.totalTimeMs - b.totalTimeMs);
    const r = weekEntries.findIndex((w) => w.studentId === student.id);
    return r >= 0 ? { rank: r + 1, total: weekEntries.length } : null;
  };

  const filteredGames =
    catFilter === "all"
      ? gameStats
      : gameStats.filter((g) => g.item.category === catFilter);
  const totalArenaUnlocked = gameStats.filter((g) => g.arenaUnlocked).length;
  const totalArenaPlays = gameStats.reduce((s, g) => s + g.arenaPlays, 0);
  const totalBasicSolved = gameStats.reduce((s, g) => s + g.basicDone, 0);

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
            <div className="relative group">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Profil fotoğrafı ekle veya değiştir"
                className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-indigo-600/30 border-2 border-indigo-400/50 text-2xl font-extrabold hover:border-amber-400 transition"
              >
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={student.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  (student.name.trim().charAt(0) || "Ö").toLocaleUpperCase("tr-TR")
                )}
                <span className="print:hidden absolute inset-x-0 bottom-0 flex items-center justify-center bg-slate-950/70 py-0.5 text-[10px] font-bold text-white opacity-90 group-hover:opacity-100">
                  <Camera className="h-3 w-3" />
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              {photoUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  title="Fotoğrafı kaldır"
                  className="print:hidden absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-500 transition"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              )}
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
        {photoError && (
          <p className="mt-3 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-200">
            {photoError}
          </p>
        )}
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
      <div className="print:hidden space-y-3">
        <GamificationHUD />
        {gamify && (() => {
          const lockedSkins = SHOP_ITEMS.filter(
            (i) => i.cost > 0 && !gamify.unlockedItems.includes(i.id)
          ).sort((a, b) => a.cost - b.cost);
          const readySkin = lockedSkins.find((i) => gamify.xp >= i.cost);
          const nextSkin = lockedSkins.find((i) => gamify.xp < i.cost);
          if (!readySkin && !nextSkin) return null;
          return (
            <div
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-bold shadow-xs ${
                readySkin
                  ? "border-amber-300 bg-gradient-to-r from-amber-50 via-yellow-50 to-orange-50 text-amber-950"
                  : "border-indigo-200 bg-indigo-50/70 text-indigo-950"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sparkles className={`h-4 w-4 shrink-0 ${readySkin ? "text-amber-500" : "text-indigo-600"}`} />
                {readySkin ? (
                  <span>
                    🎉 <strong>Yeni Robot Skini Açılabilir!</strong> ({readySkin.label} • {readySkin.cost.toLocaleString("tr-TR")} XP) — Yukarıdaki <strong>Robotum</strong> butonundan hemen kuşan!
                  </span>
                ) : nextSkin ? (
                  <span>
                    Sıradaki Robot Skini: <strong>{nextSkin.label}</strong> ({nextSkin.cost.toLocaleString("tr-TR")} XP) — Açmana sadece{" "}
                    <strong>{(nextSkin.cost - gamify.xp).toLocaleString("tr-TR")} XP</strong> kaldı! Seviye Arenası&apos;nda daha hızlı XP kazanabilirsin.
                  </span>
                ) : null}
              </div>
              <Link
                href={targetRoute}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-indigo-600 transition shrink-0"
              >
                XP Kazan <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          );
        })()}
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
              Yıllık müfredat ilerlemen, çözüm hızın ve kişisel performans özetin.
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
              {scores.length} hafta tamamlandı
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
            Kendi eğitim kademene veya Haftalık Kodlama Ligi sayfasına geçerek puanını artırabilirsin.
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

      {/* Detailed Per-Game Progress & Seviye Arenası Stats */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Gamepad2 className="h-5 w-5 text-sky-600" />
              Oyun Kategorileri &amp; Seviye Arenası Raporum
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Her kategoride hangi seviyede kaldığın, kaç oyun oynadığın ve Seviye Arenası kilidin.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 print:hidden">
            {(["all", "Okul Öncesi", "İlkokul", "Ortaokul", "Lise"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setCatFilter(f)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  catFilter === f
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {f === "all" ? `Tümü (${gameStats.length})` : f}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5">
            <div className="text-[11px] font-bold text-sky-800">Temel Parkur Çözülen</div>
            <div className="mt-0.5 text-xl font-black text-sky-950">{totalBasicSolved} Bölüm</div>
          </div>
          <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-3.5">
            <div className="text-[11px] font-bold text-violet-800">Açılan Seviye Arenası</div>
            <div className="mt-0.5 text-xl font-black text-violet-950">
              {totalArenaUnlocked} / {gameStats.length} Kategori
            </div>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3.5">
            <div className="text-[11px] font-bold text-amber-800">Seviye Arenası Oyunları</div>
            <div className="mt-0.5 text-xl font-black text-amber-950">{totalArenaPlays} Oyun</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredGames.map((g) => {
            const pct = Math.round((g.basicDone / g.basicTotal) * 100);
            const nextLevelNum = Math.min(g.basicTotal, g.basicDone + 1);
            return (
              <div
                key={g.item.gameKey}
                className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      {g.item.category}
                    </span>
                    <h3 className="text-sm font-extrabold text-slate-900">{g.item.label}</h3>
                  </div>
                  {g.arenaUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 border border-violet-200 px-2.5 py-0.5 text-[11px] font-extrabold text-violet-800">
                      <Swords className="h-3 w-3" />
                      Arena Açık ({g.arenaPlays} Oyun)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      <Lock className="h-3 w-3" />
                      {g.basicDone === 0 ? "Başlanmadı" : `${nextLevelNum}. Seviyede`}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
                    <span>Temel Parkur: {g.basicDone} / {g.basicTotal}</span>
                    <span>Toplam: {g.totalPlays} kez oynandı</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div
                      className={`h-full rounded-full transition-all ${
                        g.arenaUnlocked
                          ? "bg-gradient-to-r from-emerald-500 to-violet-600"
                          : "bg-sky-500"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {g.arenaUnlocked && g.arenaPlays > 0 && (
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-emerald-800">
                      Kolay: {g.tierPlays.kolay}
                    </span>
                    <span className="rounded-lg bg-sky-50 border border-sky-200 px-2 py-0.5 text-sky-800">
                      Orta: {g.tierPlays.orta}
                    </span>
                    <span className="rounded-lg bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-900">
                      Zor: {g.tierPlays.zor}
                    </span>
                    <span className="rounded-lg bg-violet-50 border border-violet-200 px-2 py-0.5 text-violet-900">
                      Ultra: {g.tierPlays.ultra}
                    </span>
                  </div>
                )}

                <div className="flex justify-end print:hidden">
                  <Link
                    href={g.arenaUnlocked ? `${g.item.href}&arena=1` : g.item.href}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600 hover:text-indigo-800"
                  >
                    {g.arenaUnlocked ? "Arenaya Gir" : g.basicDone > 0 ? `${nextLevelNum}. Bölüme Devam Et` : "Oyuna Başla"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Weeks & League Rankings Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-slate-900">
              <Trophy className="h-5 w-5 text-amber-500" />
              Haftalık Kodlama Ligi Sıralamam &amp; Puanlarım
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Her haftadaki rekor puanın ve lig sıralaman.
            </p>
          </div>
          {myOverallRank !== null && (
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-4 py-1.5 text-xs font-extrabold text-amber-950">
              <Trophy className="h-4 w-4 text-amber-500" />
              Genel Lig Sıran: #{myOverallRank} / {totalLeaguePlayers} • {totalWeeklyPoints.toLocaleString("tr-TR")} Puan
            </div>
          )}
        </div>

        {scores.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            Henüz tamamladığın bir hafta yok. Yukarıdaki{" "}
            <strong>Haftalık Plan</strong> butonuna tıklayarak ilk lig görevini çözebilirsin!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {scores.map((entry) => {
              const wr = getWeekRank(entry.week);
              return (
                <div
                  key={`${entry.week}-${entry.updatedAt}`}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      {entry.week}. Hafta
                    </span>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-extrabold text-indigo-700">
                      {entry.points.toLocaleString("tr-TR")} Puan
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-600">
                    <span>
                      {wr ? (
                        <strong className="text-amber-700">🏆 {wr.rank}. Sıra / {wr.total} kişi</strong>
                      ) : (
                        "Sıralama yok"
                      )}
                    </span>
                    <span>{Math.round(entry.totalTimeMs / 1000)} sn • {entry.completedCount} görev</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
