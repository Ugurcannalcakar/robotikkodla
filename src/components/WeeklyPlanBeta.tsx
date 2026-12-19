"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Lock,
  Puzzle,
  RotateCcw,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { IosAudioHint } from "@/components/IosAudioHint";
import { RhythmCodingGame } from "@/components/games/RhythmCodingGame";
import { LineFollowerGame } from "@/components/games/LineFollowerGame";
import { SmartHomeGame } from "@/components/games/SmartHomeGame";
import { CircuitRepairGame } from "@/components/games/CircuitRepairGame";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import { WeeklyLessonCards } from "@/components/WeeklyLessonCards";
import { CATEGORY_LESSONS } from "@/lib/categoryLessons";
import {
  type GradeLevel,
  playLevelUpFanfare,
  playSuccessChime,
  playWrongSoft,
  recordGamificationWin,
  recordMistake,
} from "@/lib/gamification";
import { speakTr, unlockMobileAudio } from "@/lib/preschoolAudio";
import {
  StudentAccount,
  WeekAccessConfig,
  calculateKahootPoints,
  getActiveStudent,
  loadPlatformData,
  saveBestWeeklyAttempt,
} from "@/lib/platformStore";
import {
  TASKS_PER_WEEK,
  TOTAL_WEEKS,
  TrackId,
  generateWeeklyPlan,
  getDifficultyMeta,
} from "@/lib/proceduralEngine";
import { getWeeklyLesson } from "@/lib/weeklyLessons";

const BETA_STORAGE_KEY = "rk_weekly_beta_v2";
const GUEST_PREVIEW_TASKS = 3;

type ProgramMode = "meb" | "summer";
type BetaProgress = Record<string, number[]>;

const ACCENT_BADGE: Record<string, string> = {
  amber: "bg-amber-100 text-amber-800 border-amber-200",
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  indigo: "bg-indigo-100 text-indigo-800 border-indigo-200",
  sky: "bg-sky-100 text-sky-800 border-sky-200",
  rose: "bg-rose-100 text-rose-800 border-rose-200",
  violet: "bg-violet-100 text-violet-800 border-violet-200",
};

interface WeeklyPlanBetaProps {
  initialTrack?: TrackId;
}

export function WeeklyPlanBeta({ initialTrack = "ilkokul" }: WeeklyPlanBetaProps) {
  const [track, setTrack] = useState<TrackId>(initialTrack);
  const [program, setProgram] = useState<ProgramMode>("meb");
  const [summerEnabled, setSummerEnabled] = useState(false);
  const [summerWeeks, setSummerWeeks] = useState(4);
  const [week, setWeek] = useState<number>(1);
  const [taskIdx, setTaskIdx] = useState<number>(0);
  const [seedOffset, setSeedOffset] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [showBonusGame, setShowBonusGame] = useState(false);
  const [showWeekSummary, setShowWeekSummary] = useState(false);
  const [startedWeek, setStartedWeek] = useState(false);

  // Per-task interaction states
  const [pickedValue, setPickedValue] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [binaryState, setBinaryState] = useState<boolean[]>([]);
  const [coordPick, setCoordPick] = useState<{ x: number; y: number } | null>(null);

  // Memory matching game state
  const [flippedIds, setFlippedIds] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [memoryLocked, setMemoryLocked] = useState(false);

  const [progress, setProgress] = useState<BetaProgress>({});

  // Per-attempt randomization seed (anti-cheat: unique order & option positions per attempt)
  const [attemptSeed, setAttemptSeed] = useState<number>(0);
  const [weekAccess, setWeekAccess] = useState<WeekAccessConfig>({
    lockEnabled: true,
    maxUnlockedWeek: 1,
  });

  // Kahoot-style live scoring state
  const [activeStudent, setActiveStudentState] = useState<StudentAccount | null>(null);
  const taskStartRef = useRef<number>(0);
  const memoryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [wrongAttempts, setWrongAttempts] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [attemptPoints, setAttemptPoints] = useState<number>(0);
  const [attemptTimeMs, setAttemptTimeMs] = useState<number>(0);
  const [attemptDoneCount, setAttemptDoneCount] = useState<number>(0);
  const [recordBadge, setRecordBadge] = useState<string | null>(null);
  const [lastPoints, setLastPoints] = useState<{
    points: number;
    seconds: number;
    streakBonus: number;
  } | null>(null);
  const [scoreRefresh, setScoreRefresh] = useState<number>(0);

  useEffect(() => {
    const syncAuth = () => setActiveStudentState(getActiveStudent());
    const syncStorage = () => {
      const store = loadPlatformData();
      setWeekAccess(store.weekAccess);
      setSummerEnabled(store.summerSchool.enabled);
      setSummerWeeks(store.summerSchool.defaultWeeks);
      setActiveStudentState(getActiveStudent());
    };
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("track");
      if (t === "okul-oncesi" || t === "ilkokul" || t === "ortaokul") setTrack(t);

      const store = loadPlatformData();
      setSummerEnabled(store.summerSchool.enabled);
      setSummerWeeks(store.summerSchool.defaultWeeks);
      setWeekAccess(store.weekAccess);
      const initialWeek = store.weekAccess.lockEnabled
        ? Math.min(TOTAL_WEEKS, Math.max(1, store.weekAccess.maxUnlockedWeek))
        : 1;
      setWeek(initialWeek);
      setActiveStudentState(getActiveStudent());
      setAttemptSeed(Math.floor(Math.random() * 100000) + 1);

      const raw = localStorage.getItem(BETA_STORAGE_KEY);
      if (raw) setProgress(JSON.parse(raw) as BetaProgress);
    } catch {
      // ignore
    }
    window.addEventListener("rk-auth-changed", syncAuth);
    window.addEventListener("storage", syncStorage);
    return () => {
      if (memoryTimerRef.current) clearTimeout(memoryTimerRef.current);
      window.removeEventListener("rk-auth-changed", syncAuth);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  const totalWeeks = program === "summer" ? summerWeeks : TOTAL_WEEKS;
  const progressKey = `${track}:${program}:${totalWeeks}:${week}`;
  const activeLeagueWeek = weekAccess.lockEnabled
    ? Math.min(totalWeeks, Math.max(1, weekAccess.maxUnlockedWeek))
    : week;
  const isWeekLocked = weekAccess.lockEnabled && week > weekAccess.maxUnlockedWeek;
  const isPracticeWeek = weekAccess.lockEnabled && week < weekAccess.maxUnlockedWeek;
  const isGuest = !activeStudent;
  const isGuestWeekBlocked = isGuest && week !== activeLeagueWeek;
  const isGuestTaskLocked = isGuest && taskIdx >= GUEST_PREVIEW_TASKS;

  // Deterministic question generation + per-attempt question order shuffle (anti-cheat)
  const tasks = useMemo(() => {
    const generated = generateWeeklyPlan(track, week, seedOffset + attemptSeed, totalWeeks);
    if (attemptSeed === 0) return generated;
    const copy = [...generated];
    let s = (attemptSeed + week * 997) >>> 0;
    for (let i = copy.length - 1; i > 0; i--) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const j = s % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [track, week, seedOffset, attemptSeed, totalWeeks]);
  const task = tasks[taskIdx] || tasks[0];
  const diff = getDifficultyMeta(week, totalWeeks);
  const lesson = useMemo(
    () => getWeeklyLesson(track, week, totalWeeks),
    [track, week, totalWeeks]
  );

  const weekDone = progress[progressKey] || [];
  const allWeekDone = weekDone.length >= tasks.length;

  const binaryBitCount = task.kind === "binary" ? task.bits.length : 0;

  useEffect(() => {
    if (memoryTimerRef.current) {
      clearTimeout(memoryTimerRef.current);
      memoryTimerRef.current = null;
    }
    setPickedValue(null);
    setStatus("idle");
    setShowHint(false);
    setShowLessonModal(false);
    setCoordPick(null);
    setFlippedIds([]);
    setMatchedPairs([]);
    setMemoryLocked(false);
    setWrongAttempts(0);
    setLastPoints(null);
    taskStartRef.current = Date.now();
    if (binaryBitCount > 0) {
      setBinaryState(Array.from({ length: binaryBitCount }, () => false));
    } else {
      setBinaryState([]);
    }
  }, [task.id, task.kind, binaryBitCount, seedOffset, attemptSeed, taskIdx]);

  function awardScoreAndMarkDone(idx: number) {
    const alreadyDone = (progress[progressKey] || []).includes(idx);
    const elapsedMs = Math.max(500, Date.now() - taskStartRef.current);
    const nextStreak = wrongAttempts === 0 ? streak + 1 : 0;
    setStreak(nextStreak);

    if (!alreadyDone) {
      const earned = calculateKahootPoints(elapsedMs, wrongAttempts, nextStreak);
      const nextAttemptPoints = attemptPoints + earned.points;
      const nextAttemptTime = attemptTimeMs + elapsedMs;
      const nextAttemptDone = attemptDoneCount + 1;
      setAttemptPoints(nextAttemptPoints);
      setAttemptTimeMs(nextAttemptTime);
      setAttemptDoneCount(nextAttemptDone);
      setLastPoints({
        points: earned.points,
        seconds: earned.seconds,
        streakBonus: earned.streakBonus,
      });

      const trackGrade: GradeLevel =
        track === "okul-oncesi"
          ? "Okul Öncesi"
          : track === "ilkokul"
          ? "İlkokul"
          : "Ortaokul";
      // Allow Lise students to earn XP on the highest available weekly track (ortaokul)
      const enforceCategory =
        activeStudent?.level === "Lise" && track === "ortaokul"
          ? undefined
          : trackGrade;
      const g = recordGamificationWin({
        points: earned.points,
        streak: nextStreak,
        category: enforceCategory,
      });
      if (g.leveledUp || g.newBadges.length > 0) {
        playLevelUpFanfare();
      } else {
        playSuccessChime();
      }
      if (activeStudent && !isPracticeWeek && !isWeekLocked && week === activeLeagueWeek) {
        const res = saveBestWeeklyAttempt({
          student: activeStudent,
          week,
          attemptPoints: nextAttemptPoints,
          completedCount: nextAttemptDone,
          totalTimeMs: nextAttemptTime,
        });
        if (res.isNewRecord) {
          setRecordBadge(`🏆 Yeni Rekor! ${res.bestPoints.toLocaleString("tr-TR")} Puan`);
        }
        setScoreRefresh((r) => r + 1);
      }
    }
    markTaskDone(idx);
  }

  function startWeekTasks() {
    setStartedWeek(true);
    setTaskIdx(0);
    setWrongAttempts(0);
    setLastPoints(null);
    taskStartRef.current = Date.now();
  }

  function resetAttemptState() {
    setAttemptPoints(0);
    setAttemptTimeMs(0);
    setAttemptDoneCount(0);
    setStreak(0);
    setRecordBadge(null);
    setTaskIdx(0);
    setStartedWeek(false);
    setShowWeekSummary(false);
    setAttemptSeed(Math.floor(Math.random() * 100000) + 1);
  }

  function selectWeek(targetWeek: number) {
    setWeek(Math.min(totalWeeks, Math.max(1, targetWeek)));
    resetAttemptState();
  }

  function replayWeek() {
    setProgress((prev) => {
      const next: BetaProgress = { ...prev, [progressKey]: [] };
      try {
        localStorage.setItem(BETA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    resetAttemptState();
  }

  function markTaskDone(idx: number) {
    setProgress((prev) => {
      const existing = prev[progressKey] || [];
      if (existing.includes(idx)) return prev;
      const next: BetaProgress = {
        ...prev,
        [progressKey]: [...existing, idx],
      };
      try {
        localStorage.setItem(BETA_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  function handleChoice(value: string) {
    if (task.kind !== "choice" || status === "right") return;
    setPickedValue(value);
    if (value === task.correctValue) {
      setStatus("right");
      awardScoreAndMarkDone(taskIdx);
    } else {
      setStatus("wrong");
      playWrongSoft();
      recordMistake({
        prompt: task.prompt,
        category: task.categoryLabel,
        options: task.options.map((o) => o.label),
        answer: task.options.find((o) => o.value === task.correctValue)?.label || task.correctValue,
      });
      setWrongAttempts((w) => w + 1);
      setStreak(0);
    }
  }

  function handleToggleBit(i: number) {
    if (task.kind !== "binary" || status === "right") return;
    const next = task.bits.map((_, idx) => Boolean(binaryState[idx]));
    next[i] = !next[i];
    setBinaryState(next);
    const sum = next.reduce((acc, on, idx) => acc + (on ? task.bits[idx] : 0), 0);
    if (sum === task.target) {
      setStatus("right");
      awardScoreAndMarkDone(taskIdx);
    } else {
      setStatus("idle");
    }
  }

  function handleCoordTap(x: number, y: number) {
    if (task.kind !== "coord" || status === "right") return;
    setCoordPick({ x, y });
    if (x === task.targetX && y === task.targetY) {
      setStatus("right");
      awardScoreAndMarkDone(taskIdx);
    } else {
      setStatus("wrong");
      playWrongSoft();
      setWrongAttempts((w) => w + 1);
      setStreak(0);
    }
  }

  function handleMemoryFlip(cardId: number) {
    if (task.kind !== "memory" || memoryLocked) return;
    const card = task.cards.find((c) => c.id === cardId);
    if (!card) return;
    if (matchedPairs.includes(card.pairId) || flippedIds.includes(cardId)) return;

    const nextFlipped = [...flippedIds, cardId];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = task.cards.find((c) => c.id === nextFlipped[0]);
      const second = task.cards.find((c) => c.id === nextFlipped[1]);
      if (first && second && first.pairId === second.pairId) {
        const nextMatched = [...matchedPairs, first.pairId];
        setMatchedPairs(nextMatched);
        setFlippedIds([]);
        const totalPairs = task.cards.length / 2;
        if (nextMatched.length >= totalPairs) {
          setStatus("right");
          awardScoreAndMarkDone(taskIdx);
        }
      } else {
        setMemoryLocked(true);
        if (memoryTimerRef.current) clearTimeout(memoryTimerRef.current);
        memoryTimerRef.current = setTimeout(() => {
          setFlippedIds([]);
          setMemoryLocked(false);
          memoryTimerRef.current = null;
        }, 700);
      }
    }
  }

  function goNextTask() {
    if (taskIdx < tasks.length - 1) {
      setTaskIdx(taskIdx + 1);
    } else {
      setShowWeekSummary(true);
    }
  }

  function switchTrack(nextTrack: TrackId) {
    setTrack(nextTrack);
    setWeek(1);
    setSeedOffset(0);
    resetAttemptState();
  }

  function switchProgram(next: ProgramMode) {
    setProgram(next);
    setWeek(1);
    resetAttemptState();
  }

  const binarySum =
    task.kind === "binary"
      ? binaryState.reduce((acc, on, idx) => acc + (on ? task.bits[idx] : 0), 0)
      : 0;

  return (
    <div className="space-y-6">
      <IosAudioHint />
      {/* Plan Hero (Floating Transparent PNG — Seamless with Page Background) */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-sky-900 shadow-sm">
                <Zap className="h-3.5 w-3.5 text-amber-500" />
                {program === "summer"
                  ? `Yaz Okulu Modu • ${totalWeeks} Hafta`
                  : "MEB Müfredatına Uyumlu • Yıllık Lig"}
              </div>
              {activeStudent ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-extrabold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  {activeStudent.name}
                </span>
              ) : (
                <Link
                  href="/ogretmen-paneli?mode=student"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2942] px-4 py-1.5 text-xs font-bold text-white hover:bg-sky-700 transition shadow-sm"
                >
                  Puan İçin Giriş Yap
                </Link>
              )}
            </div>

            <div>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-[#0f2942] tracking-tight leading-tight">
                Haftalık Kodlama Ligi
              </h1>
              <div className="mt-2.5 inline-flex items-center rounded-full bg-gradient-to-r from-sky-600 to-blue-700 px-5 py-1.5 text-lg sm:text-2xl font-extrabold text-white shadow-md">
                Her Hafta •{" "}
                <span className="ml-1.5 text-amber-300">{TASKS_PER_WEEK} Yeni Görev</span>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 max-w-xl leading-relaxed">
              Her hafta açılan yeni görevlerle canlı ligde yarış! Geçmiş haftaları antrenman modunda çözerek kendini geliştir, rekor puanınla zirveye çık.
            </p>
          </div>

          <div className="relative lg:col-span-5 flex justify-center items-center">
            <div className="pointer-events-none absolute inset-4 rounded-full bg-sky-300/20 blur-3xl" />
            <img
              src="/images/weekly-plan-hero.png"
              alt="Haftalık Kodlama Ligi Maskotu"
              className="relative z-10 h-auto w-full max-w-[390px] object-contain drop-shadow-[0_14px_24px_rgba(15,41,66,0.12)]"
            />
          </div>
        </div>

        {/* 5 Feature Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { icon: CalendarDays, label: "Tüm Yıl", sub: "Haftalık Lig", color: "text-amber-600 bg-amber-50" },
            { icon: Target, label: `${TASKS_PER_WEEK}`, sub: "Görev / Hafta", color: "text-orange-600 bg-orange-50" },
            { icon: BookOpen, label: "Konu Anlatım", sub: "Kartları", color: "text-sky-600 bg-sky-50" },
            { icon: Trophy, label: "Puan ve", sub: "Sıralama", color: "text-yellow-600 bg-yellow-50" },
            { icon: BarChart3, label: "Gelişim", sub: "Takibi", color: "text-indigo-600 bg-indigo-50" },
          ].map((pill) => {
            const PIcon = pill.icon;
            return (
              <div
                key={pill.sub}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-3.5 py-3 shadow-[0_6px_20px_rgba(15,41,66,0.05)]"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${pill.color}`}>
                  <PIcon className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-extrabold text-slate-900">{pill.label}</div>
                  <div className="text-[11px] font-semibold text-slate-500">{pill.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 2-Column Guide + Quick Week Cards */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-sky-600 to-blue-800 p-5 text-white shadow-md">
            <h2 className="text-sm font-extrabold mb-3">Plan Nasıl Çalışır?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { n: "1", t: "Haftanı Seç" },
                { n: "2", t: "Görevleri Tamamla" },
                { n: "3", t: "Konu Kartlarını İncele" },
                { n: "4", t: "Puanını ve Gelişimini Takip Et" },
              ].map((step) => (
                <div key={step.n} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white text-xs font-extrabold text-blue-700">
                    {step.n}
                  </span>
                  <span className="font-bold">{step.t}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_6px_20px_rgba(15,41,66,0.05)]">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-extrabold text-slate-900">Örnek Haftalık Plan</h2>
              <span className="text-[11px] font-bold text-sky-600">Tıklayarak haftaya geç →</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {([
                { w: 1, title: "Algoritma & Sıralama", color: "text-amber-700 bg-amber-50" },
                { w: 2, title: "Döngüler (Tekrar)", color: "text-sky-700 bg-sky-50" },
                { w: 3, title: "Koşul (Eğer-İse)", color: "text-indigo-700 bg-indigo-50" },
                ...(totalWeeks > 4
                  ? [{ w: 4, title: "İkili Kod (0/1)", color: "text-violet-700 bg-violet-50" }]
                  : []),
                ...(totalWeeks >= 4
                  ? [{ w: totalWeeks, title: "Proje & Uygulama", color: "text-emerald-700 bg-emerald-50" }]
                  : []),
              ]).map((sample) => (
                <button
                  key={sample.w}
                  type="button"
                  onClick={() => selectWeek(sample.w)}
                  className={`flex flex-col items-center justify-between rounded-2xl border p-2.5 text-center transition hover:border-sky-400 ${
                    week === sample.w
                      ? "border-sky-500 bg-sky-50/70"
                      : "border-slate-200/80 bg-slate-50/60"
                  }`}
                >
                  <span className="text-[11px] font-extrabold text-slate-900">{sample.w}. Hafta</span>
                  <span className={`my-1.5 rounded-lg px-2 py-0.5 text-[10px] font-bold ${sample.color}`}>
                    {sample.title}
                  </span>
                  <span className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {TASKS_PER_WEEK} Görev
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Rotating Bonus Interactive Lab/Game */}
      <div className="rounded-3xl border border-sky-200/80 bg-white/95 p-4 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <div className="text-xs sm:text-sm font-extrabold text-[#0f2942]">
                {week}. Haftanın Uygulamalı Özel Oyunu:{" "}
                <span className="text-sky-600">
                  {track === "okul-oncesi"
                    ? "Ritim Kodlama (Sesli)"
                    : track === "ilkokul"
                    ? week % 2 === 1
                      ? "Çizgi İzleyen Robot Pisti"
                      : "Akıllı Ev Mimarı"
                    : week % 2 === 1
                    ? "Devre Tamircisi (Arduino)"
                    : "Akıllı Ev Mimarı"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Haftalık {TASKS_PER_WEEK} göreve ek olarak uygulamalı simülasyon ve sesli kodlama pratiği yap.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBonusGame((v) => !v)}
            className="rounded-full bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-sky-500 transition"
          >
            {showBonusGame ? "Özel Oyunu Kapat ▲" : "Özel Oyunu Aç ▶"}
          </button>
        </div>

        {showBonusGame && (
          isGuest ? (
            <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-6 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                Uygulamalı Özel Oyun Üyelere Özeldir
              </h3>
              <p className="mx-auto max-w-md text-xs sm:text-sm text-slate-600">
                Haftanın özel oyununu ve tüm {TASKS_PER_WEEK} görevi açmak, canlı ligde puan toplayıp sıralamaya girmek için öğrenci hesabınla giriş yap veya kayıt ol.
              </p>
              <Link
                href="/ogretmen-paneli?mode=student&returnTo=/haftalik-plan"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-indigo-500 transition"
              >
                <Trophy className="h-4 w-4" />
                Giriş Yap / Kayıt Ol
              </Link>
            </div>
          ) : (
            <div className="pt-2">
              {track === "okul-oncesi" ? (
                <RhythmCodingGame />
              ) : track === "ilkokul" ? (
                week % 2 === 1 ? (
                  <LineFollowerGame />
                ) : (
                  <SmartHomeGame />
                )
              ) : week % 2 === 1 ? (
                <CircuitRepairGame />
              ) : (
                <SmartHomeGame />
              )}
            </div>
          )
        )}
      </div>

      {/* League Status Banner (Live League vs Practice Mode) */}
      {weekAccess.lockEnabled && !isWeekLocked && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-xs sm:text-sm font-bold ${
            isPracticeWeek
              ? "border-sky-200 bg-sky-50 text-sky-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isPracticeWeek ? "bg-sky-500" : "bg-emerald-500 animate-pulse"
              }`}
            />
            {isPracticeWeek ? (
              <span>
                <strong>{week}. Hafta • Antrenman Modu:</strong> Bu haftanın lig sıralaması kapandı; pratik yaparak kendini geliştirebilirsin!
              </span>
            ) : (
              <span>
                <strong>{week}. Hafta • CANLI LİG AÇIK:</strong> Puanların haftalık liderlik tablosuna işleniyor!
              </span>
            )}
          </div>
          {isPracticeWeek ? (
            <button
              type="button"
              onClick={() => selectWeek(activeLeagueWeek)}
              className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
            >
              Canlı Lige Git ({activeLeagueWeek}. Hafta) →
            </button>
          ) : week > 1 ? (
            <button
              type="button"
              onClick={() => selectWeek(1)}
              className="rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-extrabold text-emerald-800 hover:bg-emerald-100 transition"
            >
              Yeni Başlayanlar: 1. Hafta Antrenman →
            </button>
          ) : null}
        </div>
      )}

      {/* Track Switcher + Summer School Toggle (when enabled from admin) + Engine Test */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            onClick={() => switchTrack("okul-oncesi")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              track === "okul-oncesi"
                ? "bg-amber-500 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Puzzle className="h-4 w-4" />
            Okul Öncesi (4–6)
          </button>
          <button
            onClick={() => switchTrack("ilkokul")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              track === "ilkokul"
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Bot className="h-4 w-4" />
            İlkokul (7–10)
          </button>
          <button
            onClick={() => switchTrack("ortaokul")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
              track === "ortaokul"
                ? "bg-sky-600 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            <Cpu className="h-4 w-4" />
            Ortaokul (10–14)
          </button>
        </div>

        {summerEnabled && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-amber-200 bg-amber-50 p-1">
              <button
                onClick={() => switchProgram("meb")}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  program === "meb" ? "bg-slate-900 text-white" : "text-slate-700"
                }`}
              >
                Eğitim Yılı
              </button>
              <button
                onClick={() => switchProgram("summer")}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  program === "summer" ? "bg-amber-500 text-white" : "text-amber-800"
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
                Yaz Okulu
              </button>
            </div>
            {program === "summer" && (
              <select
                value={summerWeeks}
                onChange={(e) => {
                  setSummerWeeks(Number(e.target.value));
                  setWeek(1);
                  resetAttemptState();
                }}
                className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
              >
                {[3, 4, 5, 6, 7, 8].map((w) => (
                  <option key={w} value={w}>
                    {w} Haftalık Plan
                  </option>
                ))}
              </select>
            )}
          </div>
        )}

      </div>

      {/* Week Selector (Quick Dropdown + Scrollable Pills) */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" />
          <select
            value={week}
            onChange={(e) => selectWeek(Number(e.target.value))}
            className="w-full sm:w-72 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 shadow-sm"
          >
            {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => {
              const key = `${track}:${program}:${totalWeeks}:${w}`;
              const done = (progress[key] || []).length;
              const meta = getDifficultyMeta(w, totalWeeks);
              const locked = weekAccess.lockEnabled && w > weekAccess.maxUnlockedWeek;
              const guestBlocked = isGuest && !locked && w !== activeLeagueWeek;
              return (
                <option key={w} value={w}>
                  {locked || guestBlocked ? "🔒 " : done >= TASKS_PER_WEEK ? "✓ " : ""}
                  {w}. Hafta —{" "}
                  {locked
                    ? "Kilitli"
                    : guestBlocked
                    ? "Üyelere Özel"
                    : `${meta.label} (${done}/${TASKS_PER_WEEK})`}
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {Array.from({ length: totalWeeks }, (_, i) => i + 1).map((w) => {
            const key = `${track}:${program}:${totalWeeks}:${w}`;
            const doneCount = (progress[key] || []).length;
            const active = w === week;
            const finished = doneCount >= TASKS_PER_WEEK;
            const locked = weekAccess.lockEnabled && w > weekAccess.maxUnlockedWeek;
            const guestBlocked = isGuest && !locked && w !== activeLeagueWeek;
            return (
              <button
                key={w}
                type="button"
                onClick={() => selectWeek(w)}
                className={`flex shrink-0 flex-col items-center rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  locked || guestBlocked
                    ? "border-slate-200 bg-slate-100 text-slate-400"
                    : active
                      ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                      : finished
                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span>{locked || guestBlocked ? "🔒 " : ""}{w}. Hf</span>
                <span className={`text-[10px] ${active ? "text-slate-300" : "text-slate-500"}`}>
                  {locked ? "Kilitli" : guestBlocked ? "Üye" : finished ? "✓" : `${doneCount}/${TASKS_PER_WEEK}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 1: Lesson / Briefing first, then Start Quiz button (timer starts only after Start!) */}
      {!isWeekLocked && !isGuestWeekBlocked && !startedWeek && (
        <div className="space-y-4">
          <WeeklyLessonCards lesson={lesson} onStartTasks={startWeekTasks} />
          <div className="flex flex-col items-center justify-between gap-3 rounded-3xl border-2 border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-sm sm:text-base font-extrabold text-slate-900">
                {isGuest
                  ? `${week}. Haftadan İlk ${GUEST_PREVIEW_TASKS} Görevi Hemen Dene!`
                  : `Hazırsan ${week}. Hafta Yarışmasını Başlat!`}
              </p>
              <p className="text-xs text-slate-600">
                {isGuest ? (
                  <>
                    Giriş yapmadan ilk <strong>{GUEST_PREVIEW_TASKS} görevlik önizlemeyi</strong> çözebilirsin; {TASKS_PER_WEEK} görevin tamamı ve canlı lig puanı için öğrenci girişi gerekir.
                  </>
                ) : (
                  <>
                    Süre ve hız puanı ancak <strong>Haftaya Başla</strong> butonuna bastığında çalışmaya başlar.
                  </>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={startWeekTasks}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 px-7 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-95 transition"
            >
              <Sparkles className="h-5 w-5" />
              {isGuest
                ? `Denemeye Başla (İlk ${GUEST_PREVIEW_TASKS} Görev)`
                : `Yarışmaya Başla (${TASKS_PER_WEEK} Görev)`}
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      {/* Locked Week Card OR Guest Gate Card OR Active Task Card */}
      {isWeekLocked ? (
        <div className="rounded-3xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center space-y-3">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-200 text-slate-600">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-extrabold text-slate-900">
            {week}. Hafta Henüz Açılmadı
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600">
            Bu haftanın soruları öğretmeniniz veya site yöneticisi tarafından aktifleştirildiğinde açılacaktır. Şu an{" "}
            <strong>{weekAccess.maxUnlockedWeek}. Hafta canlı ligde puan toplayabilir</strong>
            {weekAccess.maxUnlockedWeek > 1
              ? `, 1–${weekAccess.maxUnlockedWeek - 1}. haftalarda antrenman yapabilirsiniz!`
              : "siniz!"}
          </p>
          <button
            type="button"
            onClick={() => selectWeek(weekAccess.maxUnlockedWeek)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
          >
            {weekAccess.maxUnlockedWeek}. Haftaya Dön
          </button>
        </div>
      ) : isGuestWeekBlocked ? (
        <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            {week}. Hafta Üyelere Özel
          </h2>
          <p className="mx-auto max-w-md text-sm text-slate-600 leading-relaxed">
            Giriş yapmadan yalnızca aktif haftanın ({activeLeagueWeek}. Hafta) ilk <strong>{GUEST_PREVIEW_TASKS} görevini</strong> deneyebilirsin. Tüm açık haftaları, antrenman arşivini ve canlı lig puanlamasını kullanmak için giriş yap veya kayıt ol.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/ogretmen-paneli?mode=student&returnTo=/haftalik-plan"
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-500 transition"
            >
              <Trophy className="h-4 w-4" />
              Giriş Yap / Kayıt Ol
            </Link>
            <button
              type="button"
              onClick={() => selectWeek(activeLeagueWeek)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              {activeLeagueWeek}. Hafta Önizlemeye Dön
            </button>
          </div>
        </div>
      ) : startedWeek && isGuestTaskLocked ? (
        <div className="rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-md">
            <Lock className="h-7 w-7" />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Önizleme Görevlerini Tamamladın!
          </h2>
          <p className="mx-auto max-w-lg text-sm text-slate-600 leading-relaxed">
            Giriş yapmadan yalnızca ilk <strong>{GUEST_PREVIEW_TASKS} görevi</strong> oynayabilirsin.{" "}
            {week}. Haftanın kalan görevlerini çözmek,{" "}
            {attemptPoints > 0 ? (
              <>kazandığın <strong>{attemptPoints.toLocaleString("tr-TR")} puanı</strong> sıralamaya kaydetmek</>
            ) : (
              <>canlı ligde puan toplayıp sıralamaya girmek</>
            )}{" "}
            ve geçmiş haftalarda antrenman yapmak için hemen giriş yap veya kayıt ol.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/ogretmen-paneli?mode=student&returnTo=/haftalik-plan"
              onClick={() => {
                if (attemptPoints > 0) {
                  try {
                    localStorage.setItem(
                      "rk_pending_score_v1",
                      JSON.stringify({
                        week,
                        attemptPoints,
                        completedCount: Math.max(attemptDoneCount, GUEST_PREVIEW_TASKS),
                        totalTimeMs: Math.max(1000, attemptTimeMs),
                      })
                    );
                  } catch {
                    // ignore
                  }
                }
              }}
              className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-500 transition"
            >
              <Trophy className="h-4 w-4" />
              Giriş Yap / Kayıt Ol
            </Link>
            <button
              type="button"
              onClick={() => setTaskIdx(0)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              İlk {GUEST_PREVIEW_TASKS} Göreve Dön
            </button>
          </div>
        </div>
      ) : startedWeek ? (
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white">
              {week}. Hafta • Görev {taskIdx + 1}/{tasks.length}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${diff.color}`}>
              {diff.label}
            </span>
            <span
              className={`rounded-full border px-2.5 py-1 text-xs font-bold ${ACCENT_BADGE[task.accent]}`}
            >
              {task.categoryLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {CATEGORY_LESSONS[task.categoryLabel] && (
              <button
                onClick={() => setShowLessonModal(true)}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Konuyu Öğren
              </button>
            )}
            <button
              onClick={() => setStartedWeek(false)}
              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              Ders Kartları
            </button>
            <button
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              İpucu
            </button>
          </div>
        </div>

        {/* Compact progress bar + task picker */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
            <span>Haftalık İlerleme: {weekDone.length}/{tasks.length}</span>
            <span>%{Math.round((weekDone.length / tasks.length) * 100)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${(weekDone.length / tasks.length) * 100}%` }}
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTaskIdx((i) => Math.max(0, i - 1))}
              disabled={taskIdx === 0}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Önceki
            </button>
            <select
              value={taskIdx}
              onChange={(e) => setTaskIdx(Number(e.target.value))}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-900"
            >
              {tasks.map((t, i) => (
                <option key={t.id} value={i}>
                  {isGuest && i >= GUEST_PREVIEW_TASKS ? "🔒 " : weekDone.includes(i) ? "✓ " : ""}
                  {i + 1}. Görev — {t.categoryLabel}
                  {isGuest && i >= GUEST_PREVIEW_TASKS ? " (Üyelere Özel)" : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setTaskIdx((i) => Math.min(tasks.length - 1, i + 1))}
              disabled={taskIdx === tasks.length - 1}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              Sonraki
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {showHint && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm font-medium text-amber-900">
            <strong>İpucu:</strong> {task.hint}
          </div>
        )}

        <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 text-center">
          {task.prompt}
        </h2>

        {/* Visual items or code block */}
        {task.kind === "choice" && task.visualItems && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-4 rounded-3xl bg-slate-50 p-3.5 sm:p-6 border border-slate-200/80">
            {task.visualItems.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className={`inline-flex items-center justify-center rounded-2xl border-2 border-slate-200 bg-white shadow-sm leading-none ${
                  track === "okul-oncesi" && item.length <= 6
                    ? "min-w-[5.25rem] h-[5.25rem] sm:min-w-[6.25rem] sm:h-[6.25rem] px-1 text-[3.5rem] sm:text-[4.25rem]"
                    : "min-w-[3.75rem] h-[3.75rem] sm:min-w-[4.5rem] sm:h-[4.5rem] px-3.5 text-xl sm:text-2xl font-extrabold text-slate-900"
                }`}
              >
                {item}
              </span>
            ))}
          </div>
        )}

        {task.kind === "choice" && task.visualCode && (
          <pre className="mx-auto max-w-md overflow-x-auto rounded-2xl bg-slate-900 p-5 text-sm sm:text-base font-mono font-semibold text-emerald-300 shadow-inner">
            {task.visualCode.join("\n")}
          </pre>
        )}

        {/* CHOICE OPTIONS */}
        {task.kind === "choice" && (
          <div
            className={`mx-auto grid gap-3 sm:gap-4 ${
              task.options.length === 3 ? "max-w-2xl grid-cols-3" : "max-w-xl grid-cols-2"
            }`}
          >
            {task.options.map((opt) => {
              const isPicked = pickedValue === opt.value;
              const isRight = isPicked && opt.value === task.correctValue;
              const isWrong = isPicked && opt.value !== task.correctValue;
              const isEmojiOnly =
                opt.label.length <= 6 && !/[0-9a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(opt.label);
              return (
                <button
                  key={opt.value}
                  onClick={() => handleChoice(opt.value)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-3xl border-2 font-extrabold shadow-sm transition active:scale-95 ${
                    isEmojiOnly
                      ? "min-h-[7.5rem] sm:min-h-[9rem] px-1 py-3 text-[4rem] sm:text-[5rem] leading-none"
                      : "min-h-[4.75rem] sm:min-h-[5.5rem] px-3 py-4 text-sm sm:text-lg"
                  } ${
                    isRight
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : isWrong
                        ? "border-rose-600 bg-rose-600 text-white"
                        : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50"
                  }`}
                >
                  <span>{opt.label}</span>
                  {isRight && <Check className="h-6 w-6 shrink-0" />}
                  {isWrong && <X className="h-6 w-6 shrink-0" />}
                </button>
              );
            })}
          </div>
        )}

        {/* MEMORY / EŞLEŞTİRME GAME */}
        {task.kind === "memory" && (
          <div className="space-y-4">
            <div
              className={`mx-auto grid gap-3 sm:gap-4 ${
                task.cards.length <= 6
                  ? "max-w-md grid-cols-3"
                  : task.cards.length <= 8
                    ? "max-w-lg grid-cols-4"
                    : "max-w-xl grid-cols-4"
              }`}
            >
              {task.cards.map((card) => {
                const isOpen =
                  flippedIds.includes(card.id) || matchedPairs.includes(card.pairId);
                const isMatched = matchedPairs.includes(card.pairId);
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleMemoryFlip(card.id)}
                    className={`flex aspect-square items-center justify-center rounded-3xl border-2 text-5xl sm:text-6xl font-extrabold shadow-sm transition active:scale-95 ${
                      isMatched
                        ? "border-emerald-500 bg-emerald-50"
                        : isOpen
                          ? "border-indigo-400 bg-white"
                          : "border-indigo-300 bg-gradient-to-br from-indigo-500 to-sky-500 text-white hover:from-indigo-600 hover:to-sky-600"
                    }`}
                  >
                    {isOpen ? card.face : "?"}
                  </button>
                );
              })}
            </div>
            <p className="text-center text-sm font-bold text-slate-600">
              Eşleşen Çift: {matchedPairs.length} / {task.cards.length / 2}
            </p>
          </div>
        )}

        {/* BINARY TASK */}
        {task.kind === "binary" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
              {task.bits.map((val, i) => {
                const on = Boolean(binaryState[i]);
                return (
                  <button
                    key={`${val}-${i}`}
                    type="button"
                    onClick={() => handleToggleBit(i)}
                    className={`flex h-24 w-14 sm:h-28 sm:w-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 font-extrabold transition active:scale-95 ${
                      on
                        ? "border-amber-500 bg-amber-400 text-slate-900 shadow-lg shadow-amber-300/40"
                        : "border-slate-200 bg-slate-100 text-slate-500 hover:border-slate-300"
                    }`}
                  >
                    <span className="text-2xl">{on ? "1" : "0"}</span>
                    <span className="text-xs font-bold">{val}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-center text-base font-bold text-slate-700">
              Mevcut Toplam:{" "}
              <span
                className={`rounded-lg px-2.5 py-1 ${
                  binarySum === task.target
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-slate-100 text-slate-900"
                }`}
              >
                {binarySum}
              </span>{" "}
              / Hedef: <span className="text-indigo-600">{task.target}</span>
            </p>
          </div>
        )}

        {/* COORD TASK */}
        {task.kind === "coord" && (
          <div className="mx-auto max-w-sm">
            <div
              className="grid gap-1.5"
              style={{ gridTemplateColumns: `repeat(${task.gridSize}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: task.gridSize * task.gridSize }, (_, idx) => {
                const rowFromTop = Math.floor(idx / task.gridSize);
                const x = (idx % task.gridSize) + 1;
                const y = task.gridSize - rowFromTop;
                const isPicked = coordPick?.x === x && coordPick?.y === y;
                const isRight = isPicked && x === task.targetX && y === task.targetY;
                const isWrong = isPicked && !(x === task.targetX && y === task.targetY);
                return (
                  <button
                    key={`${x}-${y}`}
                    onClick={() => handleCoordTap(x, y)}
                    className={`flex aspect-square items-center justify-center rounded-xl border-2 text-xs sm:text-sm font-bold transition active:scale-95 ${
                      isRight
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : isWrong
                          ? "border-rose-600 bg-rose-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-500 hover:border-violet-400 hover:bg-violet-50"
                    }`}
                  >
                    {isRight ? "✓" : isWrong ? "✗" : `${x},${y}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {status === "wrong" && (
          <FeedbackBanner status="wrong" message="Yanlış! Tekrar deneyelim." />
        )}
        {status === "right" && (
          <div className="space-y-2.5">
            {lastPoints && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-amber-900">
                <Zap className="h-4 w-4 text-amber-500" />
                <span>+{lastPoints.points} Puan!</span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  {lastPoints.seconds} sn
                </span>
                {lastPoints.streakBonus > 0 && (
                  <span className="rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-bold text-white">
                    Seri +{lastPoints.streakBonus}
                  </span>
                )}
                {!activeStudent && (
                  <Link href="/ogretmen-paneli?mode=student" className="underline text-indigo-700">
                    Tabloya kaydetmek için giriş yap
                  </Link>
                )}
              </div>
            )}
            <FeedbackBanner
              status="right"
              message={task.explanation}
              onNext={goNextTask}
              nextLabel={
                isGuest && taskIdx === GUEST_PREVIEW_TASKS - 1
                  ? "Devamı İçin Giriş Yap"
                  : taskIdx < tasks.length - 1
                  ? "Sonraki Görev"
                  : "Hafta Sonucunu & Sıralamayı Gör"
              }
            />
          </div>
        )}

        {(allWeekDone || showWeekSummary) && (() => {
          const store = loadPlatformData();
          const weekBoard = store.weeklyScores
            .filter((s) => s.week === week)
            .sort((a, b) => b.points - a.points || a.totalTimeMs - b.totalTimeMs);
          const myIndex = activeStudent
            ? weekBoard.findIndex((s) => s.studentId === activeStudent.id)
            : -1;
          const myRank = myIndex >= 0 ? myIndex + 1 : null;
          const myBest = myIndex >= 0 ? weekBoard[myIndex].points : attemptPoints;

          return (
            <div className="rounded-3xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-emerald-50 p-5 sm:p-6 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-white shadow-md">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <div>
                    <p className="text-lg font-extrabold text-slate-900">
                      {week}. Hafta Tamamlandı! {recordBadge || ""}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      Tekrar denediğinde yeni karışık sorular gelir; daha düşük puan alsan bile{" "}
                      <strong>en yüksek rekorun sıralamada korunur.</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* 3 Score & Rank Summary Boxes */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                  <div className="text-[11px] font-bold text-slate-500">Bu Deneme Puanın</div>
                  <div className="mt-1 text-2xl font-extrabold text-indigo-700">
                    {attemptPoints.toLocaleString("tr-TR")}
                  </div>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                  <div className="text-[11px] font-bold text-emerald-700">En Yüksek Rekorun</div>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-900">
                    {Math.max(myBest, attemptPoints).toLocaleString("tr-TR")}
                  </div>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5">
                  <div className="text-[11px] font-bold text-amber-800">Haftalık Sıralaman</div>
                  <div className="mt-1 text-2xl font-extrabold text-amber-950">
                    {myRank
                      ? `${myRank === 1 ? "🥇 " : myRank === 2 ? "🥈 " : myRank === 3 ? "🥉 " : "#"}${myRank}. Sıra`
                      : "Giriş Gerekli"}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!activeStudent && (
                  <Link
                    href="/ogretmen-paneli?mode=student"
                    onClick={() => {
                      try {
                        localStorage.setItem(
                          "rk_pending_score_v1",
                          JSON.stringify({
                            week,
                            attemptPoints,
                            completedCount: Math.max(attemptDoneCount, tasks.length),
                            totalTimeMs: Math.max(1000, attemptTimeMs),
                          })
                        );
                      } catch {
                        // ignore
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-500 active:translate-y-0.5 active:border-b-0 transition"
                  >
                    <Trophy className="h-4 w-4" />
                    Sıralamaya Girmek İçin Giriş Yap / Kayıt Ol
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowWeekSummary(false);
                    setSeedOffset((s) => s + 1);
                    replayWeek();
                  }}
                  className="inline-flex items-center gap-2 rounded-2xl border-2 border-amber-400 border-b-4 bg-white px-5 py-3 text-sm font-extrabold text-amber-900 shadow-sm hover:bg-amber-50 active:translate-y-0.5 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                  Yeni Sorularla Tekrarla (Rekor Kır)
                </button>
                {week < totalWeeks && (
                  <button
                    onClick={() => {
                      setShowWeekSummary(false);
                      setWeek(week + 1);
                      resetAttemptState();
                    }}
                    className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 transition"
                  >
                    <Sparkles className="h-4 w-4" />
                    {week + 1}. Haftaya Geç
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </div>
      ) : null}

      {/* Weekly Leaderboard (Kahoot-style competition) */}
      <WeeklyLeaderboard week={week} refreshKey={scoreRefresh} />

      <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        Kayıtlı öğrenciler hızlı ve doğru cevaplarla puan toplayarak Haftanın En İyileri tablosunda yarışır.
      </div>

      {/* Category Mini-Lesson Popup Modal */}
      {showLessonModal && CATEGORY_LESSONS[task.categoryLabel] && (() => {
        const cl = CATEGORY_LESSONS[task.categoryLabel];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
            onClick={() => setShowLessonModal(false)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 mb-1">
                    {task.categoryLabel} • Mini Ders Anlatımı
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900">{cl.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                  aria-label="Kapat"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-gradient-to-br from-indigo-50 to-amber-50 p-4 text-3xl sm:text-4xl font-extrabold text-slate-900">
                {cl.visual}
              </div>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {cl.summary}
              </p>

              {cl.exampleCode && (
                <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-4 text-xs sm:text-sm font-mono font-semibold text-emerald-300">
                  {cl.exampleCode.join("\n")}
                </pre>
              )}

              <ul className="space-y-1.5 text-sm text-slate-700">
                {cl.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                Veli / Öğretmen Notu: {cl.parentTip}
              </p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    unlockMobileAudio();
                    speakTr(`${cl.title}. ${cl.summary}`);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-sky-700 hover:bg-sky-100"
                >
                  <Volume2 className="h-4 w-4" />
                  Sesli Dinle
                </button>
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white hover:bg-indigo-700"
                >
                  Anladım, Soruya Dön
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
