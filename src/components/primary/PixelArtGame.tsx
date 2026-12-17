"use client";

import { useEffect, useState } from "react";
import { Grid3x3 } from "lucide-react";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface PixelLevel {
  id: number;
  title: string;
  target: string; // 16 chars of '0' or '1' (4x4 grid)
}

const LEVELS: PixelLevel[] = [
  { id: 1, title: "1. Üst Satır", target: "1111000000000000" },
  { id: 2, title: "2. Sol Sütun", target: "1000100010001000" },
  { id: 3, title: "3. Köşegen", target: "1000010000100001" },
  { id: 4, title: "4. Ters Köşegen", target: "0001001001001000" },
  { id: 5, title: "5. Artı (+)", target: "0100111101000100" },
  { id: 6, title: "6. Çarpı (X)", target: "1001011001101001" },
  { id: 7, title: "7. Küçük Kare", target: "0000011001100000" },
  { id: 8, title: "8. Çerçeve", target: "1111100110011111" },
  { id: 9, title: "9. L Harfi", target: "1000100010001111" },
  { id: 10, title: "10. T Harfi", target: "1111010001000100" },
  { id: 11, title: "11. U Harfi", target: "1001100110011111" },
  { id: 12, title: "12. H Harfi", target: "1001111110011001" },
  { id: 13, title: "13. C Harfi", target: "1111100010001111" },
  { id: 14, title: "14. F Harfi", target: "1111100011101000" },
  { id: 15, title: "15. E Harfi", target: "1111100011101111" },
  { id: 16, title: "16. Dama", target: "1010010110100101" },
  { id: 17, title: "17. Merdiven", target: "1000110011101111" },
  { id: 18, title: "18. Üçgen", target: "0100011011110000" },
  { id: 19, title: "19. Gülen Yüz", target: "0101000010010110" },
  { id: 20, title: "20. Ev Çatısı", target: "0110111110011111" },
  { id: 21, title: "21. Ok Yukarı", target: "0110111101100110" },
  { id: 22, title: "22. İki Çizgi", target: "1111000011110000" },
  { id: 23, title: "23. Orta Çizgi", target: "0110011001100110" },
  { id: 24, title: "24. Köşeler", target: "1001000000001001" },
  { id: 25, title: "25. Robot Yüzü", target: "1111101011110110" },
];

interface PixelArtGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaPixel(tier: ArenaTier, seed: number): PixelLevel {
  const count = tier === "kolay" ? 4 : tier === "orta" ? 6 : tier === "zor" ? 8 : 10;
  let s = (seed * 1664525 + tier.charCodeAt(0) * 1013904223) >>> 0;
  const cells = Array(16).fill("0");
  let placed = 0;
  while (placed < count) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const pos = s % 16;
    if (cells[pos] === "0") {
      cells[pos] = "1";
      placed++;
    }
  }
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return { id: 10000 + seed, title: `Seviye Arenası • ${tName} #${seed}`, target: cells.join("") };
}

export function PixelArtGame({ solvedIds = [], onSolve }: PixelArtGameProps) {
  const arena = useGameArena({
    gameKey: "primary_pixel",
    returnPath: "/ilkokul?game=pixel&arena=1",
    allItems: LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaPixel(tier, seed),
  });
  const [grid, setGrid] = useState<string>("0000000000000000");
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const level = arena.currentItem;

  useEffect(() => {
    setGrid("0000000000000000");
    setStatus("idle");
  }, [level.id, arena.mode, arena.tier, arena.infSeed]);

  const load = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setGrid("0000000000000000");
      setStatus("idle");
    }
  };

  const toggle = (k: number) => {
    const arr = grid.split("");
    arr[k] = arr[k] === "1" ? "0" : "1";
    const next = arr.join("");
    setGrid(next);
    if (next === level.target) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("idle");
    }
  };

  return (
    <div className="rounded-3xl border border-pink-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
          accent="rose"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {level.title}</p>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
        {/* Target Preview */}
        <div className="flex flex-col items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
            <Grid3x3 className="h-4 w-4 text-pink-600" /> Hedef Desen ({level.title})
          </span>
          <div className="grid grid-cols-4 gap-1 bg-slate-100 p-2 rounded-xl border border-slate-200">
            {level.target.split("").map((ch, k) => (
              <div key={k} className={`h-9 w-9 rounded-md ${ch === "1" ? "bg-pink-600" : "bg-white border border-slate-200"}`} />
            ))}
          </div>
        </div>

        {/* Editable Grid */}
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-bold text-indigo-700">Senin Çizimin (1 / 0)</span>
          <div className="grid grid-cols-4 gap-1.5 bg-slate-900 p-3 rounded-2xl">
            {grid.split("").map((ch, k) => (
              <button
                key={k}
                onClick={() => toggle(k)}
                className={`h-14 w-14 rounded-lg font-mono text-sm font-extrabold transition active:scale-95 ${
                  ch === "1" ? "bg-pink-500 text-white shadow" : "bg-slate-800 text-slate-500 hover:bg-slate-700"
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>
      </div>

      {status === "right" && (
        <div className="flex items-center justify-center gap-3 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-800">
          <span>🎉 Harika! Pikselleri birebir kodladın!</span>
          <button
            onClick={() =>
              arena.handleNext(() => {
                setGrid("0000000000000000");
                setStatus("idle");
              })
            }
            className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
          >
            {arena.nextLabel}
          </button>
        </div>
      )}
      </>
      )}
    </div>
  );
}
