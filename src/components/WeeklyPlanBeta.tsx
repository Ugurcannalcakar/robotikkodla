"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CalendarDays,
  Check,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Puzzle,
  RefreshCw,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { WeeklyLessonCards } from "@/components/WeeklyLessonCards";
import {
  TASKS_PER_WEEK,
  TOTAL_WEEKS,
  TrackId,
  generateWeeklyPlan,
  getDifficultyMeta,
} from "@/lib/proceduralEngine";
import { getWeeklyLesson } from "@/lib/weeklyLessons";

const BETA_STORAGE_KEY = "rk_weekly_beta_v1";

type BetaProgress = Record<TrackId, Record<string, number[]>>;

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
  const [week, setWeek] = useState<number>(1);
  const [taskIdx, setTaskIdx] = useState<number>(0);
  const [seedOffset, setSeedOffset] = useState<number>(0);
  const [showHint, setShowHint] = useState(false);

  // Per-task interaction states
  const [pickedValue, setPickedValue] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [binaryState, setBinaryState] = useState<boolean[]>([]);
  const [coordPick, setCoordPick] = useState<{ x: number; y: number } | null>(null);

  const [progress, setProgress] = useState<BetaProgress>({
    "okul-oncesi": {},
    ilkokul: {},
  });

  useEffect(() => {
    try {
      const sp = new URLSearchParams(window.location.search);
      const t = sp.get("track");
      if (t === "okul-oncesi" || t === "ilkokul") {
        setTrack(t);
      }
      const raw = localStorage.getItem(BETA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<BetaProgress>;
        setProgress({
          "okul-oncesi": parsed["okul-oncesi"] || {},
          ilkokul: parsed.ilkokul || {},
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const tasks = useMemo(
    () => generateWeeklyPlan(track, week, seedOffset),
    [track, week, seedOffset]
  );
  const task = tasks[taskIdx] || tasks[0];
  const diff = getDifficultyMeta(week);
  const lesson = useMemo(() => getWeeklyLesson(track, week), [track, week]);

  const weekDone = progress[track][String(week)] || [];
  const allWeekDone = weekDone.length >= tasks.length;

  useEffect(() => {
    setPickedValue(null);
    setStatus("idle");
    setShowHint(false);
    setCoordPick(null);
    if (task.kind === "binary") {
      setBinaryState(task.bits.map(() => false));
    } else {
      setBinaryState([]);
    }
  }, [task.id, task.kind]);

  function markTaskDone(idx: number) {
    setProgress((prev) => {
      const existing = prev[track][String(week)] || [];
      if (existing.includes(idx)) return prev;
      const next: BetaProgress = {
        ...prev,
        [track]: {
          ...prev[track],
          [String(week)]: [...existing, idx],
        },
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
    if (task.kind !== "choice") return;
    setPickedValue(value);
    if (value === task.correctValue) {
      setStatus("right");
      markTaskDone(taskIdx);
    } else {
      setStatus("wrong");
    }
  }

  function handleToggleBit(i: number) {
    if (task.kind !== "binary") return;
    const next = [...binaryState];
    next[i] = !next[i];
    setBinaryState(next);
    const sum = next.reduce((acc, on, idx) => acc + (on ? task.bits[idx] : 0), 0);
    if (sum === task.target) {
      setStatus("right");
      markTaskDone(taskIdx);
    } else {
      setStatus("idle");
    }
  }

  function handleCoordTap(x: number, y: number) {
    if (task.kind !== "coord") return;
    setCoordPick({ x, y });
    if (x === task.targetX && y === task.targetY) {
      setStatus("right");
      markTaskDone(taskIdx);
    } else {
      setStatus("wrong");
    }
  }

  function goNextTask() {
    if (taskIdx < tasks.length - 1) {
      setTaskIdx(taskIdx + 1);
    } else if (week < TOTAL_WEEKS) {
      setWeek(week + 1);
      setTaskIdx(0);
    }
  }

  function switchTrack(nextTrack: TrackId) {
    setTrack(nextTrack);
    setWeek(1);
    setTaskIdx(0);
    setSeedOffset(0);
  }

  function regenerateWeek() {
    setSeedOffset((s) => s + 1);
    setTaskIdx(0);
  }

  const binarySum =
    task.kind === "binary"
      ? binaryState.reduce((acc, on, idx) => acc + (on ? task.bits[idx] : 0), 0)
      : 0;

  return (
    <div className="space-y-6">
      {/* Beta Info Banner */}
      <div className="flex flex-col gap-3 rounded-3xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-white to-sky-50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white">
            <FlaskConical className="h-3.5 w-3.5" />
            Beta Test Modu • Otomatik Oyun Motoru
          </div>
          <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            Haftalık Karma Plan (12 Hafta)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600">
            Her hafta kolaydan zora giden {TASKS_PER_WEEK} karışık görev üretir. Mevcut 25&apos;erli oyun düzeninize ve yıldızlarınıza hiç dokunulmadı.
          </p>
        </div>

        <Link
          href={track === "okul-oncesi" ? "/okul-oncesi" : "/ilkokul"}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Eski Görünüme Dön
        </Link>
      </div>

      {/* Track Switcher + Seed Engine Test Button */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
        </div>

        <button
          onClick={regenerateWeek}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-indigo-700 hover:bg-indigo-100 transition"
          title="Oyun motorunu test etmek için bu haftanın tüm sorularını yeni tohumla (seed) yeniden üretir"
        >
          <RefreshCw className="h-4 w-4" />
          Farklı Sorular Üret (Set #{seedOffset + 1})
        </button>
      </div>

      {/* Week Selector (scrollable on mobile) */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1).map((w) => {
          const doneCount = (progress[track][String(w)] || []).length;
          const active = w === week;
          const finished = doneCount >= TASKS_PER_WEEK;
          return (
            <button
              key={w}
              onClick={() => {
                setWeek(w);
                setTaskIdx(0);
              }}
              className={`flex shrink-0 flex-col items-center rounded-2xl border px-3.5 py-2 text-xs font-bold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : finished
                    ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {w}. Hafta
              </span>
              <span className={`mt-0.5 text-[10px] ${active ? "text-slate-300" : "text-slate-500"}`}>
                {finished ? "✓ Tamam" : `${doneCount}/${TASKS_PER_WEEK} görev`}
              </span>
            </button>
          );
        })}
      </div>

      {/* Original Copyright-Free Mini Lesson Cards */}
      <WeeklyLessonCards lesson={lesson} />

      {/* Active Task Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
        {/* Card header */}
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

          <button
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            İpucu
          </button>
        </div>

        {/* Compact progress bar + task picker for 24 tasks */}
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
                  {weekDone.includes(i) ? "✓ " : ""}
                  {i + 1}. Görev — {t.categoryLabel}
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

        {/* Prompt */}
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
                  track === "okul-oncesi"
                    ? "min-w-[5.25rem] h-[5.25rem] sm:min-w-[6.25rem] sm:h-[6.25rem] px-1 text-[3.5rem] sm:text-[4.25rem]"
                    : "min-w-[3.75rem] h-[3.75rem] sm:min-w-[4.5rem] sm:h-[4.5rem] px-3.5 text-2xl sm:text-3xl font-extrabold text-slate-900"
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
              task.options.length === 3
                ? "max-w-2xl grid-cols-3"
                : "max-w-xl grid-cols-2"
            }`}
          >
            {task.options.map((opt) => {
              const isPicked = pickedValue === opt.value;
              const isRight = isPicked && opt.value === task.correctValue;
              const isWrong = isPicked && opt.value !== task.correctValue;
              const isEmojiOnly = opt.label.length <= 4 && !/[0-9a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(opt.label);
              return (
                <button
                  key={opt.value}
                  onClick={() => handleChoice(opt.value)}
                  className={`flex flex-col items-center justify-center gap-1 rounded-3xl border-2 font-extrabold shadow-sm transition active:scale-95 ${
                    isEmojiOnly
                      ? "min-h-[7.5rem] sm:min-h-[9rem] px-1 py-3 text-[4rem] sm:text-[5rem] leading-none"
                      : "min-h-[5rem] sm:min-h-[5.75rem] px-3 py-4 text-xl sm:text-2xl"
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

        {/* BINARY TASK */}
        {task.kind === "binary" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {task.bits.map((val, i) => {
                const on = Boolean(binaryState[i]);
                return (
                  <button
                    key={val}
                    onClick={() => handleToggleBit(i)}
                    className={`flex h-24 w-16 sm:h-28 sm:w-20 flex-col items-center justify-center gap-1 rounded-2xl border-2 font-extrabold transition active:scale-95 ${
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
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${task.gridSize}, minmax(0, 1fr))` }}>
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

        {/* Feedback Banner */}
        {status === "wrong" && (
          <FeedbackBanner status="wrong" message="Yanlış! Tekrar deneyelim." />
        )}
        {status === "right" && (
          <FeedbackBanner
            status="right"
            message={task.explanation}
            onNext={goNextTask}
            nextLabel={
              taskIdx < tasks.length - 1
                ? "Sonraki Görev"
                : week < TOTAL_WEEKS
                  ? `${week + 1}. Haftaya Geç`
                  : "Tamamlandı!"
            }
          />
        )}

        {/* Week Completed Card */}
        {allWeekDone && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-emerald-50 p-5 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-white shadow-sm">
                <Trophy className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base font-extrabold text-slate-900">
                  {week}. Hafta Tamamlandı!
                </p>
                <p className="text-xs text-slate-600">
                  Harika gidiyorsun. İstersen sonraki haftaya geç veya yeni sorular üret.
                </p>
              </div>
            </div>
            {week < TOTAL_WEEKS && (
              <button
                onClick={() => {
                  setWeek(week + 1);
                  setTaskIdx(0);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4" />
                {week + 1}. Haftaya Geç
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Footer note */}
      <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
        Bu deneme sayfası mevcut oyunlardan tamamen bağımsızdır. Beğenmezseniz kolayca kaldırabiliriz.
      </div>
    </div>
  );
}
