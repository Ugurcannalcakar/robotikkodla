"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";

interface PatternPuzzle {
  id: number;
  title: string;
  sequence: string[];
  options: string[];
  answer: string;
}

const PUZZLES: PatternPuzzle[] = [
  { id: 1, title: "1. Renk (AB)", sequence: ["🔴", "🔵", "🔴", "🔵"], options: ["🔴", "🟡", "🟢"], answer: "🔴" },
  { id: 2, title: "2. Şeker (AAB)", sequence: ["⭐", "⭐", "❤️", "⭐", "⭐"], options: ["⭐", "❤️", "🌙"], answer: "❤️" },
  { id: 3, title: "3. Meyve (ABC)", sequence: ["🍎", "🍌", "🍇", "🍎", "🍌"], options: ["🍎", "🍌", "🍇"], answer: "🍇" },
  { id: 4, title: "4. Robot (ABB)", sequence: ["🤖", "⚡", "⚡", "🤖", "⚡"], options: ["🤖", "⚡", "🔋"], answer: "⚡" },
  { id: 5, title: "5. Gökyüzü", sequence: ["☀️", "🌙", "⭐", "☀️", "🌙"], options: ["☀️", "🌙", "⭐"], answer: "⭐" },
  { id: 6, title: "6. Hayvanlar", sequence: ["🐱", "🐶", "🐱", "🐶"], options: ["🐱", "🐶", "🐸"], answer: "🐱" },
  { id: 7, title: "7. Araçlar", sequence: ["🚗", "🚌", "✈️", "🚗", "🚌"], options: ["🚗", "🚌", "✈️"], answer: "✈️" },
  { id: 8, title: "8. Hava Durumu", sequence: ["🌧️", "🌧️", "🌈", "🌧️", "🌧️"], options: ["🌧️", "🌈", "❄️"], answer: "🌈" },
  { id: 9, title: "9. Müzik Ritmi", sequence: ["🥁", "🎵", "🎵", "🥁", "🎵"], options: ["🥁", "🎵", "🎸"], answer: "🎵" },
  { id: 10, title: "10. Şekiller", sequence: ["🔺", "🟦", "🟢", "🔺", "🟦"], options: ["🔺", "🟦", "🟢"], answer: "🟢" },
  { id: 11, title: "11. Deniz", sequence: ["🐠", "🐙", "🐠", "🐙"], options: ["🐠", "🐙", "🐳"], answer: "🐠" },
  { id: 12, title: "12. Çiçekler", sequence: ["🌻", "🌹", "🌹", "🌻", "🌹"], options: ["🌻", "🌹", "🌷"], answer: "🌹" },
  { id: 13, title: "13. Kış", sequence: ["❄️", "❄️", "⛄", "❄️", "❄️"], options: ["❄️", "⛄", "🧤"], answer: "⛄" },
  { id: 14, title: "14. Spor", sequence: ["⚽", "🏀", "🎾", "⚽", "🏀"], options: ["⚽", "🏀", "🎾"], answer: "🎾" },
  { id: 15, title: "15. Uzay", sequence: ["🚀", "🪐", "🚀", "🪐"], options: ["🚀", "🪐", "☄️"], answer: "🚀" },
  { id: 16, title: "16. Kahvaltı", sequence: ["🥚", "🍞", "🧀", "🥚", "🍞"], options: ["🥚", "🍞", "🧀"], answer: "🧀" },
  { id: 17, title: "17. Böcekler", sequence: ["🐝", "🦋", "🦋", "🐝", "🦋"], options: ["🐝", "🦋", "🐞"], answer: "🦋" },
  { id: 18, title: "18. Enerji", sequence: ["🔋", "💡", "🔋", "💡"], options: ["🔋", "💡", "🔌"], answer: "🔋" },
  { id: 19, title: "19. Doğa", sequence: ["🌳", "🌳", "🍃", "🌳", "🌳"], options: ["🌳", "🍃", "🍄"], answer: "🍃" },
  { id: 20, title: "20. Tatlılar", sequence: ["🍦", "🍰", "🍩", "🍦", "🍰"], options: ["🍦", "🍰", "🍩"], answer: "🍩" },
  { id: 21, title: "21. Okul", sequence: ["📚", "✏️", "📚", "✏️"], options: ["📚", "✏️", "🎒"], answer: "📚" },
  { id: 22, title: "22. Gezegen", sequence: ["🌍", "🌕", "🌕", "🌍", "🌕"], options: ["🌍", "🌕", "⭐"], answer: "🌕" },
  { id: 23, title: "23. Oyuncak", sequence: ["🧸", "🎈", "🎈", "🧸", "🎈"], options: ["🧸", "🎈", "🎲"], answer: "🎈" },
  { id: 24, title: "24. Kodlama", sequence: ["⚙️", "💻", "🤖", "⚙️", "💻"], options: ["⚙️", "💻", "🤖"], answer: "🤖" },
  { id: 25, title: "25. Şampiyon", sequence: ["🥉", "🥈", "🥇", "🥉", "🥈"], options: ["🥉", "🥈", "🥇"], answer: "🥇" },
];

interface PatternGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PatternGame({ solvedIds = [], onSolve }: PatternGameProps) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const puzzle = PUZZLES[idx];
  const [shuffledOpts, setShuffledOpts] = useState<string[]>(puzzle.options);

  useEffect(() => {
    const arr = [...puzzle.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffledOpts(arr);
  }, [idx, puzzle.options]);

  const choose = (opt: string) => {
    setPickedOpt(opt);
    if (opt === puzzle.answer) {
      setFeedback("right");
      speakTr("Harika! Doğru örüntüyü buldun!");
      onSolve?.(puzzle.id);
    } else {
      setFeedback("wrong");
      speakTr("Hmm, bir daha bakalım. Sıradaki hangisi olmalı?");
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {PUZZLES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setIdx(i);
                setFeedback("idle");
              }}
              className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                  : solvedIds.includes(p.id)
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(p.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {p.id}
            </button>
          ))}
        </div>
        <button
          onClick={() => speakTr("Sıradaki şekil hangisi olmalı? Aşağıdan seç!")}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <p className="text-center text-sm font-bold text-emerald-800">{puzzle.title}</p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 rounded-3xl bg-slate-50 border-2 border-slate-200/80 p-4 sm:p-6">
        {puzzle.sequence.map((item, i) => (
          <div key={i} className="flex h-[72px] w-[72px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-white border-2 border-slate-200 border-b-4 text-4xl sm:text-5xl shadow-xs p-2">
            <GameToken value={item} className="h-12 w-12 sm:h-16 sm:w-16" />
          </div>
        ))}
        <div className="flex h-[72px] w-[72px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-4 border-dashed border-emerald-400 bg-emerald-50 text-4xl sm:text-5xl font-extrabold text-emerald-600 p-2">
          {feedback === "right" ? (
            <GameToken value={puzzle.answer} className="h-12 w-12 sm:h-16 sm:w-16" />
          ) : (
            "?"
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        {shuffledOpts.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && feedback === "right";
          const isWrong = isPicked && feedback === "wrong";
          return (
            <button
              key={opt}
              onClick={() => choose(opt)}
              className={`relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-3xl border-2 border-b-4 text-6xl shadow-sm active:translate-y-0.5 transition p-3 ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50"
              }`}
            >
              <GameToken value={opt} className="h-16 w-16 sm:h-20 sm:w-20" />
              {isRight && <span className="absolute right-2 top-1 text-lg font-extrabold">✓</span>}
              {isWrong && <span className="absolute right-2 top-1 text-lg font-extrabold">✗</span>}
            </button>
          );
        })}
      </div>

      {feedback === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Örüntüyü buldun!"
          onNext={idx < PUZZLES.length - 1 ? () => { setIdx(idx + 1); setFeedback("idle"); setPickedOpt(null); } : undefined}
        />
      )}
      {feedback === "wrong" && (
        <FeedbackBanner status="wrong" message="Yanlış! Tekrar deneyelim." />
      )}
    </div>
  );
}
