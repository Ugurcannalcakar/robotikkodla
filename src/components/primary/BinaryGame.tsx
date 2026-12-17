"use client";

import { useEffect, useState } from "react";
import { Lightbulb } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

const WEIGHTS = [16, 8, 4, 2, 1];
const TARGETS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  21, 24, 25, 27, 31,
];

const TARGET_ITEMS = TARGETS.map((val, i) => ({ id: i + 1, val }));

function generateArenaBinary(tier: ArenaTier, seed: number): { id: number; val: number } {
  const [min, max] =
    tier === "kolay" ? [1, 10] : tier === "orta" ? [11, 18] : tier === "zor" ? [19, 25] : [26, 31];
  const hash = Math.abs((seed * 2654435761) >>> 0);
  return { id: 10000 + seed, val: min + (hash % (max - min + 1)) };
}

interface BinaryGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function BinaryGame({ solvedIds = [], onSolve }: BinaryGameProps) {
  const arena = useGameArena({
    gameKey: "primary_binary",
    returnPath: "/ilkokul?game=binary&arena=1",
    allItems: TARGET_ITEMS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaBinary(tier, seed),
  });
  const [bits, setBits] = useState<number[]>([0, 0, 0, 0, 0]);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");

  const target = arena.currentItem.val;
  const currentSum = bits.reduce((acc, b, i) => acc + b * WEIGHTS[i], 0);

  useEffect(() => {
    setBits([0, 0, 0, 0, 0]);
    setStatus("idle");
  }, [arena.currentItem.id, arena.mode, arena.tier, arena.infSeed]);

  const loadLevel = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setBits([0, 0, 0, 0, 0]);
      setStatus("idle");
    }
  };

  const toggleBit = (i: number) => {
    const next = [...bits];
    next[i] = next[i] === 0 ? 1 : 0;
    setBits(next);
    setStatus("idle");
  };

  const check = () => {
    if (currentSum === target) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-violet-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
          getLabel={(item) => `${item.id}. (${item.val})`}
          accent="purple"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası • İkili Kod #{arena.infSeed}</p>
      )}

      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-slate-600">
          Bilgisayarlar sadece <strong className="text-violet-700">0</strong> ve <strong className="text-violet-700">1</strong> kullanır! Ampulleri yakarak toplamı bul:
        </p>
        <p className="text-3xl font-extrabold text-violet-700">Hedef Sayı: {target}</p>
      </div>

      <div className="grid grid-cols-5 gap-2 sm:gap-3 max-w-lg mx-auto">
        {WEIGHTS.map((w, i) => {
          const on = bits[i] === 1;
          return (
            <button
              key={w}
              onClick={() => toggleBit(i)}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-3 sm:p-4 transition active:translate-y-0.5 active:border-b-2 ${
                on
                  ? "border-amber-500 bg-amber-100 text-amber-950 shadow-md"
                  : "border-slate-300 bg-slate-100 text-slate-500 hover:bg-slate-200/70"
              }`}
            >
              <Lightbulb className={`h-7 w-7 mb-1 transition ${on ? "text-amber-500 fill-amber-400 scale-110" : "text-slate-400"}`} />
              <span className="text-xl sm:text-2xl font-mono font-extrabold">{bits[i]}</span>
              <span className="text-[11px] font-bold mt-1">+{w}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm font-bold text-slate-700">
          Şu anki toplam: <span className="font-mono text-lg text-indigo-700">{currentSum}</span>{" "}
          <span className="text-xs text-slate-400">({bits.join("")})</span>
        </p>
        <button
          onClick={check}
          className="rounded-2xl border-b-4 border-violet-800 bg-violet-600 px-7 py-2.5 text-sm font-extrabold text-white hover:bg-violet-500 active:translate-y-0.5 active:border-b-0 transition"
        >
          Kontrol Et
        </button>
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Harika! ${target} sayısının ikili kodu: ${bits.join("")}`}
          onNext={() =>
            arena.handleNext(() => {
              setBits([0, 0, 0, 0, 0]);
              setStatus("idle");
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && (
        <FeedbackBanner status="wrong" message={`Toplam ${currentSum} oldu, hedefimiz ${target}. Tekrar dene!`} />
      )}
      </>
      )}
    </div>
  );
}
