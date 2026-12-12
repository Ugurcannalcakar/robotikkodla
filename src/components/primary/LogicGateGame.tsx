"use client";

import { useState } from "react";
import { CheckCircle2, Zap } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";

interface LogicPuzzle {
  id: number;
  title: string;
  gate: "VE (AND)" | "VEYA (OR)" | "DEĞİL (NOT)";
  expr: string;
  answer: 0 | 1;
}

const PUZZLES: LogicPuzzle[] = [
  { id: 1, title: "1. İlk VE", gate: "VE (AND)", expr: "1 VE 1 = ?", answer: 1 },
  { id: 2, title: "2. Kapalı VE", gate: "VE (AND)", expr: "1 VE 0 = ?", answer: 0 },
  { id: 3, title: "3. İlk VEYA", gate: "VEYA (OR)", expr: "1 VEYA 0 = ?", answer: 1 },
  { id: 4, title: "4. İki Sıfır VEYA", gate: "VEYA (OR)", expr: "0 VEYA 0 = ?", answer: 0 },
  { id: 5, title: "5. DEĞİL Tersine", gate: "DEĞİL (NOT)", expr: "DEĞİL(1) = ?", answer: 0 },
  { id: 6, title: "6. DEĞİL Sıfır", gate: "DEĞİL (NOT)", expr: "DEĞİL(0) = ?", answer: 1 },
  { id: 7, title: "7. Sol Sıfır VE", gate: "VE (AND)", expr: "0 VE 1 = ?", answer: 0 },
  { id: 8, title: "8. İki Bir VEYA", gate: "VEYA (OR)", expr: "1 VEYA 1 = ?", answer: 1 },
  { id: 9, title: "9. Çift Sıfır VE", gate: "VE (AND)", expr: "0 VE 0 = ?", answer: 0 },
  { id: 10, title: "10. Sağ Bir VEYA", gate: "VEYA (OR)", expr: "0 VEYA 1 = ?", answer: 1 },
  { id: 11, title: "11. Çift DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(DEĞİL(1)) = ?", answer: 1 },
  { id: 12, title: "12. Üçlü VE", gate: "VE (AND)", expr: "1 VE 1 VE 0 = ?", answer: 0 },
  { id: 13, title: "13. Üçlü VEYA", gate: "VEYA (OR)", expr: "0 VEYA 0 VEYA 1 = ?", answer: 1 },
  { id: 14, title: "14. VE Sonrası DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(1 VE 0) = ?", answer: 1 },
  { id: 15, title: "15. VEYA Sonrası DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(1 VEYA 0) = ?", answer: 0 },
  { id: 16, title: "16. Karmalı 1", gate: "VE (AND)", expr: "(1 VEYA 0) VE 1 = ?", answer: 1 },
  { id: 17, title: "17. Karmalı 2", gate: "VEYA (OR)", expr: "(0 VE 1) VEYA 0 = ?", answer: 0 },
  { id: 18, title: "18. Çift Anahtar", gate: "VE (AND)", expr: "A=1, B=1 → A VE B = ?", answer: 1 },
  { id: 19, title: "19. Biri Açık", gate: "VEYA (OR)", expr: "A=0, B=1 → A VEYA B = ?", answer: 1 },
  { id: 20, title: "20. Biri Kapalı", gate: "VE (AND)", expr: "A=1, B=0 → A VE B = ?", answer: 0 },
  { id: 21, title: "21. Ters A", gate: "DEĞİL (NOT)", expr: "A=0 → DEĞİL(A) = ?", answer: 1 },
  { id: 22, title: "22. İkisi de 1", gate: "VE (AND)", expr: "(1 VE 1) VE (1 VE 1) = ?", answer: 1 },
  { id: 23, title: "23. Parantezli", gate: "VEYA (OR)", expr: "(0 VE 0) VEYA (1 VE 1) = ?", answer: 1 },
  { id: 24, title: "24. Değil Ters", gate: "DEĞİL (NOT)", expr: "DEĞİL(0 VEYA 0) = ?", answer: 1 },
  { id: 25, title: "25. Şampiyon Kapı", gate: "VE (AND)", expr: "(1 VEYA 0) VE DEĞİL(1) = ?", answer: 0 },
];

interface LogicGateGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function LogicGateGame({ solvedIds = [], onSolve }: LogicGateGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedBit, setPickedBit] = useState<0 | 1 | null>(null);
  const p = PUZZLES[idx];

  const pick = (v: 0 | 1) => {
    setPickedBit(v);
    if (v === p.answer) {
      setStatus("right");
      onSolve?.(p.id);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-fuchsia-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {PUZZLES.map((item, i) => (
          <button
            key={item.id}
            onClick={() => { setIdx(i); setStatus("idle"); }}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx ? "border-fuchsia-500 bg-fuchsia-100 text-fuchsia-950" : solvedIds.includes(item.id) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(item.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {item.title}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900 p-6 text-center text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-fuchsia-400">
          <Zap className="h-4 w-4" /> {p.gate}
        </div>
        <p className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-300">{p.expr}</p>
        <p className="text-xs text-slate-400">1 = AÇIK (Doğru) • 0 = KAPALI (Yanlış)</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        {([0, 1] as const).map((bit) => {
          const isPicked = pickedBit === bit;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={bit}
              onClick={() => pick(bit)}
              className={`flex flex-col items-center justify-center rounded-3xl border-4 p-6 active:scale-95 transition ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : bit === 0
                  ? "border-slate-300 bg-slate-100 text-slate-800 hover:border-fuchsia-400"
                  : "border-amber-300 bg-amber-50 text-amber-700 hover:border-fuchsia-400"
              }`}
            >
              <span className="text-4xl font-mono font-extrabold">{bit} {isRight && "✓"} {isWrong && "✗"}</span>
              <span className="text-xs font-bold mt-1">{bit === 0 ? "KAPALI" : "AÇIK"}</span>
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! Sonuç = ${p.answer}`}
          onNext={idx < PUZZLES.length - 1 ? () => { setIdx(idx + 1); setStatus("idle"); setPickedBit(null); } : undefined}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! VE ikisi de 1 ise 1, VEYA biri 1 ise 1 verir." />}
    </div>
  );
}
