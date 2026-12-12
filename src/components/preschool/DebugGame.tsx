"use client";

import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bug, CheckCircle2, Play } from "lucide-react";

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
          <div className="grid grid-cols-4 gap-2 sm:gap-3 bg-purple-50 p-3 sm:p-4 rounded-2xl border border-purple-200 w-full max-w-[360px] sm:max-w-[420px]">
            {Array.from({ length: 16 }).map((_, k) => {
              const x = k % 4;
              const y = Math.floor(k / 4);
              const isR = robotPos.x === x && robotPos.y === y;
              const isT = level.target.x === x && level.target.y === y;
              const isO = level.obstacles.some((o) => o.x === x && o.y === y);
              return (
                <div
                  key={k}
                  className={`flex aspect-square items-center justify-center rounded-xl border-2 text-4xl ${
                    isR
                      ? "bg-indigo-600 border-indigo-700 text-white"
                      : isT
                      ? "bg-emerald-500 border-emerald-600 text-white"
                      : isO
                      ? "bg-slate-700 border-slate-800"
                      : "bg-white border-purple-100"
                  }`}
                >
                  {isR ? "🤖" : isT ? "🏁" : isO ? "🧱" : ""}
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
                className="flex flex-col items-center gap-1 rounded-2xl border-2 border-purple-300 bg-purple-100 px-5 py-3 text-purple-900 font-bold hover:bg-purple-200 active:scale-95 transition"
              >
                <DirIcon dir={d} />
                <span className="text-xs">{i + 1}. {LABEL[d]}</span>
              </button>
            ))}
          </div>

          <button
            onClick={run}
            disabled={running}
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Play className="h-4 w-4 fill-white" /> Dene & Kontrol Et
          </button>

          {status === "won" && (
            <p className="text-sm font-bold text-emerald-700">🎉 Harika dedektif! Hatayı bulup düzelttin!</p>
          )}
          {status === "fail" && (
            <p className="text-sm font-bold text-rose-600">💥 Hâlâ yanlış bir ok var, tıklayarak düzelt!</p>
          )}
        </div>
      </div>
    </div>
  );
}
