"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CalendarDays,
  CheckCircle2,
  Code2,
  Cpu,
  Film,
  Flame,
  Gamepad2,
  GitBranch,
  Globe,
  Plane,
  Play,
  ShieldAlert,
  Sparkles,
  Star,
  Terminal,
  Zap,
} from "lucide-react";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import { GradeMismatchBanner } from "@/components/GradeMismatchBanner";
import { GradeVideoPlayer } from "@/components/GradeVideoPlayer";
import { DroneRescueGame } from "@/components/games/DroneRescueGame";
import { InfiniteModeBar, isArenaPermanentlyUnlocked, markArenaUnlocked, recordArenaWin, type InfiniteTier } from "@/components/InfiniteModeBar";
import { canEarnForGrade, playSuccessChime, playWrongSoft, recordGamificationWin } from "@/lib/gamification";
import {
  StudentAccount,
  calculateKahootPoints,
  getActiveStudent,
  saveBestWeeklyAttempt,
} from "@/lib/platformStore";
import {
  LISE_TOTAL_WEEKS,
  LiseTab,
  generateLiseWeek,
  getLiseTier,
} from "@/lib/liseEngine";

const TABS: { id: LiseTab; label: string; color: string; icon: typeof Code2 }[] = [
  { id: "algo", label: "Kod & Mantık", color: "bg-indigo-600", icon: Code2 },
  { id: "ai", label: "Yapay Zekâ Lab", color: "bg-violet-600", icon: Brain },
  { id: "ctf", label: "Siber Güvenlik", color: "bg-rose-600", icon: ShieldAlert },
  { id: "system", label: "Arduino / ESP32", color: "bg-sky-600", icon: Cpu },
  { id: "data", label: "Veri Bilimi", color: "bg-emerald-600", icon: BarChart3 },
  { id: "web", label: "Web (HTML/CSS/JS)", color: "bg-amber-500", icon: Globe },
  { id: "git", label: "Git & Proje", color: "bg-slate-800", icon: GitBranch },
];

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

const AI_CLASSIFIER_SCENARIOS: {
  tag: string;
  title: string;
  desc: string;
  unit: string;
  min: number;
  max: number;
  initial: number;
  threshold: number;
  op: ">=" | "<=";
  activeLabel: string;
  idleLabel: string;
}[] = [
  { tag: "Sıcaklık AI", title: "Akıllı Klima Sınıflandırıcı", desc: "Oda sıcaklığı 28°C veya üstüne çıktığında klima otomatik devreye girsin!", unit: "°C", min: 10, max: 45, initial: 20, threshold: 28, op: ">=", activeLabel: "Karar: SICAK → Klimayı Aç (1)", idleLabel: "Karar: NORMAL → Bekle (0)" },
  { tag: "Otonom Fren", title: "Çarpışma Önleyici Radar", desc: "Öndeki araçla mesafe 20 cm veya altına indiğinde acil fren aktif olsun!", unit: "cm", min: 5, max: 80, initial: 55, threshold: 20, op: "<=", activeLabel: "Karar: TEHLİKE → Acil Fren (1)", idleLabel: "Karar: GÜVENLİ → Devam Et (0)" },
  { tag: "Işık AI", title: "Akıllı Sokak Lambası", desc: "Ortam ışığı 300 lux veya altına düştüğünde sokak lambaları yansın!", unit: "lux", min: 50, max: 900, initial: 650, threshold: 300, op: "<=", activeLabel: "Karar: KARANLIK → Lambayı Yak (1)", idleLabel: "Karar: AYDINLIK → Kapalı Tut (0)" },
  { tag: "Tarım AI", title: "Sera Nem Otomasyonu", desc: "Toprak nemi %35 veya altına indiğinde damlama sulama başlasın!", unit: "%", min: 10, max: 95, initial: 65, threshold: 35, op: "<=", activeLabel: "Karar: KURU → Sulamayı Başlat (1)", idleLabel: "Karar: NEMLİ → Bekle (0)" },
  { tag: "Ses AI", title: "Kütüphane Gürültü Dedektörü", desc: "Gürültü seviyesi 70 dB veya üstüne çıkınca sessizlik uyarısı yansın!", unit: "dB", min: 30, max: 110, initial: 45, threshold: 70, op: ">=", activeLabel: "Karar: GÜRÜLTÜLÜ → Uyarı Ver (1)", idleLabel: "Karar: SESSİZ → Normal (0)" },
  { tag: "Batarya AI", title: "Drone Düşük Pil Koruması", desc: "Pil seviyesi %20 veya altına düştüğünde eve dönüş (RTH) başlasın!", unit: "%", min: 5, max: 100, initial: 65, threshold: 20, op: "<=", activeLabel: "Karar: DÜŞÜK PİL → Üsse Dön (1)", idleLabel: "Karar: PİL İYİ → Göreve Devam (0)" },
  { tag: "Güvenlik AI", title: "Mutfak Gaz Alarmı", desc: "Gaz yoğunluğu 350 ppm veya üstüne çıktığında aspiratör ve alarm çalışsın!", unit: "ppm", min: 50, max: 700, initial: 140, threshold: 350, op: ">=", activeLabel: "Karar: KAÇAK → Alarm Çal (1)", idleLabel: "Karar: TEMİZ HAVA → Normal (0)" },
  { tag: "İşlemci AI", title: "Sunucu CPU Soğutma", desc: "İşlemci sıcaklığı 75°C veya üstüne çıktığında turbo fan devreye girsin!", unit: "°C", min: 30, max: 100, initial: 48, threshold: 75, op: ">=", activeLabel: "Karar: AŞIRI ISINMA → Turbo Fan (1)", idleLabel: "Karar: SERİN → Sessiz Mod (0)" },
  { tag: "Enerji AI", title: "Rüzgar Türbini Freni", desc: "Rüzgar hızı 25 m/s veya üstüne çıkınca türbini korumak için fren aktif olsun!", unit: "m/s", min: 2, max: 40, initial: 12, threshold: 25, op: ">=", activeLabel: "Karar: FIRTINA → Türbini Kilitle (1)", idleLabel: "Karar: İDEAL RÜZGAR → Üretim (0)" },
  { tag: "Trafik AI", title: "Akıllı Hız Radarı", desc: "Araç hızı 90 km/s veya üstüne çıktığında hız uyarısı aktif olsun!", unit: "km/s", min: 30, max: 140, initial: 65, threshold: 90, op: ">=", activeLabel: "Karar: HIZ AŞIMI → Uyarı Yak (1)", idleLabel: "Karar: YASAL HIZ → Normal (0)" },
  { tag: "Sağlık AI", title: "Akıllı Saat Nabız Uyarısı", desc: "Dinlenme nabzı 115 bpm veya üstüne çıktığında mola uyarısı verilsin!", unit: "bpm", min: 55, max: 160, initial: 76, threshold: 115, op: ">=", activeLabel: "Karar: YÜKSEK NABIZ → Mola Ver (1)", idleLabel: "Karar: NORMAL NABIZ → Devam (0)" },
  { tag: "Hava AI", title: "Buzlanma Erken Uyarısı", desc: "Asfalt sıcaklığı 2°C veya altına indiğinde buzlanma uyarısı yansın!", unit: "°C", min: -10, max: 25, initial: 12, threshold: 2, op: "<=", activeLabel: "Karar: BUZLANMA → Uyarı Yak (1)", idleLabel: "Karar: YOL AÇIK → Normal (0)" },
];

export function LiseArenaHub() {
  const [week, setWeek] = useState(1);
  const [tab, setTab] = useState<LiseTab>("algo");
  const [solved, setSolved] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [weekPoints, setWeekPoints] = useState(0);
  const [weekSolvedCount, setWeekSolvedCount] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [activeStudent, setActiveStudent] = useState<StudentAccount | null>(null);
  const taskStartRef = useRef<number>(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [lastEarn, setLastEarn] = useState<string | null>(null);
  const [scoreRefresh, setScoreRefresh] = useState(0);
  const [hubView, setHubView] = useState<"cards" | "videos" | "arena" | "drone">("cards");
  const [droneSolved, setDroneSolved] = useState<number[]>([]);
  const [arenaSolved, setArenaSolved] = useState<number[]>([]);
  const [arenaMode, setArenaMode] = useState<"basic" | "infinite">("basic");
  const [arenaTier, setArenaTier] = useState<InfiniteTier>("kolay");
  const [arenaInfSolved, setArenaInfSolved] = useState(0);
  const [arenaSeed, setArenaSeed] = useState(0);

  const persistHighSchoolProgress = (nextDrone: number[], nextArena: number[]) => {
    try {
      localStorage.setItem(
        "rk_highschool_progress_v1",
        JSON.stringify({ drone: nextDrone, arena: nextArena })
      );
    } catch {
      // ignore
    }
  };

  const pickLiseArenaWeek = (t: InfiniteTier, avoidWeek?: number) => {
    const [min, max] =
      t === "kolay" ? [1, 8] : t === "orta" ? [9, 17] : t === "zor" ? [18, 26] : [27, LISE_TOTAL_WEEKS];
    let picked = min + Math.floor(Math.random() * (max - min + 1));
    if (avoidWeek !== undefined && max > min && picked === avoidWeek) {
      picked = min + ((picked - min + 1) % (max - min + 1));
    }
    return picked;
  };

  useEffect(() => {
    const syncAuth = () => setActiveStudent(getActiveStudent());
    const st = getActiveStudent();
    setActiveStudent(st);
    taskStartRef.current = Date.now();
    try {
      const raw = localStorage.getItem("rk_highschool_progress_v1");
      if (raw) {
        const p = JSON.parse(raw) as { drone?: number[]; arena?: number[] };
        if (Array.isArray(p.drone)) setDroneSolved(p.drone);
        if (Array.isArray(p.arena)) setArenaSolved(p.arena);
      }
      const params = new URLSearchParams(window.location.search);
      const g = params.get("game");
      if (g === "drone") setHubView("drone");
      else if (g === "arena") setHubView("arena");
      if (st && (params.get("arena") === "1" || isArenaPermanentlyUnlocked("highschool_arena"))) {
        if (g !== "drone") {
          setArenaMode("infinite");
          setWeek(pickLiseArenaWeek("kolay"));
        }
      }
    } catch {
      // ignore
    }
    window.addEventListener("rk-auth-changed", syncAuth);
    return () => window.removeEventListener("rk-auth-changed", syncAuth);
  }, []);

  // AI Lab states
  const [temp, setTemp] = useState(AI_CLASSIFIER_SCENARIOS[0].initial);
  const [w1, setW1] = useState(0.6);
  const [w2, setW2] = useState(0.6);
  const [bias, setBias] = useState(-0.4);
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(1);

  useEffect(() => {
    taskStartRef.current = Date.now();
    const sc = AI_CLASSIFIER_SCENARIOS[(week - 1 + arenaSeed) % AI_CLASSIFIER_SCENARIOS.length];
    setTemp(sc.initial);
    setW1(0.6);
    setW2(0.6);
    setBias(-0.4);
  }, [week, tab, arenaSeed]);

  const liseRank =
    xp >= 4000
      ? "Baş Sistem Mimarı"
      : xp >= 2200
        ? "Yapay Zekâ Mühendisi"
        : xp >= 1200
          ? "Yazılım Geliştirici"
          : xp >= 500
            ? "Genç Mühendis"
            : "Stajyer Mühendis";

  const weekData = useMemo(() => generateLiseWeek(week, arenaMode === "infinite" ? arenaSeed : 0), [week, arenaMode, arenaSeed]);
  const tierMeta = getLiseTier(week);

  const markSolved = (id: string, pts = 100) => {
    const scopedId = arenaMode === "infinite" ? `${id}@${arenaSeed}` : id;
    if (solved.includes(scopedId)) return;
    const elapsedMs = Math.max(500, Date.now() - taskStartRef.current);
    const nextStreak = streak + 1;
    const earned = calculateKahootPoints(elapsedMs, 0, nextStreak);
    const gain = Math.max(pts, earned.points);
    const nextXp = xp + gain;
    const nextWeekPts = weekPoints + gain;
    const nextWeekSolved = weekSolvedCount + 1;
    const nextTime = totalTimeMs + elapsedMs;
    const nextSolved = [...solved, scopedId];

    setStreak(nextStreak);
    setSolved(nextSolved);
    setXp(nextXp);
    setWeekPoints(nextWeekPts);
    setWeekSolvedCount(nextWeekSolved);
    setTotalTimeMs(nextTime);
    setLastEarn(`+${gain} Puan (${earned.seconds} sn${earned.streakBonus > 0 ? `, Seri +${earned.streakBonus}` : ""})`);
    playSuccessChime();

    const gradeAllowed = canEarnForGrade("Lise").allowed;
    if (arenaMode === "infinite") {
      setArenaInfSolved((c) => c + 1);
      recordArenaWin("highschool_arena", arenaTier);
    } else {
      if (week <= 15 && !arenaSolved.includes(week)) {
        const nextArena = [...arenaSolved, week];
        setArenaSolved(nextArena);
        persistHighSchoolProgress(droneSolved, nextArena);
        if (nextArena.filter((id) => id <= 15).length >= 15) {
          markArenaUnlocked("highschool_arena");
        }
      }
      recordGamificationWin({
        points: earned.points,
        streak: nextStreak,
        difficulty: "basic",
        category: "Lise",
      });
    }

    if (activeStudent && gradeAllowed) {
      saveBestWeeklyAttempt({
        student: activeStudent,
        week,
        attemptPoints: nextWeekPts,
        completedCount: nextWeekSolved,
        totalTimeMs: nextTime,
      });
      setScoreRefresh((r) => r + 1);
    }
  };

  const selectWeek = (w: number) => {
    setWeek(w);
    setPick(null);
    setWeekPoints(0);
    setWeekSolvedCount(0);
    setTotalTimeMs(0);
    setStreak(0);
  };

  const nextTabOrWeek = () => {
    setPick(null);
    if (arenaMode === "infinite") {
      setArenaSeed((s) => s + 1);
      selectWeek(pickLiseArenaWeek(arenaTier, week));
    } else if (week < 15) {
      selectWeek(week + 1);
    } else {
      markArenaUnlocked("highschool_arena");
      setArenaMode("infinite");
      setArenaSeed((s) => s + 1);
      selectWeek(pickLiseArenaWeek(arenaTier, week));
    }
  };

  const activeQ =
    tab === "algo"
      ? weekData.algo
      : tab === "ctf"
        ? weekData.ctf
        : tab === "system"
          ? weekData.system
          : tab === "web"
            ? weekData.web
            : tab === "git"
              ? weekData.git
              : null;

  const z = Number((w1 * x1 + w2 * x2 + bias).toFixed(2));
  const yHat = sigmoid(z);
  const prediction = yHat >= 0.5 ? 1 : 0;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8 space-y-5">
      <GradeMismatchBanner pageGrade="Lise" />
      {/* Open Borderless 2-Column Hero matching Homepage & Weekly Plan */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2942] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
              <Code2 className="h-3.5 w-3.5 text-cyan-400" />
              14–18 Yaş • Lise Mühendislik Parkuru
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${tierMeta.badge}`}>
              {tierMeta.label}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            Lise <span className="text-indigo-600">Mühendislik &amp; Proje Merkezi</span>
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-600">
            7 mühendislik kategorisi + Otonom Drone — her kategoride 15 aşamalı Temel Parkur ve 4 zorluklu Seviye Arenası ile TEKNOFEST seviyesine çık.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-indigo-600" /> 8 Mühendislik Modülü
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 15 Temel + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" /> Python, AI &amp; Siber CTF
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_30px_rgba(15,41,66,0.12)]">
            <img
              src="/images/level-highschool.jpg"
              alt="Lise Mühendislik ve Yapay Zekâ"
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Unified K-12 Standard 3-Tab Navigation Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,41,66,0.05)] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHubView("cards")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "cards" || hubView === "drone"
                ? "bg-[#0f2942] text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Modüller &amp; Projeler (8)
          </button>
          <button
            type="button"
            onClick={() => setHubView("videos")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "videos"
                ? "bg-violet-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Film className="h-4 w-4" />
            Video Dersler
          </button>
          <button
            type="button"
            onClick={() => setHubView("arena")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "arena"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Mühendislik Parkuru
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-indigo-50 border border-indigo-200 px-3.5 py-2 text-sm font-extrabold text-indigo-900">
          <Star className="h-4 w-4 fill-indigo-500 text-indigo-600" />
          {xp} XP • {solved.length} Çözülen
        </div>
      </div>

      {/* View 1: Standard K-12 Card Grid */}
      {hubView === "cards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setHubView("drone")}
            className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                  <Plane className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                  {Math.min(15, droneSolved.filter((id) => id <= 15).length)} / 15
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-700">
                Otonom Drone (Python)
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Gerçek Python komutlarıyla dağları aş, pilini yönet ve SOS noktasına yardım paketi bırak!
              </p>
            </div>
            <div className="mt-4 space-y-2.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all"
                  style={{ width: `${Math.round((Math.min(15, droneSolved.filter((id) => id <= 15).length) / 15) * 100)}%` }}
                />
              </div>
              <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-indigo-600 transition">
                <Play className="h-3.5 w-3.5 fill-white" />
                Oyunu Başlat
              </div>
            </div>
          </button>

          {TABS.map((t) => {
            const TIcon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setPick(null);
                  setHubView("arena");
                }}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                      <TIcon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                      15 Temel + Arena
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-indigo-700">
                    {t.label}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Sıfırdan TEKNOFEST seviyesine uygulamalı mühendislik görevleri.
                  </p>
                </div>
                <div className="mt-4">
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-indigo-600 transition">
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Modülü Başlat
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* View 2: Video Lessons */}
      {hubView === "videos" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <GradeVideoPlayer grade="lise" />
        </div>
      )}

      {/* View 3: Otonom Drone (with Back Button) */}
      {hubView === "drone" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <button
              type="button"
              onClick={() => setHubView("cards")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Tüm Modüllere Dön
            </button>
            <span className="text-sm font-extrabold text-slate-900">
              Otonom Drone Kurtarma ({Math.min(15, droneSolved.filter((id) => id <= 15).length)} / 15)
            </span>
          </div>
          <DroneRescueGame
            solvedIds={droneSolved}
            onSolve={(id) =>
              setDroneSolved((prev) => {
                if (prev.includes(id)) return prev;
                const next = [...prev, id];
                persistHighSchoolProgress(next, arenaSolved);
                recordGamificationWin({ points: 0, streak: 1, difficulty: "basic", category: "Lise" });
                return next;
              })
            }
          />
        </div>
      )}

      {/* View 4: Temel Parkur + Seviye Arenası Workspace */}
      {hubView === "arena" && (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
        <button
          type="button"
          onClick={() => setHubView("cards")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Tüm Modüllere Dön
        </button>
        <span className="text-xs font-extrabold text-indigo-700">
          {arenaMode === "infinite"
            ? `Seviye Arenası • ${arenaTier === "kolay" ? "Kolay" : arenaTier === "orta" ? "Orta" : arenaTier === "zor" ? "Zor" : "Ultra Zor"}`
            : `Temel Parkur • ${week}. Aşama`}
        </span>
      </div>

      {/* Compact Engineering Rank & Speed Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0f2942] px-4 py-2.5 text-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 font-mono text-xs font-bold text-indigo-200">
            <Award className="h-3.5 w-3.5 text-cyan-400" />
            {liseRank}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1 font-mono text-xs font-bold text-amber-300">
            <Flame className="h-3.5 w-3.5" /> Seri: x{streak}
          </span>
          {lastEarn && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
              <Zap className="h-3.5 w-3.5" /> {lastEarn}
            </span>
          )}
        </div>
        {!activeStudent ? (
          <Link
            href="/ogretmen-paneli?mode=student"
            className="rounded-full bg-cyan-500 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition"
          >
            Sıralamaya Girmek İçin Giriş Yap
          </Link>
        ) : (
          <span className="font-mono text-xs font-bold text-emerald-400">
            {activeStudent.name} • Puanlar Kaydediliyor
          </span>
        )}
      </div>

      {/* Temel Parkur (15 Aşama) + Seviye Arenası */}
      <InfiniteModeBar
        gameKey="highschool_arena"
        returnPath="/lise?game=arena&arena=1"
        mode={arenaMode}
        onModeChange={(m) => {
          setArenaMode(m);
          if (m === "infinite") {
            selectWeek(pickLiseArenaWeek(arenaTier, week));
          } else {
            const firstUnsolved = Array.from({ length: 15 }, (_, i) => i + 1).find((w) => !arenaSolved.includes(w)) ?? 15;
            selectWeek(firstUnsolved);
          }
        }}
        tier={arenaTier}
        onTierChange={(t) => {
          setArenaTier(t);
          setArenaSeed((s) => s + 1);
          selectWeek(pickLiseArenaWeek(t, week));
        }}
        basicDoneCount={arenaSolved.filter((id) => id <= 15).length}
        basicTotal={15}
        infiniteSolvedCount={arenaInfSolved}
      />

      {arenaMode === "basic" ? (
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: 15 }, (_, i) => i + 1).map((w) => {
            const maxUnlockedWeek = Math.min(15, arenaSolved.filter((id) => id <= 15).length + 1);
            const locked = w > maxUnlockedWeek;
            const done = arenaSolved.includes(w);
            const active = w === week;
            return (
              <button
                key={w}
                disabled={locked}
                onClick={() => !locked && selectWeek(w)}
                className={`shrink-0 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                  locked
                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60"
                    : active
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : done
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {locked ? "🔒" : done ? "✓" : ""} {w}. Aşama
              </button>
            );
          })}
        </div>
      </div>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-2.5 text-xs font-extrabold text-violet-900">
          <span>⚔️ Seviye Arenası • {arenaTier.toUpperCase()} Mühendislik Görevi (Set #{week})</span>
          <button
            type="button"
            onClick={() => {
              setArenaSeed((s) => s + 1);
              selectWeek(pickLiseArenaWeek(arenaTier, week));
            }}
            className="rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-violet-700"
          >
            Yeni Oyun
          </button>
        </div>
      )}

      {/* 7 Category Tabs */}
      <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setPick(null); }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
              }`}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-white ${t.color}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Content Card */}
      {tab === "ai" ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          {tierMeta.tier < 3 ? (() => {
            const sc = AI_CLASSIFIER_SCENARIOS[(week - 1 + arenaSeed) % AI_CLASSIFIER_SCENARIOS.length];
            const triggered = sc.op === ">=" ? temp >= sc.threshold : temp <= sc.threshold;
            return (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                  <Sparkles className="h-3.5 w-3.5" /> {sc.tag}
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-600">
                  Eşik: {sc.op} {sc.threshold} {sc.unit}
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                {sc.title}
              </h2>
              <p className="text-sm text-slate-600">
                {sc.desc}
              </p>
              <div className="rounded-2xl bg-slate-950 p-6 text-center space-y-3">
                <p className="font-mono text-4xl font-extrabold text-cyan-300">
                  {temp} {sc.unit}
                </p>
                <input
                  type="range"
                  min={sc.min}
                  max={sc.max}
                  value={temp}
                  onChange={(e) => setTemp(Number(e.target.value))}
                  className="w-full max-w-md accent-violet-500"
                />
                <div>
                  <span
                    className={`inline-block rounded-xl px-5 py-2 text-sm font-extrabold ${
                      triggered
                        ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                        : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                    }`}
                  >
                    {triggered ? sc.activeLabel : sc.idleLabel}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-500">
                  {triggered
                    ? "✅ Harika! Karar mekanizmasını doğru eşikle tetikledin."
                    : `Kaydırıcıyı ${sc.op === ">=" ? `${sc.threshold} ${sc.unit} veya üstüne` : `${sc.threshold} ${sc.unit} veya altına`} getir!`}
                </span>
                <button
                  disabled={!triggered}
                  onClick={() => {
                    markSolved(`ai-${week}-${arenaSeed}`, 100);
                    nextTabOrWeek();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-40 transition"
                >
                  {arenaMode === "infinite" ? "Yeni Oyun" : "Sonraki Aşama"} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
            );
          })() : (() => {
            const gates: ("AND" | "OR" | "NAND" | "NOR")[] = ["AND", "OR", "NAND", "NOR"];
            const targetGate = gates[(week + arenaSeed) % gates.length];
            const gateTr =
              targetGate === "AND" ? "VE" : targetGate === "OR" ? "VEYA" : targetGate === "NAND" ? "VE-DEĞİL" : "VEYA-DEĞİL";
            const expectedTable =
              targetGate === "AND"
                ? ([[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] as const)
                : targetGate === "OR"
                ? ([[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]] as const)
                : targetGate === "NAND"
                ? ([[0, 0, 1], [0, 1, 1], [1, 0, 1], [1, 1, 0]] as const)
                : ([[0, 0, 1], [0, 1, 0], [1, 0, 0], [1, 1, 0]] as const);
            const matchedRows = expectedTable.filter(
              ([ix1, ix2, exp]) => (sigmoid(w1 * ix1 + w2 * ix2 + bias) >= 0.5 ? 1 : 0) === exp
            ).length;
            const gateLearned = matchedRows === 4;

            return (
              <div className="space-y-5">
                <div className="rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-bold text-violet-900">
                  🎯 <strong>Görev:</strong> Ağırlıkları (<code>w₁, w₂</code>) ve <code>bias</code> değerini ayarlayarak aşağıdaki 4 satırda <strong>{targetGate} ({gateTr})</strong> kapısını nörona öğret! ({matchedRows}/4 doğru)
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-4">
                    <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-violet-600" /> Canlı Yapay Nöron (Perceptron)
                    </h2>
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs">
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>w₁</span><span className="text-indigo-600">{w1.toFixed(1)}</span></span>
                        <input type="range" min={-3} max={3} step={0.2} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full accent-indigo-600" />
                      </label>
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>w₂</span><span className="text-indigo-600">{w2.toFixed(1)}</span></span>
                        <input type="range" min={-3} max={3} step={0.2} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full accent-indigo-600" />
                      </label>
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>bias</span><span className="text-amber-600">{bias.toFixed(1)}</span></span>
                        <input type="range" min={-4} max={4} step={0.2} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full accent-amber-500" />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setX1((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border-2 py-2 font-mono text-xs font-bold ${x1 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600"}`}>x₁ = {x1}</button>
                      <button onClick={() => setX2((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border-2 py-2 font-mono text-xs font-bold ${x2 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600"}`}>x₂ = {x2}</button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-slate-950 p-4 text-center space-y-1 font-mono text-white">
                      <p className="text-xs text-slate-400">z = ({w1.toFixed(1)}·{x1}) + ({w2.toFixed(1)}·{x2}) + ({bias.toFixed(1)}) = {z}</p>
                      <p className="text-lg font-extrabold text-cyan-300">σ(z) = {(yHat * 100).toFixed(1)}% → Çıkış: {prediction}</p>
                    </div>
                    <table className="w-full overflow-hidden rounded-xl border border-slate-200 text-center font-mono text-xs">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr><th className="py-1.5">x₁</th><th className="py-1.5">x₂</th><th className="py-1.5">Hedef ({targetGate})</th><th className="py-1.5">Nöron</th><th className="py-1.5">Durum</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {expectedTable.map(([a1, a2, exp]) => {
                          const pred = sigmoid(w1 * a1 + w2 * a2 + bias) >= 0.5 ? 1 : 0;
                          const ok = pred === exp;
                          return (
                            <tr key={`${a1}-${a2}`} className={ok ? "bg-emerald-50/70 text-emerald-900" : "bg-rose-50/60 text-rose-800"}>
                              <td className="py-1.5">{a1}</td>
                              <td className="py-1.5">{a2}</td>
                              <td className="py-1.5 font-bold">{exp}</td>
                              <td className="py-1.5 font-bold">{pred}</td>
                              <td className="py-1.5">{ok ? "✓" : "✗"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {gateLearned ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-extrabold text-emerald-900">
                    <span>✓ Tebrikler! Nöron {targetGate} kapısını 4/4 öğrendi!</span>
                    <button
                      onClick={() => { markSolved(`ai-${week}-${arenaSeed}`, 300); nextTabOrWeek(); }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      {arenaMode === "infinite" ? "Yeni Oyun" : "Sonraki Aşama"} <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : arenaMode === "infinite" ? (
                  <div className="flex justify-end">
                    <button
                      onClick={nextTabOrWeek}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Farklı Kapı Getir <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            );
          })()}
        </div>
      ) : tab === "data" ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">{weekData.data.title}</h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Veri Bilimi</span>
          </div>

          {/* Live SVG Bar Chart */}
          <div className="rounded-2xl bg-slate-950 p-5">
            <svg viewBox="0 0 360 160" className="w-full h-44 sm:h-52">
              {weekData.data.values.map((v, i) => {
                const max = Math.max(1, ...weekData.data.values);
                const h = Math.max(18, (Math.max(0, v) / max) * 105);
                return (
                  <g key={`${weekData.data.labels[i]}-${i}`}>
                    <rect x={28 + i * 64} y={130 - h} width="38" height={h} rx="8" fill={v === max ? "#10B981" : "#6366F1"} />
                    <text x={47 + i * 64} y={124 - h} textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="800" fontFamily="monospace">{v}</text>
                    <text x={47 + i * 64} y={148} textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">{weekData.data.labels[i]}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <p className="text-sm sm:text-base font-bold text-slate-800">{weekData.data.prompt}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {weekData.data.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (pick === weekData.data.answer) return;
                  setPick(opt);
                  if (opt === weekData.data.answer) {
                    markSolved(weekData.data.id, tierMeta.tier * 100);
                  } else {
                    setStreak(0);
                    playWrongSoft();
                  }
                }}
                className={`rounded-2xl border-2 py-3 text-sm font-extrabold transition ${
                  pick === opt
                    ? opt === weekData.data.answer
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-rose-600 bg-rose-600 text-white"
                    : "border-slate-200 bg-white text-slate-900 hover:border-emerald-400"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {pick === weekData.data.answer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              <span>✓ {weekData.data.explain}</span>
              <button onClick={nextTabOrWeek} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white">
                {arenaMode === "infinite" ? "Yeni Oyun" : "Sonraki Aşama"} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : activeQ ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">{activeQ.tag}</span>
              <h2 className="text-lg font-extrabold text-slate-900">
                {activeQ.title.replace(/^\d+\.\s*Hafta\s*[•·-]\s*/i, "")}
              </h2>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-600">
              {arenaMode === "infinite"
                ? `Seviye Arenası • ${arenaTier === "kolay" ? "Kolay" : arenaTier === "orta" ? "Orta" : arenaTier === "zor" ? "Zor" : "Ultra Zor"}`
                : `Temel Parkur • ${week}. Aşama`}
            </span>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm text-indigo-900 flex items-start gap-2">
            <Terminal className="h-4 w-4 mt-0.5 shrink-0 text-indigo-600" />
            <span><strong>Kısa Bilgi:</strong> {activeQ.lesson}</span>
          </div>

          {activeQ.code && (
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs sm:text-sm text-emerald-300 leading-relaxed shadow-inner">
              {activeQ.code.join("\n")}
            </pre>
          )}

          <p className="text-sm sm:text-base font-bold text-slate-900">{activeQ.prompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeQ.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  if (pick === activeQ.answer) return;
                  setPick(opt);
                  if (opt === activeQ.answer) {
                    markSolved(activeQ.id, tierMeta.tier * 100);
                  } else {
                    setStreak(0);
                    playWrongSoft();
                  }
                }}
                className={`rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold transition ${
                  pick === opt
                    ? opt === activeQ.answer
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-rose-600 bg-rose-600 text-white"
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {pick === activeQ.answer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm font-bold text-emerald-900">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {activeQ.explain}
              </span>
              <button onClick={nextTabOrWeek} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white">
                {arenaMode === "infinite" ? "Yeni Oyun" : "Sonraki Aşama"} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {pick && pick !== activeQ.answer && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
              ✗ Olmadı, üstteki kısa bilgiyi okuyup tekrar dene!
            </p>
          )}
        </div>
      ) : null}

      {/* Weekly Engineering Leaderboard */}
      <WeeklyLeaderboard week={week} refreshKey={scoreRefresh} showCta />
      </>
      )}
    </div>
  );
}
