"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";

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
  { id: 6, title: "6. Deniz", pairs: ["🐠", "🐙", "🐳", "🦀"] },
  { id: 7, title: "7. Hava", pairs: ["☀️", "🌧️", "🌈", "❄️"] },
  { id: 8, title: "8. Müzik", pairs: ["🥁", "🎸", "🎹", "🎵"] },
  { id: 9, title: "9. Spor", pairs: ["⚽", "🏀", "🎾", "🏈"] },
  { id: 10, title: "10. Şekiller", pairs: ["🔴", "🟦", "🔺", "🟢"] },
  { id: 11, title: "11. Çiçekler", pairs: ["🌻", "🌹", "🌷", "🌼"] },
  { id: 12, title: "12. Tatlılar", pairs: ["🍦", "🍰", "🍩", "🍪"] },
  { id: 13, title: "13. Okul", pairs: ["📚", "✏️", "🎒", "📏"] },
  { id: 14, title: "14. Sebzeler", pairs: ["🥕", "🥦", "🌽", "🍅"] },
  { id: 15, title: "15. Kış", pairs: ["⛄", "🧤", "🧣", "🎿"] },
  { id: 16, title: "16. Böcekler", pairs: ["🐝", "🦋", "🐞", "🐜"] },
  { id: 17, title: "17. Elektronik", pairs: ["💡", "🔌", "💻", "📱"] },
  { id: 18, title: "18. Orman", pairs: ["🌳", "🦊", "🦉", "🍄"] },
  { id: 19, title: "19. Kahvaltı", pairs: ["🥚", "🍞", "🧀", "🍯"] },
  { id: 20, title: "20. Oyuncak", pairs: ["🧸", "🎈", "🎲", "🪁"] },
  { id: 21, title: "21. Çiftlik", pairs: ["🐮", "🐔", "🐑", "🐴"] },
  { id: 22, title: "22. Gece", pairs: ["🌙", "⭐", "🦉", "🛌"] },
  { id: 23, title: "23. Yaz", pairs: ["🏖️", "🕶️", "🍉", "🏊"] },
  { id: 24, title: "24. Bilim", pairs: ["🔬", "🧪", "🧲", "🔭"] },
  { id: 25, title: "25. Şampiyon", pairs: ["🏆", "🥇", "🥈", "🥉"] },
];

function buildDeck(pairs: string[]) {
  const arr = [...pairs, ...pairs];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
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
        speakTr("Eşleştirdin!");
        if (nextMatched.length === deck.length) {
          speakTr("Harika! Tüm çiftleri buldun!");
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
    <div className="rounded-3xl border border-indigo-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {THEMES.map((t, i) => (
            <button
              key={t.id}
              onClick={() => selectTheme(i)}
              className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-indigo-500 bg-indigo-100 text-indigo-950"
                  : solvedIds.includes(t.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(t.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {t.id}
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

      <p className="text-center text-sm font-bold text-indigo-800">{theme.title}</p>

      <div className="grid grid-cols-4 gap-2.5 sm:gap-3 w-full max-w-[380px] sm:max-w-lg mx-auto">
        {deck.map((emoji, i) => {
          const open = flipped.includes(i) || matched.includes(i);
          return (
            <button
              key={i}
              onClick={() => flipCard(i)}
              className={`flex aspect-square items-center justify-center rounded-2xl border-2 border-b-4 text-4xl sm:text-5xl transition-all p-2 ${
                open
                  ? matched.includes(i)
                    ? "border-emerald-400 bg-emerald-50"
                    : "border-indigo-400 bg-white scale-105 shadow-md"
                  : "border-indigo-700 bg-gradient-to-br from-indigo-500 to-sky-600 text-white hover:from-indigo-400 hover:to-sky-500 active:translate-y-0.5"
              }`}
            >
              {open ? (
                <GameToken value={emoji} className="h-12 w-12 sm:h-16 sm:w-16" />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-xl font-extrabold text-white">
                  ?
                </span>
              )}
            </button>
          );
        })}
      </div>

      {done && (
        <FeedbackBanner
          status="right"
          message="Harika! Tüm çiftleri başarıyla eşleştirdin!"
          onNext={idx < THEMES.length - 1 ? () => selectTheme(idx + 1) : undefined}
          nextLabel="Sonraki Tema"
        />
      )}
    </div>
  );
}
