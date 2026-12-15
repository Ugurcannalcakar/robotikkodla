"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Award,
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
  INTERACTIVE_LESSONS,
  InteractiveLesson,
  LessonScene,
} from "@/lib/interactiveLessons";

function SceneAnimationStage({
  lesson,
  scene,
}: {
  lesson: InteractiveLesson;
  scene: LessonScene;
}) {
  if (lesson.visualType === "robot-grid") {
    const rx = scene.robotX ?? 0;
    const ry = scene.robotY ?? 1;
    return (
      <svg viewBox="0 0 440 240" className="w-full h-full">
        <rect width="440" height="240" rx="12" fill="#0f172a" />
        {/* 4x3 Grid */}
        {[0, 1, 2, 3].map((gx) =>
          [0, 1, 2].map((gy) => (
            <rect
              key={`${gx}-${gy}`}
              x={55 + gx * 85}
              y={35 + gy * 60}
              width="74"
              height="50"
              rx="10"
              fill="#1e293b"
              stroke="#334155"
              strokeWidth="2"
            />
          ))
        )}
        {/* Star Goal at (3,1) */}
        <text x={55 + 3 * 85 + 37} y={35 + 1 * 60 + 34} textAnchor="middle" fontSize="28">
          ⭐
        </text>
        {/* Animated Robot */}
        <g
          style={{
            transform: `translate(${55 + rx * 85 + 37}px, ${35 + ry * 60 + 25}px)`,
            transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          <rect
            x="-22"
            y="-18"
            width="44"
            height="36"
            rx="10"
            fill="#0ea5e9"
            stroke="#e0f2fe"
            strokeWidth="2.5"
          />
          <circle cx="-8" cy="-3" r="4" fill="#ffffff" />
          <circle cx="8" cy="-3" r="4" fill="#ffffff" />
          <path d="M -8 8 Q 0 14 8 8" stroke="#ffffff" strokeWidth="2.5" fill="none" />
        </g>
      </svg>
    );
  }

  if (lesson.visualType === "loop-square") {
    const step = scene.loopStep ?? 0;
    const coords = [
      { x: 120, y: 180 },
      { x: 300, y: 180 },
      { x: 300, y: 60 },
      { x: 120, y: 60 },
      { x: 120, y: 180 },
    ];
    const pos = coords[Math.min(4, step)];
    return (
      <svg viewBox="0 0 440 240" className="w-full h-full">
        <rect width="440" height="240" rx="12" fill="#0f172a" />
        {/* Square Track */}
        <rect
          x="120"
          y="60"
          width="180"
          height="120"
          fill="none"
          stroke="#6366f1"
          strokeWidth="6"
          strokeDasharray="10 6"
          rx="8"
        />
        {/* Corner Dots */}
        {coords.slice(0, 4).map((c, idx) => (
          <circle key={idx} cx={c.x} cy={c.y} r="7" fill="#a855f7" />
        ))}
        {/* Loop Counter Badge */}
        <rect x="165" y="102" width="90" height="36" rx="8" fill="#1e1b4b" stroke="#818cf8" />
        <text x="210" y="124" textAnchor="middle" fill="#e0e7ff" fontSize="12" fontWeight="bold">
          Tur: {step} / 4
        </text>
        {/* Robot */}
        <g
          style={{
            transform: `translate(${pos.x}px, ${pos.y}px)`,
            transition: "transform 700ms ease-in-out",
          }}
        >
          <circle cx="0" cy="0" r="18" fill="#10b981" stroke="#ecfdf5" strokeWidth="3" />
          <text x="0" y="5" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
            🤖
          </text>
        </g>
      </svg>
    );
  }

  if (lesson.visualType === "smart-lamp") {
    const light = scene.lightLevel ?? 90;
    const on = Boolean(scene.lampOn);
    const skyColor = light > 60 ? "#0284c7" : light > 30 ? "#4338ca" : "#020617";
    return (
      <svg viewBox="0 0 440 240" className="w-full h-full">
        <rect
          width="440"
          height="240"
          rx="12"
          fill={skyColor}
          style={{ transition: "fill 700ms ease" }}
        />
        {/* Sun / Moon */}
        <circle
          cx={light > 30 ? 90 : 350}
          cy={light > 30 ? 55 : 50}
          r="24"
          fill={light > 30 ? "#facc15" : "#e2e8f0"}
          style={{ transition: "all 700ms ease" }}
        />
        {/* Ground */}
        <rect x="0" y="195" width="440" height="45" fill="#1e293b" />
        {/* Street Lamp */}
        <rect x="214" y="85" width="12" height="115" fill="#64748b" />
        <path d="M 220 85 L 265 85" stroke="#64748b" strokeWidth="8" strokeLinecap="round" />
        {/* Light Glow */}
        {on && (
          <polygon
            points="265,90 205,195 325,195"
            fill="rgba(250, 204, 21, 0.35)"
          />
        )}
        <circle
          cx="265"
          cy="90"
          r="12"
          fill={on ? "#fde047" : "#475569"}
          stroke="#0f172a"
          strokeWidth="2"
        />
        {/* Sensor Readout */}
        <rect x="18" y="150" width="145" height="32" rx="8" fill="rgba(15,23,42,0.85)" />
        <text x="90" y="170" textAnchor="middle" fill="#f8fafc" fontSize="11" fontWeight="bold">
          LDR Işık: {light * 9} ({on ? "GECE" : "AYDINLIK"})
        </text>
      </svg>
    );
  }

  // auto-brake
  const dist = scene.carDistCm ?? 85;
  const braking = Boolean(scene.carBraking);
  const carX = Math.max(40, Math.min(245, 315 - dist * 2.6));
  return (
    <svg viewBox="0 0 440 240" className="w-full h-full">
      <rect width="440" height="240" rx="12" fill="#020617" />
      {/* Road */}
      <rect x="0" y="135" width="440" height="70" fill="#1e293b" />
      <line
        x1="0"
        y1="170"
        x2="440"
        y2="170"
        stroke="#f59e0b"
        strokeWidth="3"
        strokeDasharray="14 10"
      />
      {/* Red Barrier */}
      <rect x="355" y="125" width="16" height="85" rx="3" fill="#ef4444" stroke="#fecaca" strokeWidth="2" />
      {/* Ultrasonic Waves */}
      <line
        x1={carX + 64}
        y1="162"
        x2="352"
        y2="162"
        stroke={braking ? "#f43f5e" : "#38bdf8"}
        strokeWidth="3"
        strokeDasharray="6 4"
      />
      <rect x="18" y="22" width="175" height="32" rx="8" fill="#0f172a" stroke="#334155" />
      <text x="105" y="42" textAnchor="middle" fill={braking ? "#fb7185" : "#38bdf8"} fontSize="12" fontWeight="bold">
        Mesafe: {dist} cm {braking ? "• FREN!" : "• İLERİ"}
      </text>
      {/* Car */}
      <g
        style={{
          transform: `translate(${carX}px, 142px)`,
          transition: "transform 700ms ease-out",
        }}
      >
        <rect
          x="0"
          y="0"
          width="64"
          height="36"
          rx="8"
          fill="#0284c7"
          stroke="#e0f2fe"
          strokeWidth="2"
        />
        <circle cx="14" cy="36" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
        <circle cx="50" cy="36" r="7" fill="#0f172a" stroke="#94a3b8" strokeWidth="2" />
        {braking && <circle cx="3" cy="10" r="5" fill="#f43f5e" />}
      </g>
    </svg>
  );
}

export function InteractiveLessonPlayer() {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speedMult, setSpeedMult] = useState<1 | 1.25>(1);

  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [quizChoice, setQuizChoice] = useState<number | null>(null);

  const lesson = INTERACTIVE_LESSONS[lessonIdx];
  const scene = lesson.scenes[sceneIdx];

  const speakNarration = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "tr-TR";
      utter.rate = speedMult === 1.25 ? 1.15 : 1.0;
      window.speechSynthesis.speak(utter);
    },
    [voiceEnabled, speedMult]
  );

  // Stop speech when unmounting or pausing
  useEffect(() => {
    if (!isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isPlaying]);

  // Speak when scene changes during playback
  useEffect(() => {
    if (isPlaying) {
      speakNarration(scene.narration);
    }
  }, [isPlaying, sceneIdx, lessonIdx, scene.narration, speakNarration]);

  // Auto-advance scenes like a video player
  useEffect(() => {
    if (!isPlaying) return;
    const ms = Math.round((scene.durationSec * 1000) / speedMult);
    const timer = setTimeout(() => {
      if (sceneIdx < lesson.scenes.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, ms);
    return () => clearTimeout(timer);
  }, [isPlaying, sceneIdx, lesson.scenes.length, scene.durationSec, speedMult]);

  const selectLesson = (idx: number) => {
    setIsPlaying(false);
    setLessonIdx(idx);
    setSceneIdx(0);
    setQuizChoice(null);
  };

  const handleQuizAnswer = (idx: number) => {
    setQuizChoice(idx);
    if (idx === lesson.quiz.correctIndex && !completedIds.includes(lesson.id)) {
      setCompletedIds((prev) => [...prev, lesson.id]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Header */}
      <div className="border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 shadow-lg shadow-rose-500/20">
              <Film className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold text-white">
                  İnteraktif Animasyonlu Video Dersler
                </h1>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  Gizli Önizleme • %100 Telifsiz &amp; $0 Kota
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Video dosyası yüklemeden tarayıcı içinde oynatılan, Türkçe sesli ve interaktif ders oynatıcısı.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-emerald-300">
              Tamamlanan: {completedIds.length} / {INTERACTIVE_LESSONS.length}
            </span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* MAIN VIDEO PLAYER (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="rounded-2xl border-2 border-slate-800 bg-slate-900 overflow-hidden shadow-2xl">
            {/* Stage + Live Code Split */}
            <div className="grid grid-cols-1 md:grid-cols-12 bg-slate-950">
              <div className="md:col-span-8 p-3">
                <div className="aspect-video w-full">
                  <SceneAnimationStage lesson={lesson} scene={scene} />
                </div>
              </div>
              <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-slate-800 bg-slate-900/90 p-3.5 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-400">
                    Canlı Kod Akışı
                  </div>
                  <div className="space-y-1.5 font-mono text-xs">
                    {scene.codeLines.map((line, i) => {
                      const active = i === scene.activeLine;
                      return (
                        <div
                          key={i}
                          className={`rounded-lg px-2.5 py-1.5 transition ${
                            active
                              ? "bg-indigo-600 text-white font-bold shadow"
                              : "bg-slate-950/60 text-slate-400"
                          }`}
                        >
                          {line}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="mt-3 rounded-lg bg-slate-950/80 border border-slate-800 p-2 text-[11px] text-slate-300">
                  Sahne {sceneIdx + 1}/{lesson.scenes.length}:{" "}
                  <strong className="text-white">{scene.title}</strong>
                </div>
              </div>
            </div>

            {/* Video Subtitles */}
            <div className="border-t border-slate-800 bg-slate-950/90 px-4 py-2.5 text-center text-xs sm:text-sm font-semibold text-amber-200">
              {scene.subtitle}
            </div>

            {/* Progress Segments */}
            <div className="grid grid-flow-col gap-1 px-3 pt-2 bg-slate-900">
              {lesson.scenes.map((sc, idx) => (
                <button
                  key={sc.id}
                  onClick={() => setSceneIdx(idx)}
                  title={sc.title}
                  className={`h-2 rounded-full transition ${
                    idx < sceneIdx
                      ? "bg-emerald-500"
                      : idx === sceneIdx
                      ? "bg-rose-500"
                      : "bg-slate-700 hover:bg-slate-600"
                  }`}
                />
              ))}
            </div>

            {/* Video Player Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-rose-500 transition"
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
                  className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                  title="Önceki Sahne"
                >
                  <SkipBack className="h-4 w-4" />
                </button>
                <button
                  onClick={() =>
                    setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1))
                  }
                  disabled={sceneIdx === lesson.scenes.length - 1}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700 disabled:opacity-40"
                  title="Sonraki Sahne"
                >
                  <SkipForward className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    setSceneIdx(0);
                    setIsPlaying(true);
                  }}
                  className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-200 hover:bg-slate-700"
                  title="Baştan Oynat"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setVoiceEnabled((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-bold ${
                    voiceEnabled
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-700 bg-slate-800 text-slate-400"
                  }`}
                >
                  {voiceEnabled ? (
                    <Volume2 className="h-3.5 w-3.5" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5" />
                  )}
                  Sesli Anlatım
                </button>
                <button
                  onClick={() => setSpeedMult((s) => (s === 1 ? 1.25 : 1))}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 font-mono font-bold text-slate-200"
                >
                  {speedMult}x
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Mini Quiz below player */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
              <Sparkles className="h-4 w-4" />
              Dersi Pekiştir (Mini Kontrol Sorusu)
            </div>
            <div className="text-sm font-bold text-white">{lesson.quiz.question}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {lesson.quiz.options.map((opt, idx) => {
                const picked = quizChoice === idx;
                const isCorrect = idx === lesson.quiz.correctIndex;
                return (
                  <button
                    key={idx}
                    onClick={() => handleQuizAnswer(idx)}
                    className={`rounded-xl border p-3 text-left text-xs font-bold transition ${
                      picked
                        ? isCorrect
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                          : "border-rose-400 bg-rose-500/20 text-rose-200"
                        : "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-700"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {quizChoice === lesson.quiz.correctIndex && (
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-400">
                <Award className="h-4 w-4" />
                {lesson.quiz.successText}
              </div>
            )}
          </div>
        </div>

        {/* PLAYLIST SIDEBAR (4 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Örnek Ders Oynatma Listesi
          </div>
          {INTERACTIVE_LESSONS.map((item, idx) => {
            const active = idx === lessonIdx;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                onClick={() => selectLesson(idx)}
                className={`w-full text-left rounded-2xl border p-4 transition space-y-1.5 ${
                  active
                    ? "border-rose-500 bg-rose-950/30 shadow-lg shadow-rose-500/10"
                    : "border-slate-800 bg-slate-900/70 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                    {item.levelBadge}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                    {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                    {item.durationLabel}
                  </span>
                </div>
                <div className="text-sm font-extrabold text-white">{item.title}</div>
                <p className="text-xs text-slate-400">{item.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
