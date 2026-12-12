"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";

interface SortItem {
  emoji: string;
  label: string;
  group: "A" | "B";
}

interface SortGame {
  id: number;
  title: string;
  labelA: string;
  labelB: string;
  emojiA: string;
  emojiB: string;
  items: SortItem[];
}

const BASE_SORT_GAMES: SortGame[] = [
  {
    id: 1,
    title: "1. Meyve mi, Sebze mi?",
    labelA: "Meyve",
    labelB: "Sebze",
    emojiA: "🍎",
    emojiB: "🥦",
    items: [
      { emoji: "🍓", label: "Çilek", group: "A" },
      { emoji: "🥕", label: "Havuç", group: "B" },
      { emoji: "🍌", label: "Muz", group: "A" },
      { emoji: "🌽", label: "Mısır", group: "B" },
    ],
  },
  {
    id: 2,
    title: "2. Uçan mı, Yüzen mi?",
    labelA: "Uçar",
    labelB: "Yüzer",
    emojiA: "☁️",
    emojiB: "🌊",
    items: [
      { emoji: "✈️", label: "Uçak", group: "A" },
      { emoji: "🚢", label: "Gemi", group: "B" },
      { emoji: "🦅", label: "Kartal", group: "A" },
      { emoji: "🐠", label: "Balık", group: "B" },
    ],
  },
  {
    id: 3,
    title: "3. Sıcak mı, Soğuk mu?",
    labelA: "Sıcak",
    labelB: "Soğuk",
    emojiA: "🔥",
    emojiB: "❄️",
    items: [
      { emoji: "☀️", label: "Güneş", group: "A" },
      { emoji: "🍦", label: "Dondurma", group: "B" },
      { emoji: "🍵", label: "Sıcak Çay", group: "A" },
      { emoji: "⛄", label: "Kardan Adam", group: "B" },
    ],
  },
  {
    id: 4,
    title: "4. Gündüz mü, Gece mi?",
    labelA: "Gündüz",
    labelB: "Gece",
    emojiA: "🌞",
    emojiB: "🌙",
    items: [
      { emoji: "🕶️", label: "Güneş Gözlüğü", group: "A" },
      { emoji: "⭐", label: "Yıldız", group: "B" },
      { emoji: "🌈", label: "Gökkuşağı", group: "A" },
      { emoji: "🦉", label: "Baykuş", group: "B" },
    ],
  },
  {
    id: 5,
    title: "5. Karada mı, Denizde mi?",
    labelA: "Karada",
    labelB: "Denizde",
    emojiA: "🌳",
    emojiB: "🌊",
    items: [
      { emoji: "🦁", label: "Aslan", group: "A" },
      { emoji: "🐳", label: "Balina", group: "B" },
      { emoji: "🐘", label: "Fil", group: "A" },
      { emoji: "🐙", label: "Ahtapot", group: "B" },
    ],
  },
  {
    id: 6,
    title: "6. Tatlı mı, Ekşi mi?",
    labelA: "Tatlı",
    labelB: "Ekşi",
    emojiA: "🍬",
    emojiB: "🍋",
    items: [
      { emoji: "🍰", label: "Pasta", group: "A" },
      { emoji: "🍋", label: "Limon", group: "B" },
      { emoji: "🍯", label: "Bal", group: "A" },
      { emoji: "🥝", label: "Kivi", group: "B" },
    ],
  },
  {
    id: 7,
    title: "7. Kış mı, Yaz mı?",
    labelA: "Kış",
    labelB: "Yaz",
    emojiA: "❄️",
    emojiB: "☀️",
    items: [
      { emoji: "🧤", label: "Eldiven", group: "A" },
      { emoji: "🩳", label: "Şort", group: "B" },
      { emoji: "🧣", label: "Atkı", group: "A" },
      { emoji: "🏖️", label: "Plaj", group: "B" },
    ],
  },
  {
    id: 8,
    title: "8. Canlı mı, Robotik mi?",
    labelA: "Canlı",
    labelB: "Robotik",
    emojiA: "🌱",
    emojiB: "🤖",
    items: [
      { emoji: "🐱", label: "Kedi", group: "A" },
      { emoji: "🤖", label: "Robot", group: "B" },
      { emoji: "🌻", label: "Çiçek", group: "A" },
      { emoji: "🔋", label: "Pil", group: "B" },
    ],
  },
];

const EXTRA_SORT_GAMES: SortGame[] = Array.from({ length: 17 }, (_, i) => {
  const id = 9 + i;
  const tpl = BASE_SORT_GAMES[i % BASE_SORT_GAMES.length];
  return { ...tpl, id, title: `${id}. ${tpl.title.replace(/^\d+\.\s*/, "")}` };
});

const GAMES: SortGame[] = [...BASE_SORT_GAMES, ...EXTRA_SORT_GAMES];

function speak(text: string) {
  speakTr(text);
}

interface SortingGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SortingGame({ solvedIds = [], onSolve }: SortingGameProps) {
  const [idx, setIdx] = useState(0);
  const game = GAMES[idx];
  const [items, setItems] = useState<SortItem[]>(() => shuffleItems(GAMES[0].items));
  const [itemIdx, setItemIdx] = useState(0);
  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");

  const done = itemIdx >= items.length;
  const current = !done ? items[itemIdx] : null;

  const selectGame = (i: number) => {
    setIdx(i);
    setItems(shuffleItems(GAMES[i].items));
    setItemIdx(0);
    setFeedback("idle");
  };

  const guess = (group: "A" | "B") => {
    if (!current) return;
    if (current.group === group) {
      setFeedback("right");
      speak("Doğru sepete koydun!");
      const nextIdx = itemIdx + 1;
      setTimeout(() => {
        setItemIdx(nextIdx);
        setFeedback("idle");
        if (nextIdx >= items.length) {
          speak("Hepsini doğru ayırdın, harikasın!");
          onSolve?.(game.id);
        }
      }, 450);
    } else {
      setFeedback("wrong");
      speak("Bu diğer sepete ait, tekrar dene!");
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {GAMES.map((g, i) => (
            <button
              key={g.id}
              onClick={() => selectGame(i)}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-rose-500 bg-rose-100 text-rose-950"
                  : solvedIds.includes(g.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(g.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {g.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => speak(current ? `${current.label} hangi sepete gitmeli?` : "Harikasın!")}
          className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      {!done && current ? (
        <div className="flex flex-col items-center space-y-6">
          <div className="flex flex-col items-center rounded-3xl border-4 border-slate-200 bg-slate-50 px-12 py-6 shadow-sm">
            <span className="text-7xl">{current.emoji}</span>
            <span className="mt-2 text-lg font-extrabold text-slate-900">{current.label}</span>
            <span className="text-xs text-slate-500">{itemIdx + 1} / {game.items.length}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
            <button
              onClick={() => guess("A")}
              className="flex flex-col items-center justify-center rounded-3xl border-2 border-amber-300 bg-amber-50 p-6 hover:bg-amber-100 active:scale-95 transition"
            >
              <span className="text-4xl mb-1">{game.emojiA}</span>
              <span className="text-lg font-extrabold text-amber-900">{game.labelA}</span>
            </button>
            <button
              onClick={() => guess("B")}
              className="flex flex-col items-center justify-center rounded-3xl border-2 border-indigo-300 bg-indigo-50 p-6 hover:bg-indigo-100 active:scale-95 transition"
            >
              <span className="text-4xl mb-1">{game.emojiB}</span>
              <span className="text-lg font-extrabold text-indigo-900">{game.labelB}</span>
            </button>
          </div>

          {feedback === "right" && <p className="text-sm font-bold text-emerald-700">🎉 Doğru!</p>}
          {feedback === "wrong" && <p className="text-sm font-bold text-rose-600">Tekrar dene!</p>}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 py-6">
          <p className="text-xl font-extrabold text-emerald-700">🎉 Hepsini doğru ayırdın!</p>
          <div className="flex gap-3">
            {idx < GAMES.length - 1 && (
              <button
                onClick={() => selectGame(idx + 1)}
                className="rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Sonraki Oyun →
              </button>
            )}
            <button
              onClick={() => selectGame(idx)}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700"
            >
              <RotateCcw className="h-4 w-4" /> Tekrar Oyna
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
