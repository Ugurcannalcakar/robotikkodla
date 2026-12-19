"use client";

import { useEffect, useState } from "react";
import { Crosshair } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface CoordLevel {
  id: number;
  title: string;
  x: number;
  y: number;
  emoji: string;
  gridSize?: number;
  prompt?: string;
}

const COORD_LEVELS: CoordLevel[] = [
  { id: 1, title: "1. İlk Robot", x: 0, y: 0, emoji: "🤖" },
  { id: 2, title: "2. Yıldız", x: 2, y: 1, emoji: "⭐" },
  { id: 3, title: "3. Roket", x: 4, y: 2, emoji: "🚀" },
  { id: 4, title: "4. Elmas", x: 1, y: 3, emoji: "💎" },
  { id: 5, title: "5. Hazine", x: 3, y: 4, emoji: "🏆" },
  { id: 6, title: "6. Anahtar", x: 4, y: 0, emoji: "🔑" },
  { id: 7, title: "7. Kupa", x: 0, y: 4, emoji: "🥇" },
  { id: 8, title: "8. Pil", x: 3, y: 1, emoji: "🔋" },
  { id: 9, title: "9. Gezegen", x: 1, y: 4, emoji: "🪐" },
  { id: 10, title: "10. Hedef Tahtası", x: 4, y: 4, emoji: "🎯" },
  { id: 11, title: "11. Güneş", x: 2, y: 0, emoji: "☀️" },
  { id: 12, title: "12. Ay", x: 0, y: 2, emoji: "🌙" },
  { id: 13, title: "13. Merkez Üs", x: 2, y: 2, emoji: "🏠" },
  { id: 14, title: "14. Şimşek", x: 3, y: 0, emoji: "⚡" },
  { id: 15, title: "15. Işık", x: 1, y: 1, emoji: "💡" },
  { id: 16, title: "16. Hoparlör", x: 4, y: 1, emoji: "🔊" },
  { id: 17, title: "17. Çark", x: 0, y: 1, emoji: "⚙️" },
  { id: 18, title: "18. Bilgisayar", x: 2, y: 3, emoji: "💻" },
  { id: 19, title: "19. Mıknatıs", x: 3, y: 2, emoji: "🧲" },
  { id: 20, title: "20. Dron", x: 1, y: 2, emoji: "🚁" },
  { id: 21, title: "21. Kamera", x: 4, y: 3, emoji: "📷" },
  { id: 22, title: "22. Pusula", x: 0, y: 3, emoji: "🧭" },
  { id: 23, title: "23. Kalkan", x: 3, y: 3, emoji: "🛡️" },
  { id: 24, title: "24. Kitap", x: 1, y: 0, emoji: "📚" },
  { id: 25, title: "25. Altın Bayrak", x: 2, y: 4, emoji: "🏁" },
];

interface CoordinateGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaCoord(tier: ArenaTier, seed: number): CoordLevel {
  const icons = ["🤖", "⭐", "🚀", "💎", "🏆", "🔑", "🔋", "🎯", "⚡", "💡", "🛰️", "🧭"];
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const gridSize = tier === "kolay" ? 4 : tier === "orta" ? 5 : tier === "zor" ? 6 : 7;
  const x = rnd() % gridSize;
  const y = rnd() % gridSize;
  const emoji = icons[rnd() % icons.length];
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  if (tier === "zor") {
    const sx = rnd() % gridSize;
    const sy = rnd() % gridSize;
    const dx = x - sx;
    const dy = y - sy;
    const dxTxt = dx === 0 ? "yatayda sabit kal" : dx > 0 ? `${dx} sağa` : `${Math.abs(dx)} sola`;
    const dyTxt = dy === 0 ? "dikeyde sabit kal" : dy > 0 ? `${dy} yukarı` : `${Math.abs(dy)} aşağı`;
    return {
      id: 10000 + seed,
      title: `Seviye Arenası • ${tName} (${gridSize}×${gridSize}) #${seed}`,
      x,
      y,
      emoji,
      gridSize,
      prompt: `(${sx}, ${sy}) noktasından ${dxTxt}, ${dyTxt} git!`,
    };
  }

  if (tier === "ultra") {
    const ax = rnd() % (x + 1);
    const bx = x - ax;
    const ay = y + (1 + (rnd() % 3));
    const by = ay - y;
    return {
      id: 10000 + seed,
      title: `Seviye Arenası • ${tName} (${gridSize}×${gridSize}) #${seed}`,
      x,
      y,
      emoji,
      gridSize,
      prompt: `x = ${ax} + ${bx}, y = ${ay} − ${by} koordinatını bul!`,
    };
  }

  return {
    id: 10000 + seed,
    title: `Seviye Arenası • ${tName} (${gridSize}×${gridSize}) #${seed}`,
    x,
    y,
    emoji,
    gridSize,
  };
}

export function CoordinateGame({ solvedIds = [], onSolve }: CoordinateGameProps) {
  const arena = useGameArena({
    gameKey: "primary_coord",
    returnPath: "/ilkokul?game=coord&arena=1",
    allItems: COORD_LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaCoord(tier, seed),
  });
  const level = arena.currentItem;
  const gridSize = level.gridSize ?? 5;
  const rows = Array.from({ length: gridSize }, (_, i) => gridSize - 1 - i);
  const cols = Array.from({ length: gridSize }, (_, i) => i);
  const gridColsClass =
    gridSize === 4 ? "grid-cols-4" : gridSize === 6 ? "grid-cols-6" : gridSize === 7 ? "grid-cols-7" : "grid-cols-5";
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");

  useEffect(() => {
    setStatus("idle");
  }, [level.id, arena.mode, arena.tier, arena.infSeed]);

  const loadLevel = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setStatus("idle");
    }
  };

  const clickCell = (cx: number, cy: number) => {
    if (cx === level.x && cy === level.y) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-sky-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={loadLevel}
          getLabel={(l) => l.title}
          accent="sky"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {level.title}</p>
      )}

      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800">
          <Crosshair className="h-3.5 w-3.5" /> Koordinat Avı (Scratch x, y Temeli)
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 text-lg sm:text-xl font-extrabold text-slate-900">
          <span className="inline-flex items-center justify-center text-3xl">
            <GameToken value={level.emoji} className="h-9 w-9" />
          </span>
          {level.prompt ? (
            <span className="rounded-xl bg-sky-100 px-3 py-1 font-mono text-sm sm:text-base text-sky-900">{level.prompt}</span>
          ) : (
            <>
              <span>hedefini bul:</span>
              <span className="rounded-xl bg-sky-100 px-2.5 py-0.5 font-mono text-sky-800">(x: {level.x}, y: {level.y})</span>
            </>
          )}
        </div>
      </div>

      <div className={`${gridSize >= 6 ? "max-w-[420px]" : "max-w-[350px]"} mx-auto space-y-1.5 rounded-3xl border-2 border-sky-100 bg-sky-50/60 p-3.5 shadow-inner`}>
        {rows.map((y) => (
          <div key={y} className="flex items-center gap-1.5">
            <span className="w-5 text-right text-xs font-mono font-extrabold text-sky-700">{y}</span>
            <div className={`grid ${gridColsClass} gap-1.5 flex-1`}>
              {cols.map((x) => {
                const found = status === "right" && x === level.x && y === level.y;
                return (
                  <button
                    key={x}
                    onClick={() => clickCell(x, y)}
                    className={`flex aspect-square items-center justify-center rounded-xl border-2 text-2xl transition p-1 ${
                      found
                        ? "border-emerald-500 bg-emerald-100 scale-105 shadow-sm"
                        : "border-slate-200/90 bg-white shadow-[inset_0_-2px_0_rgba(15,23,42,0.05)] hover:border-sky-400 hover:bg-sky-50 active:translate-y-0.5"
                    }`}
                  >
                    {found ? <GameToken value={level.emoji} className="h-8 w-8" /> : ""}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        <div className="flex items-center gap-1.5 pt-1">
          <span className="w-5" />
          <div className={`grid ${gridColsClass} gap-1.5 flex-1 text-center text-xs font-mono font-extrabold text-sky-700`}>
            {cols.map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Tam isabet! Hedef (x: ${level.x}, y: ${level.y}) noktasında!`}
          onNext={() => arena.handleNext(() => setStatus("idle"))}
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && (
        <FeedbackBanner
          status="wrong"
          message={`Yanlış kare! Önce yatayda (x=${level.x}), sonra dikeyde (y=${level.y}) bak.`}
        />
      )}
      </>
      )}
    </div>
  );
}
