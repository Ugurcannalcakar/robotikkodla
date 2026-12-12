"use client";

import { useState } from "react";
import { CheckCircle2, Volume2 } from "lucide-react";

interface OddLevel {
  id: number;
  title: string;
  items: string[];
  answerIdx: number;
  hint: string;
}

const LEVELS: OddLevel[] = [
  { id: 1, title: "1. Meyveler", items: ["🍎", "🍎", "🚗", "🍎"], answerIdx: 2, hint: "Biri meyve değil!" },
  { id: 2, title: "2. Hayvanlar", items: ["🐱", "🐶", "🪑", "🐰"], answerIdx: 2, hint: "Biri canlı değil!" },
  { id: 3, title: "3. Gökyüzü", items: ["⭐", "🌙", "☀️", "🍕"], answerIdx: 3, hint: "Biri gökyüzünde olmaz!" },
  { id: 4, title: "4. Renkler", items: ["🔴", "🔴", "🔴", "🔵"], answerIdx: 3, hint: "Biri farklı renk!" },
  { id: 5, title: "5. Şekiller", items: ["🔺", "🟦", "🔺", "🔺"], answerIdx: 1, hint: "Biri farklı şekil!" },
  { id: 6, title: "6. Deniz", items: ["🐠", "🐙", "🐳", "✈️"], answerIdx: 3, hint: "Biri denizde yaşamaz!" },
  { id: 7, title: "7. Kış", items: ["⛄", "❄️", "🧤", "🏖️"], answerIdx: 3, hint: "Biri yaza ait!" },
  { id: 8, title: "8. Robotlar", items: ["🤖", "🔋", "🔌", "🌻"], answerIdx: 3, hint: "Biri robot parçası değil!" },
];

function speak(text: string) {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
}

interface OddOneOutGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function OddOneOutGame({ solvedIds = [], onSolve }: OddOneOutGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const level = LEVELS[idx];

  const pick = (i: number) => {
    if (i === level.answerIdx) {
      setStatus("right");
      speak("Harika! Farklı olanı hemen buldun!");
      onSolve?.(level.id);
    } else {
      setStatus("wrong");
      speak("Tekrar bak! " + level.hint);
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {LEVELS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => {
                setIdx(i);
                setStatus("idle");
              }}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-teal-500 bg-teal-100 text-teal-950"
                  : solvedIds.includes(l.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(l.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {l.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => speak(`Hangisi farklı? ${level.hint}`)}
          className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <p className="text-center text-base font-bold text-slate-700">
        Hangisi diğerlerinden <span className="text-teal-700 underline">farklı</span>?
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 max-w-2xl mx-auto">
        {level.items.map((item, i) => (
          <button
            key={i}
            onClick={() => pick(i)}
            className="flex h-36 sm:h-40 items-center justify-center rounded-3xl border-2 border-slate-200 bg-slate-50 text-7xl shadow-sm hover:border-teal-400 hover:bg-teal-50 active:scale-95 transition"
          >
            {item}
          </button>
        ))}
      </div>

      {status === "right" && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
          <span>🎉 Bravo! Doğru buldun!</span>
          {idx < LEVELS.length - 1 && (
            <button
              onClick={() => {
                setIdx(idx + 1);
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
        <p className="text-center text-sm font-bold text-rose-600">{level.hint} Tekrar dene!</p>
      )}
    </div>
  );
}
