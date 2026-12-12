"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";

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

export function NumberPatternGame({ solvedIds = [], onSolve }: NumberPatternGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const puzzle = PUZZLES[idx];
  const displayOptions = [0, 1, 2].map((o) => puzzle.options[(puzzle.id * 2 + o) % 3]);

  const pick = (val: number) => {
    setPickedOpt(val);
    if (val === puzzle.answer) {
      setStatus("right");
      onSolve?.(puzzle.id);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-indigo-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {PUZZLES.map((p, i) => (
          <button
            key={p.id}
            onClick={() => {
              setIdx(i);
              setStatus("idle");
            }}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx
                ? "border-indigo-500 bg-indigo-100 text-indigo-950"
                : solvedIds.includes(p.id)
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(p.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {p.title}
          </button>
        ))}
      </div>

      <p className="text-center text-sm font-bold text-indigo-800">İpucu: {puzzle.rule}</p>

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
          onNext={idx < PUZZLES.length - 1 ? () => { setIdx(idx + 1); setStatus("idle"); setPickedOpt(null); } : undefined}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message={`Yanlış! İpucu: ${puzzle.rule}`} />}
    </div>
  );
}
