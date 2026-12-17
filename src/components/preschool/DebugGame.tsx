"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bug, CheckCircle2, Play } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GoalFlagSprite, RobotSprite, WallSprite } from "@/components/GameSprites";

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

interface DebugLevel {
  id: number;
  title: string;
  start: { x: number; y: number };
  target: { x: number; y: number };
  obstacles: { x: number; y: number }[];
  buggy: Dir[];
}

const BASE_DEBUG_LEVELS: DebugLevel[] = [
  {
    id: 1,
    title: "1. Yanlış Yön",
    start: { x: 0, y: 2 },
    target: { x: 2, y: 1 },
    obstacles: [{ x: 1, y: 3 }],
    buggy: ["RIGHT", "RIGHT", "DOWN"], // Son ok UP olmalı
  },
  {
    id: 2,
    title: "2. Taştan Geç",
    start: { x: 0, y: 3 },
    target: { x: 2, y: 2 },
    obstacles: [{ x: 1, y: 3 }],
    buggy: ["RIGHT", "UP", "RIGHT"], // İlk ok UP, ikinci RIGHT olmalı
  },
  {
    id: 3,
    title: "3. Düz Yol",
    start: { x: 0, y: 1 },
    target: { x: 3, y: 1 },
    obstacles: [{ x: 2, y: 0 }],
    buggy: ["RIGHT", "UP", "RIGHT"], // Ortadaki ok RIGHT olmalı
  },
  {
    id: 4,
    title: "4. Köşeden Dön",
    start: { x: 0, y: 0 },
    target: { x: 2, y: 2 },
    obstacles: [{ x: 2, y: 0 }],
    buggy: ["RIGHT", "RIGHT", "DOWN", "DOWN"], // 2. ok DOWN, 3. ok RIGHT olmalı
  },
  {
    id: 5,
    title: "5. Ters Adım",
    start: { x: 3, y: 3 },
    target: { x: 1, y: 2 },
    obstacles: [{ x: 2, y: 3 }],
    buggy: ["UP", "RIGHT", "LEFT"], // 2. ok LEFT olmalı
  },
  {
    id: 6,
    title: "6. Usta Dedektif",
    start: { x: 0, y: 3 },
    target: { x: 2, y: 0 },
    obstacles: [{ x: 0, y: 1 }, { x: 1, y: 3 }],
    buggy: ["UP", "RIGHT", "UP", "RIGHT", "DOWN"], // Son ok UP olmalı
  },
];

const DEBUG_TITLES = [
  "7. Kayıp Yıldız", "8. Duvarı Aş", "9. Hızlı Dönüş", "10. Orman Patikası",
  "11. Gizli Tünel", "12. Çıkmaz Sokak", "13. Kıvrımlı Yol", "14. Uzay Rotası",
  "15. Köprüden Geç", "16. Ters Rüzgar", "17. İkili Engel", "18. Şehir Turu",
  "19. Geri Dönme", "20. Yüksek Tepe", "21. Dar Geçit", "22. Gece Devriyesi",
  "23. Kristal Avı", "24. Süper Tamir", "25. Büyük Final",
];

const EXTRA_DEBUG_LEVELS: DebugLevel[] = DEBUG_TITLES.map((title, i) => {
  const id = 7 + i;
  const templates: Omit<DebugLevel, "id" | "title">[] = [
    { start: { x: 0, y: 2 }, target: { x: 2, y: 0 }, obstacles: [{ x: 1, y: 2 }], buggy: ["UP", "RIGHT", "DOWN", "RIGHT"] },
    { start: { x: 0, y: 0 }, target: { x: 3, y: 1 }, obstacles: [{ x: 2, y: 0 }], buggy: ["RIGHT", "DOWN", "LEFT", "RIGHT"] },
    { start: { x: 1, y: 3 }, target: { x: 3, y: 1 }, obstacles: [{ x: 2, y: 3 }], buggy: ["UP", "RIGHT", "UP", "DOWN"] },
    { start: { x: 0, y: 1 }, target: { x: 2, y: 3 }, obstacles: [{ x: 0, y: 3 }], buggy: ["RIGHT", "DOWN", "UP", "RIGHT"] },
    { start: { x: 3, y: 0 }, target: { x: 1, y: 2 }, obstacles: [{ x: 3, y: 2 }], buggy: ["LEFT", "DOWN", "DOWN", "RIGHT"] },
    { start: { x: 0, y: 3 }, target: { x: 3, y: 2 }, obstacles: [{ x: 1, y: 3 }, { x: 2, y: 1 }], buggy: ["UP", "RIGHT", "UP", "RIGHT"] },
  ];
  const tpl = templates[i % templates.length];
  return { id, title, ...tpl };
});

const DEBUG_LEVELS: DebugLevel[] = [...BASE_DEBUG_LEVELS, ...EXTRA_DEBUG_LEVELS];

const CYCLE: Record<Dir, Dir> = { RIGHT: "DOWN", DOWN: "LEFT", LEFT: "UP", UP: "RIGHT" };
const LABEL: Record<Dir, string> = { UP: "Yukarı", DOWN: "Aşağı", LEFT: "Sola", RIGHT: "Sağa" };

function DirIcon({ dir }: { dir: Dir }) {
  if (dir === "UP") return <ArrowUp className="h-5 w-5" />;
  if (dir === "DOWN") return <ArrowDown className="h-5 w-5" />;
  if (dir === "LEFT") return <ArrowLeft className="h-5 w-5" />;
  return <ArrowRight className="h-5 w-5" />;
}

interface DebugGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function DebugGame({ solvedIds = [], onSolve }: DebugGameProps) {
  const [idx, setIdx] = useState(0);
  const level = DEBUG_LEVELS[idx];
  const [cmds, setCmds] = useState<Dir[]>([...level.buggy]);
  const [robotPos, setRobotPos] = useState(level.start);
  const [status, setStatus] = useState<"idle" | "won" | "fail">("idle");
  const [running, setRunning] = useState(false);

  const load = (nextIdx: number) => {
    const next = DEBUG_LEVELS[nextIdx];
    setIdx(nextIdx);
    setCmds([...next.buggy]);
    setRobotPos(next.start);
    setStatus("idle");
    setRunning(false);
  };

  const cycleCmd = (i: number) => {
    if (running) return;
    setCmds((prev) => prev.map((c, k) => (k === i ? CYCLE[c] : c)));
    setStatus("idle");
  };

  const run = async () => {
    setRunning(true);
    setStatus("idle");
    let cur = { ...level.start };
    setRobotPos(cur);
    for (const d of cmds) {
      await new Promise((r) => setTimeout(r, 400));
      const nx = { ...cur };
      if (d === "UP") nx.y -= 1;
      if (d === "DOWN") nx.y += 1;
      if (d === "LEFT") nx.x -= 1;
      if (d === "RIGHT") nx.x += 1;
      if (nx.x < 0 || nx.x >= 4 || nx.y < 0 || nx.y >= 4 || level.obstacles.some((o) => o.x === nx.x && o.y === nx.y)) {
        setStatus("fail");
        setRunning(false);
        return;
      }
      cur = nx;
      setRobotPos(cur);
    }
    if (cur.x === level.target.x && cur.y === level.target.y) {
      setStatus("won");
      onSolve?.(level.id);
    } else {
      setStatus("fail");
    }
    setRunning(false);
  };

  return (
    <div className="rounded-3xl border border-purple-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap gap-2">
        {DEBUG_LEVELS.map((l, i) => (
          <button
            key={l.id}
            onClick={() => load(i)}
            className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs font-bold ${
              i === idx
                ? "border-purple-500 bg-purple-100 text-purple-950"
                : solvedIds.includes(l.id)
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(l.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {l.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
        <div className="flex justify-center">
          <div className="grid grid-cols-4 gap-2 sm:gap-2.5 bg-gradient-to-br from-purple-100/90 via-indigo-50 to-sky-100/80 p-3.5 sm:p-4 rounded-3xl border-2 border-purple-200/90 shadow-inner w-full max-w-[360px] sm:max-w-[420px]">
            {Array.from({ length: 16 }).map((_, k) => {
              const x = k % 4;
              const y = Math.floor(k / 4);
              const isR = robotPos.x === x && robotPos.y === y;
              const isT = level.target.x === x && level.target.y === y;
              const isO = level.obstacles.some((o) => o.x === x && o.y === y);
              return (
                <div
                  key={k}
                  className={`flex aspect-square items-center justify-center rounded-2xl p-1.5 transition-all duration-200 ${
                    isR
                      ? "bg-sky-100 border-2 border-sky-400 shadow-[0_4px_12px_rgba(2,132,199,0.22)] scale-[1.03]"
                      : isT
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-700 shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]"
                      : isO
                      ? "bg-slate-600/20 p-0.5"
                      : "bg-white/95 border border-purple-200/70 shadow-[inset_0_-3px_0_rgba(15,23,42,0.06)]"
                  }`}
                >
                  {isR ? (
                    <RobotSprite mood={status === "won" ? "happy" : status === "fail" ? "dizzy" : "normal"} className="h-full w-full p-0.5" />
                  ) : isT ? (
                    <GoalFlagSprite className="h-full w-full p-1" />
                  ) : isO ? (
                    <WallSprite className="h-full w-full" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-purple-200/70" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2 text-purple-900 font-bold text-base">
            <Bug className="h-5 w-5 text-purple-600" />
            Yanlış okun üzerine tıklayarak yönünü değiştir!
          </div>

          <div className="flex flex-wrap gap-3">
            {cmds.map((d, i) => (
              <button
                key={i}
                onClick={() => cycleCmd(i)}
                className="flex flex-col items-center gap-1 rounded-2xl border-2 border-purple-300 border-b-4 bg-purple-50 px-5 py-3 text-purple-900 font-extrabold hover:bg-purple-100 active:translate-y-0.5 active:border-b-2 transition"
              >
                <DirIcon dir={d} />
                <span className="text-xs">{i + 1}. {LABEL[d]}</span>
              </button>
            ))}
          </div>

          <button
            onClick={run}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-6 py-3.5 text-sm font-extrabold text-white hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition"
          >
            <Play className="h-4 w-4 fill-white" /> Dene &amp; Kontrol Et
          </button>

          {status === "won" && (
            <FeedbackBanner
              status="right"
              message="Harika dedektif! Hatayı bulup düzelttin!"
              onNext={idx < DEBUG_LEVELS.length - 1 ? () => load(idx + 1) : undefined}
              nextLabel="Sonraki Bölüm"
            />
          )}
          {status === "fail" && (
            <FeedbackBanner status="wrong" message="Hâlâ yanlış bir ok var, tıklayarak düzelt!" />
          )}
        </div>
      </div>
    </div>
  );
}
