"use client";

import { useState } from "react";
import { CheckCircle2, Play, Volume2 } from "lucide-react";
import { playTone, unlockMobileAudio } from "@/lib/preschoolAudio";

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

export function SimonRobotGame({ solvedIds = [], onSolve }: SimonRobotGameProps) {
  const [idx, setIdx] = useState(0);
  const level = LEVELS[idx];
  const [playing, setPlaying] = useState(false);
  const [lit, setLit] = useState<ColorId | null>(null);
  const [userSeq, setUserSeq] = useState<ColorId[]>([]);
  const [status, setStatus] = useState<"idle" | "won" | "wrong">("idle");

  const playSequence = async (targetSeq: ColorId[] = level.seq) => {
    unlockMobileAudio();
    setPlaying(true);
    setUserSeq([]);
    setStatus("idle");
    for (const c of targetSeq) {
      const def = COLORS.find((x) => x.id === c)!;
      setLit(c);
      playTone(def.freq, 260, 0.12);
      await new Promise((r) => setTimeout(r, 520));
      setLit(null);
      await new Promise((r) => setTimeout(r, 200));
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
      onSolve?.(level.id);
    }
  };

  return (
    <div className="rounded-3xl border border-orange-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {LEVELS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => {
                setIdx(i);
                setUserSeq([]);
                setStatus("idle");
              }}
              className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-orange-500 bg-orange-100 text-orange-950"
                  : solvedIds.includes(l.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(l.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {l.id}
            </button>
          ))}
        </div>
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
          {idx < LEVELS.length - 1 && (
            <button
              onClick={() => {
                setIdx(idx + 1);
                setUserSeq([]);
                setStatus("idle");
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
            >
              Sonraki →
            </button>
          )}
        </div>
      )}
      {status === "wrong" && (
        <p className="text-center text-sm font-bold text-rose-600">
          Yanlış renk! &quot;Sırayı Çal&quot;a basıp tekrar dene.
        </p>
      )}
    </div>
  );
}
