"use client";

import { useEffect, useState } from "react";
import { Play, Volume2 } from "lucide-react";
import { playTone, unlockMobileAudio } from "@/lib/preschoolAudio";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type ColorId = "red" | "blue" | "green" | "yellow";

const COLORS: { id: ColorId; label: string; bg: string; active: string; freq: number }[] = [
  { id: "red", label: "Kırmızı", bg: "bg-rose-500", active: "ring-8 ring-rose-200 scale-105", freq: 330 },
  { id: "blue", label: "Mavi", bg: "bg-blue-500", active: "ring-8 ring-blue-200 scale-105", freq: 392 },
  { id: "green", label: "Yeşil", bg: "bg-emerald-500", active: "ring-8 ring-emerald-200 scale-105", freq: 440 },
  { id: "yellow", label: "Sarı", bg: "bg-amber-400", active: "ring-8 ring-amber-200 scale-105", freq: 523 },
];

const COLOR_IDS: ColorId[] = ["red", "blue", "green", "yellow"];

const LEVELS: { id: number; title: string; seq: ColorId[] }[] = Array.from({ length: 25 }, (_, i) => {
  const id = i + 1;
  const len = i < 5 ? 2 : i < 10 ? 3 : i < 15 ? 4 : i < 20 ? 5 : 6;
  const seq: ColorId[] = Array.from({ length: len }, (_, k) => COLOR_IDS[(i * 3 + k * 2 + (k % 3)) % 4]);
  return { id, title: `${id}. Bölüm (${len} Renk)`, seq };
});

interface SimonRobotGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaSimon(tier: ArenaTier, seed: number): { id: number; title: string; seq: ColorId[]; speedMs?: number } {
  const len = tier === "kolay" ? 3 : tier === "orta" ? 4 : tier === "zor" ? 6 : 8;
  const speedMs = tier === "kolay" ? 540 : tier === "orta" ? 440 : tier === "zor" ? 360 : 290;
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const seq: ColorId[] = [];
  for (let i = 0; i < len; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    let next = COLOR_IDS[s % COLOR_IDS.length];
    // Avoid boring 3-in-a-row identical colors
    if (i >= 2 && seq[i - 1] === next && seq[i - 2] === next) {
      next = COLOR_IDS[(s + 1) % COLOR_IDS.length];
    }
    seq.push(next);
  }
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return { id: 10000 + seed, title: `Seviye Arenası • ${tName} (${len} Renk)`, seq, speedMs };
}

export function SimonRobotGame({ solvedIds = [], onSolve }: SimonRobotGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_simon",
    returnPath: "/okul-oncesi?game=simon&arena=1",
    allItems: LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaSimon(tier, seed),
  });
  const level = arena.currentItem;
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState<ColorId | null>(null);
  const [userSeq, setUserSeq] = useState<ColorId[]>([]);
  const [status, setStatus] = useState<"idle" | "won" | "wrong">("idle");

  useEffect(() => {
    setUserSeq([]);
    setStatus("idle");
  }, [level.id, arena.mode, arena.tier, arena.infSeed]);

  const playSequence = async (targetSeq: ColorId[] = level.seq) => {
    unlockMobileAudio();
    setPlaying(true);
    setUserSeq([]);
    setStatus("idle");
    const stepDelay = ("speedMs" in level && typeof level.speedMs === "number") ? level.speedMs : 520;
    for (const c of targetSeq) {
      const def = COLORS.find((x) => x.id === c)!;
      setLit(c);
      playTone(def.freq, Math.min(260, stepDelay - 60), 0.12);
      await new Promise((r) => setTimeout(r, stepDelay));
      setLit(null);
      await new Promise((r) => setTimeout(r, Math.round(stepDelay * 0.35)));
    }
    setPlaying(false);
  };

  const tap = (c: ColorId) => {
    if (playing || status === "won") return;
    unlockMobileAudio();
    const def = COLORS.find((x) => x.id === c)!;
    setLit(c);
    playTone(def.freq, 220, 0.12);
    setTimeout(() => setLit(null), 220);

    const next = [...userSeq, c];
    const expected = level.seq[userSeq.length];
    if (c !== expected) {
      setStatus("wrong");
      setUserSeq([]);
      return;
    }

    setUserSeq(next);
    if (next.length === level.seq.length) {
      setStatus("won");
      arena.handleWin();
    }
  };

  return (
    <div className="rounded-3xl border border-orange-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={(i) => {
              if (arena.selectBasicIdx(i)) {
                setUserSeq([]);
                setStatus("idle");
              }
            }}
            accent="orange"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ {level.title}</span>
        )}
        <button
          onClick={() => playSequence()}
          disabled={playing}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-50"
        >
          {playing ? <Volume2 className="h-4 w-4 animate-pulse" /> : <Play className="h-4 w-4 fill-white" />}
          {playing ? "Dinle..." : "Sırayı Çal"}
        </button>
      </div>

      <p className="text-center text-sm font-bold text-slate-700">
        {level.title} — Önce <span className="text-orange-600">&quot;Sırayı Çal&quot;</span>a bas! ({userSeq.length}/{level.seq.length})
      </p>

      <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
        {COLORS.map((c) => (
          <button
            key={c.id}
            onClick={() => tap(c.id)}
            disabled={playing}
            className={`flex h-28 sm:h-32 items-center justify-center rounded-3xl text-white font-extrabold text-lg shadow-md transition-all ${c.bg} ${
              lit === c.id ? c.active : "opacity-85 hover:opacity-100"
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {status === "won" && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
          <span>🎉 Harika! Tüm renkleri doğru tekrarladın!</span>
          <button
            onClick={() =>
              arena.handleNext(() => {
                setUserSeq([]);
                setStatus("idle");
              })
            }
            className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
          >
            {arena.nextLabel}
          </button>
        </div>
      )}
      {status === "wrong" && (
        <p className="text-center text-sm font-bold text-rose-600">
          Yanlış renk! &quot;Sırayı Çal&quot;a basıp tekrar dene.
        </p>
      )}
      </>
      )}
    </div>
  );
}
