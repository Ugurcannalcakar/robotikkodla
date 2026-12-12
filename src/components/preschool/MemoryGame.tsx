"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";

interface MemoryTheme {
  id: number;
  title: string;
  pairs: string[];
}

const THEMES: MemoryTheme[] = [
  { id: 1, title: "1. Robotlar", pairs: ["🤖", "⚡", "🔋", "⚙️"] },
  { id: 2, title: "2. Hayvanlar", pairs: ["🐱", "🐶", "🐸", "🦁"] },
  { id: 3, title: "3. Meyveler", pairs: ["🍎", "🍌", "🍓", "🍇"] },
  { id: 4, title: "4. Uzay", pairs: ["🚀", "🌙", "⭐", "🪐"] },
  { id: 5, title: "5. Araçlar", pairs: ["🚗", "✈️", "🚢", "🚂"] },
];

function buildDeck(pairs: string[]) {
  const arr = [...pairs, ...pairs];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function speak(text: string) {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "tr-TR";
    u.rate = 0.95;
    window.speechSynthesis.speak(u);
  }
}

interface MemoryGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function MemoryGame({ solvedIds = [], onSolve }: MemoryGameProps) {
  const [idx, setIdx] = useState(0);
  const theme = THEMES[idx];
  const [deck, setDeck] = useState<string[]>(() => buildDeck(theme.pairs));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);

  const selectTheme = (i: number) => {
    const next = THEMES[i];
    setIdx(i);
    setDeck(buildDeck(next.pairs));
    setFlipped([]);
    setMatched([]);
    setLocked(false);
  };

  const flipCard = (cardIdx: number) => {
    if (locked || flipped.includes(cardIdx) || matched.includes(cardIdx)) return;
    const nextFlipped = [...flipped, cardIdx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [a, b] = nextFlipped;
      if (deck[a] === deck[b]) {
        const nextMatched = [...matched, a, b];
        setMatched(nextMatched);
        setFlipped([]);
        speak("Eşleştirdin!");
        if (nextMatched.length === deck.length) {
          speak("Harika! Tüm çiftleri buldun!");
          onSolve?.(theme.id);
        }
      } else {
        setLocked(true);
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 700);
      }
    }
  };

  const done = matched.length === deck.length;

  return (
    <div className="rounded-3xl border border-indigo-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t, i) => (
            <button
              key={t.id}
              onClick={() => selectTheme(i)}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-indigo-500 bg-indigo-100 text-indigo-950"
                  : solvedIds.includes(t.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(t.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {t.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => selectTheme(idx)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Karıştır
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 w-full max-w-[380px] sm:max-w-lg mx-auto">
        {deck.map((emoji, i) => {
          const open = flipped.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              onClick={() => flipCard(i)}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-4xl sm:text-5xl transition-all ${
                open
                  ? matched.includes(i)
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-indigo-400 bg-white scale-105 shadow-md"
                  : "border-indigo-200 bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              {open ? emoji : "❓"}
            </button>
          );
        })}
      </div>

      {done && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
          <span>🎉 Tebrikler! Tüm eşleri buldun!</span>
          {idx < THEMES.length - 1 && (
            <button
              onClick={() => selectTheme(idx + 1)}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
            >
              Sonraki →
            </button>
          )}
        </div>
      )}
    </div>
  );
}
