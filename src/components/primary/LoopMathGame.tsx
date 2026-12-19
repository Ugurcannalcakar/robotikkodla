"use client";

import { useEffect, useState } from "react";
import { Repeat } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface LoopPuzzle {
  id: number;
  title: string;
  code: string;
  question: string;
  options: number[];
  answer: number;
}

const PUZZLES: LoopPuzzle[] = [
  { id: 1, title: "1. İlk Döngü", code: "TEKRARLA 3 KEZ:\n  2 adım ileri git", question: "Robot toplam kaç adım ileri gitti?", options: [5, 6, 8], answer: 6 },
  { id: 2, title: "2. Yıldız Topla", code: "TEKRARLA 4 KEZ:\n  2 yıldız topla", question: "Toplam kaç yıldız toplandı?", options: [6, 8, 10], answer: 8 },
  { id: 3, title: "3. Puan Artışı", code: "puan = 0\nTEKRARLA 5 KEZ:\n  puan + 3", question: "Oyun sonunda puan kaç olur?", options: [12, 15, 18], answer: 15 },
  { id: 4, title: "4. İleri ve Geri", code: "TEKRARLA 2 KEZ:\n  4 ileri, 1 geri", question: "Robot baştan kaç adım ilerledi?", options: [5, 6, 8], answer: 6 },
  { id: 5, title: "5. LED Sayacı", code: "TEKRARLA 6 KEZ:\n  LED'i 1 kez yak-söndür", question: "LED toplam kaç kez yandı?", options: [5, 6, 12], answer: 6 },
  { id: 6, title: "6. Elma Sepeti", code: "sepet = 2\nTEKRARLA 3 KEZ:\n  sepete 4 elma ekle", question: "Sepette toplam kaç elma olur?", options: [12, 14, 16], answer: 14 },
  { id: 7, title: "7. Geri Sayım", code: "sayac = 20\nTEKRARLA 4 KEZ:\n  sayac - 3", question: "Sayacın son değeri kaç olur?", options: [6, 8, 10], answer: 8 },
  { id: 8, title: "8. Kare Çizimi", code: "TEKRARLA 4 KEZ:\n  5 cm çiz, 90° dön", question: "Toplam kaç cm çizgi çizildi?", options: [16, 20, 24], answer: 20 },
  { id: 9, title: "9. Zıplayan Robot", code: "TEKRARLA 7 KEZ:\n  2 kez zıpla", question: "Robot toplam kaç kez zıpladı?", options: [12, 14, 16], answer: 14 },
  { id: 10, title: "10. Pil Şarjı", code: "pil = 10\nTEKRARLA 5 KEZ:\n  pil + 10", question: "Robotun pili yüzde kaç olur?", options: [50, 60, 70], answer: 60 },
  { id: 11, title: "11. Çift Bip", code: "TEKRARLA 3 KEZ:\n  3 kez bip çal", question: "Hoparlör kaç kez bipledi?", options: [6, 9, 12], answer: 9 },
  { id: 12, title: "12. Üçgen Çiz", code: "TEKRARLA 3 KEZ:\n  6 cm çiz, 120° dön", question: "Toplam çevre kaç cm olur?", options: [15, 18, 21], answer: 18 },
  { id: 13, title: "13. Elmas Kaybı", code: "elmas = 15\nTEKRARLA 3 KEZ:\n  2 elmas harca", question: "Geriye kaç elmas kalır?", options: [6, 9, 12], answer: 9 },
  { id: 14, title: "14. Altıgen", code: "TEKRARLA 6 KEZ:\n  3 cm çiz", question: "Altıgenin çevresi kaç cm?", options: [12, 18, 24], answer: 18 },
  { id: 15, title: "15. Hızlı Koşu", code: "TEKRARLA 4 KEZ:\n  5 adım ileri, 2 geri", question: "Robot kaç adım ilerlemiş olur?", options: [10, 12, 14], answer: 12 },
  { id: 16, title: "16. Süre Hesabı", code: "TEKRARLA 5 KEZ:\n  2 saniye bekle", question: "Toplam kaç saniye beklenir?", options: [8, 10, 12], answer: 10 },
  { id: 17, title: "17. İkişer Artış", code: "sayi = 1\nTEKRARLA 4 KEZ:\n  sayi + 2", question: "Sayı en son kaç olur?", options: [7, 9, 11], answer: 9 },
  { id: 18, title: "18. Çiçek Sulama", code: "TEKRARLA 8 KEZ:\n  2 damla su ver", question: "Toplam kaç damla su verildi?", options: [14, 16, 18], answer: 16 },
  { id: 19, title: "19. Skor Bonusu", code: "skor = 5\nTEKRARLA 3 KEZ:\n  skor + 5", question: "Skor en son kaç olur?", options: [15, 20, 25], answer: 20 },
  { id: 20, title: "20. Geri Gidiş", code: "konum = 30\nTEKRARLA 5 KEZ:\n  konum - 4", question: "Son konum kaç olur?", options: [8, 10, 12], answer: 10 },
  { id: 21, title: "21. İki Katı", code: "x = 1\nTEKRARLA 3 KEZ:\n  x = x × 2", question: "x değeri en son kaç olur?", options: [6, 8, 12], answer: 8 },
  { id: 22, title: "22. Beşgen Çiz", code: "TEKRARLA 5 KEZ:\n  4 cm çiz", question: "Toplam çizgi uzunluğu kaç cm?", options: [16, 20, 25], answer: 20 },
  { id: 23, title: "23. Kutu Taşıma", code: "TEKRARLA 6 KEZ:\n  3 kutu taşı", question: "Toplam kaç kutu taşındı?", options: [15, 18, 21], answer: 18 },
  { id: 24, title: "24. Çift Dönüş", code: "TEKRARLA 4 KEZ:\n  1 kez zıpla, 2 kez alkışla", question: "Toplam kaç kez alkışlandı?", options: [4, 8, 12], answer: 8 },
  { id: 25, title: "25. Final Döngü", code: "puan = 10\nTEKRARLA 4 KEZ:\n  puan + 5, sonra 1 çıkar", question: "En son puan kaç olur?", options: [24, 26, 30], answer: 26 },
];

interface LoopMathGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function buildUniqueNumericOpts(rnd: () => number, answer: number, candidates: number[], count: number): number[] {
  const set = new Set<number>([answer]);
  for (const c of candidates) {
    if (set.size >= count) break;
    if (c > 0 && c !== answer) set.add(c);
  }
  let guard = 0;
  while (set.size < count && guard < 40) {
    guard++;
    const delta = 1 + (rnd() % 6);
    const cand = rnd() % 2 === 0 ? answer + delta : Math.max(1, answer - delta);
    if (cand !== answer) set.add(cand);
  }
  const arr = Array.from(set);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = rnd() % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function generateArenaLoop(tier: ArenaTier, seed: number): LoopPuzzle {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const variant = rnd() % 3;
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  let code = "";
  let question = "";
  let answer = 0;
  let distractors: number[] = [];

  if (tier === "kolay") {
    const reps = 2 + (rnd() % 4);
    const step = 2 + (rnd() % 4);
    answer = reps * step;
    if (variant === 0) {
      code = `TEKRARLA ${reps} KEZ:\n  ${step} adım ileri git`;
      question = "Robot toplam kaç adım ileri gitti?";
    } else if (variant === 1) {
      const shapes = [
        { name: "Üçgen", sides: 3 },
        { name: "Kare", sides: 4 },
        { name: "Beşgen", sides: 5 },
      ];
      const sh = shapes[rnd() % shapes.length];
      answer = sh.sides * step;
      code = `TEKRARLA ${sh.sides} KEZ:\n  ${step} cm çiz, köşeden dön`;
      question = `${sh.name} çiziminin toplam çevresi kaç cm?`;
      distractors = [answer + step, Math.max(2, answer - step)];
    } else {
      code = `TEKRARLA ${reps} KEZ:\n  ${step} yıldız topla`;
      question = "Toplam kaç yıldız toplandı?";
    }
    if (distractors.length === 0) distractors = [(reps + 1) * step, Math.max(1, (reps - 1) * step), reps + step];
  } else if (tier === "orta") {
    const reps = 3 + (rnd() % 5);
    const step = 2 + (rnd() % 5);
    if (variant === 0) {
      const base = 3 + (rnd() % 10);
      answer = base + reps * step;
      code = `puan = ${base}\nTEKRARLA ${reps} KEZ:\n  puan = puan + ${step}`;
      question = "Döngü sonunda puan kaç olur?";
      distractors = [reps * step, base + (reps + 1) * step, base + (reps - 1) * step];
    } else if (variant === 1) {
      const base = reps * step + 4 + (rnd() % 12);
      answer = base - reps * step;
      code = `enerji = ${base}\nTEKRARLA ${reps} KEZ:\n  enerji = enerji - ${step}`;
      question = "Döngü bittiğinde kalan enerji kaçtır?";
      distractors = [answer + step, Math.max(1, answer - step), base - step];
    } else {
      const fwd = 4 + (rnd() % 4);
      const back = 1 + (rnd() % 2);
      answer = reps * (fwd - back);
      code = `TEKRARLA ${reps} KEZ:\n  ${fwd} adım ileri, ${back} adım geri`;
      question = "Robot başlangıçtan kaç adım ilerlemiş olur?";
      distractors = [reps * fwd, reps * (fwd + back), answer + (fwd - back)];
    }
  } else if (tier === "zor") {
    const reps = 4 + (rnd() % 5);
    const step = 3 + (rnd() % 5);
    if (variant === 0) {
      const base = 5 + (rnd() % 12);
      const sub = 1 + (rnd() % 2);
      answer = base + reps * (step - sub);
      code = `puan = ${base}\nTEKRARLA ${reps} KEZ:\n  puan + ${step}, sonra ${sub} çıkar`;
      question = "En son puan kaç olur?";
      distractors = [base + reps * step, reps * (step - sub), answer + step, Math.max(1, answer - sub * 2)];
    } else if (variant === 1) {
      const base = 4 + (rnd() % 10);
      const bonus = 5 + (rnd() % 10);
      answer = base + reps * step - bonus;
      code = `skor = ${base}\nTEKRARLA ${reps} KEZ:\n  skor = skor + ${step}\nskor = skor - ${bonus}`;
      question = "Tüm kod bitince skor kaç olur?";
      distractors = [base + reps * step, answer + bonus, answer + step, Math.max(1, answer - step)];
    } else {
      const start = 1 + (rnd() % 2);
      const doublings = 3 + (rnd() % 2);
      answer = start * Math.pow(2, doublings);
      code = `x = ${start}\nTEKRARLA ${doublings} KEZ:\n  x = x × 2`;
      question = "Döngü bittiğinde x kaç olur?";
      distractors = [start * Math.pow(2, doublings - 1), start * 2 * doublings, answer + 4];
    }
  } else {
    // Ultra: Nested loops, doubling + bonus, or loop + double
    if (variant === 0) {
      const outer = 2 + (rnd() % 3);
      const inner = 3 + (rnd() % 3);
      const val = 2 + (rnd() % 4);
      answer = outer * inner * val;
      code = `toplam = 0\nTEKRARLA ${outer} KEZ:\n  TEKRARLA ${inner} KEZ:\n    toplam = toplam + ${val}`;
      question = "İç içe döngü bitince toplam kaç olur?";
      distractors = [(outer + inner) * val, outer * inner + val, answer + val * 2, Math.max(2, answer - val * 2)];
    } else if (variant === 1) {
      const base = 3 + (rnd() % 8);
      const reps = 4 + (rnd() % 4);
      const step = 3 + (rnd() % 5);
      answer = (base + reps * step) * 2;
      code = `puan = ${base}\nTEKRARLA ${reps} KEZ:\n  puan = puan + ${step}\npuan = puan × 2`;
      question = "Kod tamamlandığında puan kaç olur?";
      distractors = [base + reps * step * 2, base + reps * step, answer + 4, Math.max(2, answer - 6)];
    } else {
      const base = 2 + (rnd() % 5);
      const reps = 3 + (rnd() % 2);
      const extra = 3 + (rnd() % 7);
      answer = base * Math.pow(2, reps) - extra;
      code = `enerji = ${base}\nTEKRARLA ${reps} KEZ:\n  enerji = enerji × 2\nenerji = enerji - ${extra}`;
      question = "Son enerji değeri kaçtır?";
      distractors = [base * Math.pow(2, reps), base * 2 * reps - extra, answer + extra, Math.max(1, answer - 4)];
    }
  }

  const optCount = tier === "zor" || tier === "ultra" ? 4 : 3;
  return {
    id: 10000 + seed,
    title: `Seviye Arenası • ${tName} #${seed}`,
    code,
    question,
    options: buildUniqueNumericOpts(rnd, answer, distractors, optCount),
    answer,
  };
}

export function LoopMathGame({ solvedIds = [], onSolve }: LoopMathGameProps) {
  const arena = useGameArena({
    gameKey: "primary_loop",
    returnPath: "/ilkokul?game=loop&arena=1",
    allItems: PUZZLES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaLoop(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const puzzle = arena.currentItem;
  const displayOptions =
    arena.mode === "infinite"
      ? puzzle.options
      : puzzle.options.map((_, o) => puzzle.options[(puzzle.id * 2 + o) % puzzle.options.length]);

  useEffect(() => {
    setStatus("idle");
    setPickedOpt(null);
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
    <div className="rounded-3xl border border-orange-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
          accent="orange"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {puzzle.title}</p>
      )}

      <div className="rounded-2xl bg-slate-900 p-5 text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400">
          <Repeat className="h-4 w-4" /> DÖNGÜ KODU
        </div>
        <pre className="font-mono text-sm sm:text-base text-amber-300 whitespace-pre-wrap">{puzzle.code}</pre>
      </div>

      <p className="text-center text-base sm:text-lg font-extrabold text-slate-900">{puzzle.question}</p>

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
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-orange-400 hover:bg-orange-50"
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
          message="Doğru hesapladın!"
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedOpt(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Tekrar sayıp dene." />}
      </>
      )}
    </div>
  );
}
