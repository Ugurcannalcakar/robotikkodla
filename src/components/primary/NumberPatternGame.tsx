"use client";

import { useEffect, useState } from "react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface NumPuzzle {
  id: number;
  title: string;
  rule: string;
  seq: (number | "?")[];
  options: number[];
  answer: number;
}

const PUZZLES: NumPuzzle[] = [
  { id: 1, title: "1. İkişer Sayma", rule: "Her adımda +2 artıyor", seq: [2, 4, 6, 8, "?"], options: [9, 10, 12], answer: 10 },
  { id: 2, title: "2. Beşer Sayma", rule: "Her adımda +5 artıyor", seq: [5, 10, 15, 20, "?"], options: [22, 25, 30], answer: 25 },
  { id: 3, title: "3. Üçer Sayma", rule: "Her adımda +3 artıyor", seq: [3, 6, 9, 12, "?"], options: [14, 15, 18], answer: 15 },
  { id: 4, title: "4. Geriye Sayma", rule: "Her adımda -2 azalıyor", seq: [20, 18, 16, 14, "?"], options: [10, 12, 13], answer: 12 },
  { id: 5, title: "5. Onar Sayma", rule: "Her adımda +10 artıyor", seq: [10, 20, 30, 40, "?"], options: [45, 50, 60], answer: 50 },
  { id: 6, title: "6. İki Katına Çıkma", rule: "Her sayı ×2 oluyor", seq: [1, 2, 4, 8, "?"], options: [12, 14, 16], answer: 16 },
  { id: 7, title: "7. Dörder Artış", rule: "Her adımda +4 artıyor", seq: [4, 8, 12, 16, "?"], options: [18, 20, 24], answer: 20 },
  { id: 8, title: "8. Tek Sayılar", rule: "Tek sayılar sırayla gidiyor", seq: [1, 3, 5, 7, "?"], options: [8, 9, 11], answer: 9 },
  { id: 9, title: "9. Geriye Üçer", rule: "Her adımda -3 azalıyor", seq: [30, 27, 24, 21, "?"], options: [17, 18, 19], answer: 18 },
  { id: 10, title: "10. Artan Adım", rule: "+1, +2, +3, +4 ekleniyor", seq: [1, 2, 4, 7, "?"], options: [9, 10, 11], answer: 11 },
  { id: 11, title: "11. On Beşer Sayma", rule: "Her adımda +15 artıyor", seq: [15, 30, 45, 60, "?"], options: [70, 75, 80], answer: 75 },
  { id: 12, title: "12. Fibonacci Girişi", rule: "Son iki sayıyı topla!", seq: [1, 1, 2, 3, 5, "?"], options: [7, 8, 9], answer: 8 },
  { id: 13, title: "13. Altışar Artış", rule: "Her adımda +6 artıyor", seq: [6, 12, 18, 24, "?"], options: [28, 30, 32], answer: 30 },
  { id: 14, title: "14. Yedişer Sayma", rule: "Her adımda +7 artıyor", seq: [7, 14, 21, 28, "?"], options: [33, 35, 36], answer: 35 },
  { id: 15, title: "15. Geriye Beşer", rule: "Her adımda -5 azalıyor", seq: [50, 45, 40, 35, "?"], options: [25, 30, 32], answer: 30 },
  { id: 16, title: "16. Sekizer Sayma", rule: "Her adımda +8 artıyor", seq: [8, 16, 24, 32, "?"], options: [38, 40, 42], answer: 40 },
  { id: 17, title: "17. Geriye Onar", rule: "Her adımda -10 azalıyor", seq: [90, 80, 70, 60, "?"], options: [40, 50, 55], answer: 50 },
  { id: 18, title: "18. Üç Katı", rule: "Her sayı ×3 oluyor", seq: [1, 3, 9, 27, "?"], options: [54, 72, 81], answer: 81 },
  { id: 19, title: "19. Çift Sayılar", rule: "Çift sayılar +2 gidiyor", seq: [12, 14, 16, 18, "?"], options: [19, 20, 22], answer: 20 },
  { id: 20, title: "20. Yüzden Geriye", rule: "Her adımda -15 azalıyor", seq: [100, 85, 70, 55, "?"], options: [35, 40, 45], answer: 40 },
  { id: 21, title: "21. Kare Sayılar", rule: "1×1, 2×2, 3×3, 4×4...", seq: [1, 4, 9, 16, "?"], options: [20, 25, 30], answer: 25 },
  { id: 22, title: "22. Dokuzar Artış", rule: "Her adımda +9 artıyor", seq: [9, 18, 27, 36, "?"], options: [42, 45, 48], answer: 45 },
  { id: 23, title: "23. Yirmi Beşer", rule: "Her adımda +25 artıyor", seq: [25, 50, 75, 100, "?"], options: [120, 125, 150], answer: 125 },
  { id: 24, title: "24. Yarıya İnme", rule: "Her adımda ikiye bölünüyor", seq: [64, 32, 16, 8, "?"], options: [2, 4, 6], answer: 4 },
  { id: 25, title: "25. Şampiyon Dizisi", rule: "+2, +4, +6, +8 ekleniyor", seq: [2, 4, 8, 14, "?"], options: [20, 22, 24], answer: 22 },
];

interface NumberPatternGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaNumPuzzle(tier: ArenaTier, seed: number): NumPuzzle {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const variant = rnd() % 3;
  let seq: (number | "?")[] = [];
  let answer = 0;
  let rule = "";

  if (tier === "kolay") {
    if (variant === 0) {
      const step = 2 + (rnd() % 5);
      const start = 1 + (rnd() % 10);
      seq = [start, start + step, start + step * 2, start + step * 3, "?"];
      answer = start + step * 4;
      rule = `Her adımda +${step} artıyor`;
    } else if (variant === 1) {
      const step = 2 + (rnd() % 4);
      const start = 20 + (rnd() % 20);
      seq = [start, start - step, start - step * 2, start - step * 3, "?"];
      answer = start - step * 4;
      rule = `Her adımda -${step} azalıyor`;
    } else {
      const step = [5, 10][rnd() % 2];
      const start = step * (1 + (rnd() % 5));
      seq = [start, start + step, start + step * 2, start + step * 3, "?"];
      answer = start + step * 4;
      rule = `Her adımda +${step} artıyor`;
    }
  } else if (tier === "orta") {
    if (variant === 0) {
      const step = 6 + (rnd() % 9);
      const start = 50 + (rnd() % 45);
      seq = [start, start - step, start - step * 2, start - step * 3, "?"];
      answer = start - step * 4;
      rule = `Her adımda -${step} azalıyor`;
    } else if (variant === 1) {
      const start = 1 + (rnd() % 4);
      seq = [start, start * 2, start * 4, start * 8, "?"];
      answer = start * 16;
      rule = "Her sayı bir öncekinin 2 katı (×2)";
    } else {
      const end = 2 + (rnd() % 4);
      seq = [end * 16, end * 8, end * 4, end * 2, "?"];
      answer = end;
      rule = "Her adımda yarıya iniyor (÷2)";
    }
  } else if (tier === "zor") {
    if (variant === 0) {
      const base = 1 + (rnd() % 8);
      const d0 = 2 + (rnd() % 3);
      const a1 = base;
      const a2 = a1 + d0;
      const a3 = a2 + d0 + 1;
      const a4 = a3 + d0 + 2;
      answer = a4 + d0 + 3;
      seq = [a1, a2, a3, a4, "?"];
      rule = `Artış her adımda +1 büyüyor (+${d0}, +${d0 + 1}, +${d0 + 2}, +${d0 + 3})`;
    } else if (variant === 1) {
      const a = 4 + (rnd() % 5);
      const b = 1 + (rnd() % 3);
      const start = 5 + (rnd() % 12);
      seq = [start, start + a, start + a - b, start + 2 * a - b, "?"];
      answer = start + 2 * a - 2 * b;
      rule = `Sırayla +${a} ve -${b} uygulanıyor`;
    } else {
      const start = 1 + (rnd() % 3);
      seq = [start, start * 3, start * 9, start * 27, "?"];
      answer = start * 81;
      rule = "Her sayı bir öncekinin 3 katı (×3)";
    }
  } else {
    if (variant === 0) {
      const a1 = 1 + (rnd() % 5);
      const a2 = a1 + 1 + (rnd() % 5);
      const a3 = a1 + a2;
      const a4 = a2 + a3;
      answer = a3 + a4;
      seq = [a1, a2, a3, a4, "?"];
      rule = "Son iki sayının toplamı sıradaki sayıyı verir (Fibonacci)";
    } else if (variant === 1) {
      const offset = rnd() % 5;
      const startN = 1 + (rnd() % 3);
      seq = [0, 1, 2, 3].map((k) => (startN + k) * (startN + k) + offset);
      seq.push("?");
      answer = (startN + 4) * (startN + 4) + offset;
      rule = offset === 0 ? "Ardışık tam kare sayılar (n²)" : `Ardışık kare sayılara +${offset} ekleniyor (n² + ${offset})`;
    } else {
      const start = 2 + (rnd() % 4);
      const add = 1 + (rnd() % 3);
      const a1 = start;
      const a2 = a1 * 2 + add;
      const a3 = a2 * 2 + add;
      const a4 = a3 * 2 + add;
      answer = a4 * 2 + add;
      seq = [a1, a2, a3, a4, "?"];
      rule = `Her adımda ×2 + ${add} uygulanıyor`;
    }
  }

  const optCount = tier === "zor" || tier === "ultra" ? 4 : 3;
  const set = new Set<number>([answer]);
  let guard = 0;
  while (set.size < optCount && guard < 50) {
    guard++;
    const spread = tier === "kolay" ? 4 : tier === "orta" ? 7 : 12;
    const delta = 1 + (rnd() % spread);
    const cand = rnd() % 2 === 0 ? answer + delta : Math.max(1, answer - delta);
    if (cand !== answer) set.add(cand);
  }
  const options = Array.from(set);
  for (let i = options.length - 1; i > 0; i--) {
    const j = rnd() % (i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }

  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `Seviye Arenası • ${tName} #${seed}`,
    rule,
    seq,
    options,
    answer,
  };
}

export function NumberPatternGame({ solvedIds = [], onSolve }: NumberPatternGameProps) {
  const arena = useGameArena({
    gameKey: "primary_numbers",
    returnPath: "/ilkokul?game=numbers&arena=1",
    allItems: PUZZLES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaNumPuzzle(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [showHint, setShowHint] = useState(false);
  const puzzle = arena.currentItem;
  const displayOptions =
    arena.mode === "infinite"
      ? puzzle.options
      : puzzle.options.map((_, o) => puzzle.options[(puzzle.id * 2 + o) % puzzle.options.length]);
  const hideRuleByDefault = arena.mode === "infinite" && (arena.tier === "zor" || arena.tier === "ultra");

  useEffect(() => {
    setStatus("idle");
    setPickedOpt(null);
    setShowHint(false);
  }, [puzzle.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (val: number) => {
    setPickedOpt(val);
    if (val === puzzle.answer) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-indigo-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={(i) => {
            if (arena.selectBasicIdx(i)) {
              setStatus("idle");
              setPickedOpt(null);
            }
          }}
          getLabel={(p) => p.title}
          accent="indigo"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {puzzle.title}</p>
      )}

      {hideRuleByDefault && !showHint && status !== "right" ? (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
          >
            Kuralı Kendin Bul (İpucu İste)
          </button>
        </div>
      ) : (
        <p className="text-center text-sm font-bold text-indigo-800">İpucu: {puzzle.rule}</p>
      )}

      <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-6">
        {puzzle.seq.map((item, i) => (
          <div
            key={i}
            className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl text-2xl sm:text-3xl font-extrabold ${
              item === "?"
                ? "border-4 border-dashed border-indigo-400 bg-indigo-50 text-indigo-700"
                : "border-2 border-slate-200 bg-white text-slate-900"
            }`}
          >
            {item === "?" && status === "right" ? puzzle.answer : item}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {displayOptions.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className={`relative flex h-20 w-28 items-center justify-center rounded-2xl border-4 text-2xl font-extrabold active:scale-95 transition shadow-sm ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50"
              }`}
            >
              {opt}
              {isRight && <span className="ml-1.5 text-lg">✓</span>}
              {isWrong && <span className="ml-1.5 text-lg">✗</span>}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Kuralı çözdün!"
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedOpt(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message={`Yanlış! İpucu: ${puzzle.rule}`} />}
      </>
      )}
    </div>
  );
}
