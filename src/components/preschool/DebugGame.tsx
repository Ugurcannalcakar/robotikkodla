"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bug, Play } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GoalFlagSprite, RobotSprite, WallSprite } from "@/components/GameSprites";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type Dir = "UP" | "DOWN" | "LEFT" | "RIGHT";

interface DebugLevel {
  id: number;
  title: string;
  gridSize?: number;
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

const EXTRA_DEBUG_LEVELS: DebugLevel[] = [
  { id: 7, title: "7. Kayıp Yıldız", start: { x: 0, y: 2 }, target: { x: 2, y: 0 }, obstacles: [{ x: 1, y: 2 }], buggy: ["UP", "RIGHT", "DOWN", "RIGHT"] },
  { id: 8, title: "8. Duvarı Aş", start: { x: 0, y: 0 }, target: { x: 3, y: 1 }, obstacles: [{ x: 2, y: 0 }], buggy: ["RIGHT", "DOWN", "LEFT", "RIGHT"] },
  { id: 9, title: "9. Hızlı Dönüş", start: { x: 1, y: 3 }, target: { x: 3, y: 1 }, obstacles: [{ x: 2, y: 3 }], buggy: ["UP", "RIGHT", "UP", "DOWN"] },
  { id: 10, title: "10. Orman Patikası", start: { x: 0, y: 1 }, target: { x: 2, y: 3 }, obstacles: [{ x: 0, y: 3 }], buggy: ["RIGHT", "DOWN", "UP", "RIGHT"] },
  { id: 11, title: "11. Gizli Tünel", start: { x: 3, y: 0 }, target: { x: 1, y: 2 }, obstacles: [{ x: 3, y: 2 }], buggy: ["LEFT", "DOWN", "DOWN", "RIGHT"] },
  { id: 12, title: "12. Çıkmaz Sokak", start: { x: 0, y: 3 }, target: { x: 3, y: 2 }, obstacles: [{ x: 1, y: 3 }, { x: 2, y: 1 }], buggy: ["UP", "RIGHT", "UP", "RIGHT"] },
  { id: 13, title: "13. Kıvrımlı Yol", start: { x: 3, y: 3 }, target: { x: 0, y: 1 }, obstacles: [{ x: 2, y: 3 }, { x: 1, y: 2 }], buggy: ["UP", "UP", "LEFT", "RIGHT", "LEFT"] },
  { id: 14, title: "14. Uzay Rotası", start: { x: 0, y: 0 }, target: { x: 3, y: 3 }, obstacles: [{ x: 1, y: 0 }, { x: 2, y: 2 }], buggy: ["DOWN", "DOWN", "RIGHT", "DOWN", "LEFT", "RIGHT"] },
  { id: 15, title: "15. Köprüden Geç", start: { x: 0, y: 3 }, target: { x: 3, y: 0 }, obstacles: [{ x: 1, y: 3 }, { x: 1, y: 2 }, { x: 2, y: 1 }], buggy: ["UP", "UP", "RIGHT", "DOWN", "RIGHT", "RIGHT"] },
];

const DEBUG_LEVELS: DebugLevel[] = [...BASE_DEBUG_LEVELS, ...EXTRA_DEBUG_LEVELS];

const ALL_DIRS: Dir[] = ["UP", "DOWN", "LEFT", "RIGHT"];

function generateArenaDebug(tier: ArenaTier, seed: number): DebugLevel {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const gridSize = tier === "zor" || tier === "ultra" ? 5 : 4;
  const stepLen = tier === "kolay" ? 3 : tier === "orta" ? 4 : tier === "zor" ? 5 : 6;
  const obsTarget = tier === "kolay" ? 1 : tier === "orta" ? 2 : tier === "zor" ? 4 : 6;
  const bugCount = tier === "kolay" ? 1 : tier === "orta" ? 1 : tier === "zor" ? 2 : 3;
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  for (let attempt = 0; attempt < 60; attempt++) {
    const start = { x: rnd() % gridSize, y: rnd() % gridSize };
    let cur = { ...start };
    const visited = new Set<string>([`${start.x},${start.y}`]);
    const pathDirs: Dir[] = [];
    let ok = true;
    for (let step = 0; step < stepLen; step++) {
      const candidates: { d: Dir; nx: number; ny: number }[] = [];
      for (const d of ALL_DIRS) {
        const nx = cur.x + (d === "RIGHT" ? 1 : d === "LEFT" ? -1 : 0);
        const ny = cur.y + (d === "DOWN" ? 1 : d === "UP" ? -1 : 0);
        const k = `${nx},${ny}`;
        if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize && !visited.has(k)) {
          candidates.push({ d, nx, ny });
        }
      }
      if (candidates.length === 0) {
        ok = false;
        break;
      }
      const chosen = candidates[rnd() % candidates.length];
      pathDirs.push(chosen.d);
      cur = { x: chosen.nx, y: chosen.ny };
      visited.add(`${cur.x},${cur.y}`);
    }
    if (!ok) continue;

    const target = { ...cur };
    if (Math.abs(target.x - start.x) + Math.abs(target.y - start.y) < 2) continue;

    const obstacles: { x: number; y: number }[] = [];
    for (let t = 0; t < 40 && obstacles.length < obsTarget; t++) {
      const ox = rnd() % gridSize;
      const oy = rnd() % gridSize;
      const k = `${ox},${oy}`;
      if (!visited.has(k) && !obstacles.some((o) => o.x === ox && o.y === oy)) {
        obstacles.push({ x: ox, y: oy });
      }
    }

    // Mutate bugCount distinct positions so buggy path is guaranteed different from valid solution
    const buggy = [...pathDirs];
    const indices = Array.from({ length: buggy.length }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = rnd() % (i + 1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    for (let b = 0; b < Math.min(bugCount, indices.length); b++) {
      const pos = indices[b];
      const others = ALL_DIRS.filter((d) => d !== buggy[pos]);
      buggy[pos] = others[rnd() % others.length];
    }

    return {
      id: 10000 + seed,
      title: `Seviye Arenası • ${tName} (${bugCount} Hata) #${seed}`,
      gridSize,
      start,
      target,
      obstacles,
      buggy,
    };
  }

  return { ...BASE_DEBUG_LEVELS[0], id: 10000 + seed, title: `Seviye Arenası • ${tName} #${seed}` };
}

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
  const arena = useGameArena({
    gameKey: "preschool_debug",
    returnPath: "/okul-oncesi?game=debug&arena=1",
    allItems: DEBUG_LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaDebug(tier, seed),
  });
  const level = arena.currentItem;
  const gridSize = level.gridSize ?? 4;
  const [cmds, setCmds] = useState<Dir[]>([...level.buggy]);
  const [robotPos, setRobotPos] = useState(level.start);
  const [status, setStatus] = useState<"idle" | "won" | "fail">("idle");
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setCmds([...level.buggy]);
    setRobotPos(level.start);
    setStatus("idle");
    setRunning(false);
  }, [level.id, arena.mode, arena.tier, arena.infSeed]);

  const load = (nextIdx: number) => {
    arena.selectBasicIdx(nextIdx);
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
      if (nx.x < 0 || nx.x >= gridSize || nx.y < 0 || nx.y >= gridSize || level.obstacles.some((o) => o.x === nx.x && o.y === nx.y)) {
        setStatus("fail");
        setRunning(false);
        return;
      }
      cur = nx;
      setRobotPos(cur);
    }
    if (cur.x === level.target.x && cur.y === level.target.y) {
      setStatus("won");
      arena.handleWin();
    } else {
      setStatus("fail");
    }
    setRunning(false);
  };

  return (
    <div className="rounded-3xl border border-purple-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={load}
          getLabel={(l) => l.title}
          accent="purple"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {level.title}</p>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 items-center">
        <div className="flex justify-center">
          <div className={`grid ${gridSize === 5 ? "grid-cols-5" : "grid-cols-4"} gap-2 sm:gap-2.5 bg-gradient-to-br from-purple-100/90 via-indigo-50 to-sky-100/80 p-3.5 sm:p-4 rounded-3xl border-2 border-purple-200/90 shadow-inner w-full max-w-[360px] sm:max-w-[420px]`}>
            {Array.from({ length: gridSize * gridSize }).map((_, k) => {
              const x = k % gridSize;
              const y = Math.floor(k / gridSize);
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
              onNext={() => arena.handleNext()}
              nextLabel={arena.nextLabel}
            />
          )}
          {status === "fail" && (
            <FeedbackBanner status="wrong" message="Hâlâ yanlış bir ok var, tıklayarak düzelt!" />
          )}
        </div>
      </div>
      </>
      )}
    </div>
  );
}
