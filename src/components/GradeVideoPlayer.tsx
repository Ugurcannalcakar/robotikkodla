"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  GRADE_VIDEO_LESSONS,
  GradeLevelKey,
  GradeScene,
  GradeVideoLesson,
} from "@/lib/gradeVideoLessons";

function GradeStage({
  lesson,
  scene,
}: {
  lesson: GradeVideoLesson;
  scene: GradeScene;
}) {
  if (lesson.visualKind === "binary") {
    const bits = scene.binaryBits ?? [0, 0, 0, 0];
    const weights = [8, 4, 2, 1];
    return (
      <div className="h-full w-full rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center p-4 gap-4">
        <div className="text-xs font-extrabold text-sky-300">
          İkili Sayı Sistemi (8 – 4 – 2 – 1)
        </div>
        <div className="flex items-center gap-3">
          {bits.map((b, i) => (
            <div
              key={i}
              className={`flex flex-col items-center justify-center h-20 w-16 rounded-2xl border-2 transition-all duration-500 ${
                b === 1
                  ? "border-amber-400 bg-amber-500/20 shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                  : "border-slate-800 bg-slate-900 text-slate-500"
              }`}
            >
              <span className="text-2xl">{b === 1 ? "💡" : "⚫"}</span>
              <span className="text-xs font-extrabold text-white mt-1">
                {weights[i]} ({b})
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (lesson.visualKind === "servo") {
    const deg = scene.servoDeg ?? 0;
    return (
      <div className="h-full w-full rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center p-4 gap-3">
        <svg viewBox="0 0 260 150" className="w-64 h-36">
          <rect x="90" y="85" width="80" height="45" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <circle cx="130" cy="85" r="14" fill="#0284c7" stroke="#e0f2fe" strokeWidth="2" />
          <g
            style={{
              transform: `translate(130px, 85px) rotate(${deg - 90}deg)`,
              transition: "transform 700ms ease-out",
            }}
          >
            <rect x="-6" y="-65" width="12" height="65" rx="5" fill="#f59e0b" />
          </g>
        </svg>
        <div className="rounded-lg bg-sky-500/15 border border-sky-500/30 px-3 py-1 text-xs font-extrabold text-sky-300">
          Servo Açısı: {deg}°
        </div>
      </div>
    );
  }

  if (lesson.visualKind === "neuron") {
    const fired = Boolean(scene.neuronFired);
    return (
      <div className="h-full w-full rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center p-4">
        <svg viewBox="0 0 380 180" className="w-full max-w-sm h-40">
          <circle cx="60" cy="50" r="20" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <text x="60" y="54" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">x1</text>
          <circle cx="60" cy="130" r="20" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" />
          <text x="60" y="134" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">x2</text>

          <line x1="80" y1="50" x2="175" y2="90" stroke="#818cf8" strokeWidth="3" />
          <line x1="80" y1="130" x2="175" y2="90" stroke="#818cf8" strokeWidth="3" />
          <line
            x1="215"
            y1="90"
            x2="305"
            y2="90"
            stroke={fired ? "#10b981" : "#475569"}
            strokeWidth="4"
          />

          <circle
            cx="195"
            cy="90"
            r="26"
            fill={fired ? "#059669" : "#312e81"}
            stroke={fired ? "#34d399" : "#818cf8"}
            strokeWidth="3"
          />
          <text x="195" y="94" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="bold">
            Σ + b
          </text>

          <rect
            x="305"
            y="68"
            width="58"
            height="44"
            rx="10"
            fill={fired ? "#10b981" : "#1e293b"}
          />
          <text x="334" y="94" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
            {fired ? "1 (AKTİF)" : "0"}
          </text>
        </svg>
      </div>
    );
  }

  if (lesson.visualKind === "git") {
    const stage = scene.gitStage ?? 1;
    const steps = ["1. git add", "2. git commit", "3. git push"];
    return (
      <div className="h-full w-full rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center p-4 gap-3">
        {steps.map((st, idx) => (
          <div
            key={st}
            className={`rounded-xl border-2 px-3.5 py-3 text-xs font-extrabold transition ${
              idx + 1 <= stage
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : "border-slate-800 bg-slate-900 text-slate-500"
            }`}
          >
            {st}
          </div>
        ))}
      </div>
    );
  }

  // Default animated metric/lamp/cyber/ohm/blocks stage
  const pct = scene.metricValue ?? 50;
  const lit = Boolean(scene.lampOn);
  return (
    <div className="h-full w-full rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950/30 to-slate-950 border border-slate-800 flex flex-col items-center justify-center p-5 gap-4">
      <div className="flex items-center gap-3">
        {(lesson.visualKind === "lamp" || lesson.visualKind === "ohm") && (
          <div
            className={`h-14 w-14 rounded-full flex items-center justify-center text-2xl border-2 transition ${
              lit
                ? "border-amber-300 bg-amber-400/25 shadow-[0_0_28px_rgba(250,204,21,0.45)]"
                : "border-slate-700 bg-slate-900 opacity-60"
            }`}
          >
            💡
          </div>
        )}
        <div className="text-center">
          <div className="text-xs font-bold text-slate-400">
            {scene.metricLabel ?? "Durum"}
          </div>
          <div className="text-2xl font-extrabold text-white">
            {pct}
            {lesson.visualKind === "blocks" ? "%" : ""}
          </div>
        </div>
      </div>

      <div className="w-full max-w-xs h-3 rounded-full bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sky-500 to-emerald-400 transition-all duration-700"
          style={{ width: `${Math.min(100, Math.max(8, pct))}%` }}
        />
      </div>
    </div>
  );
}

export function GradeVideoPlayer({ grade }: { grade: GradeLevelKey }) {
  const lessons = GRADE_VIDEO_LESSONS[grade];
  const [lessonIdx, setLessonIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [completed, setCompleted] = useState<string[]>([]);
  const [quizPick, setQuizPick] = useState<number | null>(null);

  const lesson = lessons[lessonIdx] ?? lessons[0];
  const scene = lesson.scenes[sceneIdx] ?? lesson.scenes[0];

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    if (!isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      speak(scene.narration);
    }
  }, [isPlaying, sceneIdx, lessonIdx, scene.narration, speak]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      if (sceneIdx < lesson.scenes.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, scene.durationSec * 1000);
    return () => clearTimeout(t);
  }, [isPlaying, sceneIdx, lesson.scenes.length, scene.durationSec]);

  return (
    <div className="space-y-5">
      {/* Lesson Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {lessons.map((item, idx) => {
          const active = idx === lessonIdx;
          const done = completed.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => {
                setIsPlaying(false);
                setLessonIdx(idx);
                setSceneIdx(0);
                setQuizPick(null);
              }}
              className={`rounded-2xl border-2 p-3.5 text-left transition ${
                active
                  ? "border-rose-500 bg-rose-50 text-slate-900 shadow-md"
                  : "border-slate-200 bg-white text-slate-900 hover:border-indigo-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-700">
                  {item.badge}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />}
                  {item.duration}
                </span>
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-slate-900">
                {item.title}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">
                {item.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Video Player */}
      <div className="rounded-3xl border-2 border-slate-800 bg-slate-900 text-white overflow-hidden shadow-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 bg-slate-950">
          <div className="lg:col-span-8 p-3">
            <div className="aspect-video w-full">
              <GradeStage lesson={lesson} scene={scene} />
            </div>
          </div>
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-800 bg-slate-900 p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                <Film className="h-4 w-4" />
                Canlı Kod / Mantık Akışı
              </div>
              <div className="space-y-1.5 font-mono text-xs">
                {scene.codeLines.map((line, i) => (
                  <div
                    key={i}
                    className={`rounded-lg px-2.5 py-1.5 transition ${
                      i === scene.activeLine
                        ? "bg-indigo-600 text-white font-bold"
                        : "bg-slate-950/70 text-slate-400"
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs text-amber-200 font-semibold">
              {scene.subtitle}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="px-4 py-3 bg-slate-900 border-t border-slate-800 space-y-2.5">
          <div className="grid grid-flow-col gap-1.5">
            {lesson.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => setSceneIdx(idx)}
                className={`h-2 rounded-full transition ${
                  idx < sceneIdx
                    ? "bg-emerald-400"
                    : idx === sceneIdx
                    ? "bg-rose-500"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" /> Duraklat
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> Oynat
                  </>
                )}
              </button>
              <button
                onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                disabled={sceneIdx === 0}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1))
                }
                disabled={sceneIdx === lesson.scenes.length - 1}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setSceneIdx(0);
                  setIsPlaying(true);
                }}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                voiceEnabled
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              Sesli Anlatım
            </button>
          </div>
        </div>
      </div>

      {/* Mini Control Quiz */}
      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/90 p-4 space-y-2.5 text-slate-900">
        <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-800">
          <Sparkles className="h-4 w-4" />
          Dersi Pekiştir
        </div>
        <div className="text-sm font-extrabold">{lesson.quiz.question}</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {lesson.quiz.options.map((opt, idx) => {
            const picked = quizPick === idx;
            const ok = idx === lesson.quiz.correctIdx;
            return (
              <button
                key={idx}
                onClick={() => {
                  setQuizPick(idx);
                  if (ok && !completed.includes(lesson.id)) {
                    setCompleted((prev) => [...prev, lesson.id]);
                  }
                }}
                className={`rounded-xl border-2 p-2.5 text-left text-xs font-bold transition ${
                  picked
                    ? ok
                      ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                      : "border-rose-400 bg-rose-100 text-rose-900"
                    : "border-white bg-white text-slate-800 hover:border-indigo-300"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
