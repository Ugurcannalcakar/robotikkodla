"use client";

import { useState } from "react";
import { CheckCircle2, Volume2 } from "lucide-react";

interface PatternPuzzle {
  id: number;
  title: string;
  sequence: string[];
  options: string[];
  answer: string;
}

const PUZZLES: PatternPuzzle[] = [
  { id: 1, title: "Renk (AB)", sequence: ["🔴", "🔵", "🔴", "🔵"], options: ["🔴", "🟡", "🟢"], answer: "🔴" },
  { id: 2, title: "Şeker (AAB)", sequence: ["⭐", "⭐", "❤️", "⭐", "⭐"], options: ["⭐", "❤️", "🌙"], answer: "❤️" },
  { id: 3, title: "Meyve (ABC)", sequence: ["🍎", "🍌", "🍇", "🍎", "🍌"], options: ["🍎", "🍌", "🍇"], answer: "🍇" },
  { id: 4, title: "Robot (ABB)", sequence: ["🤖", "⚡", "⚡", "🤖", "⚡"], options: ["🤖", "⚡", "🔋"], answer: "⚡" },
  { id: 5, title: "Gökyüzü", sequence: ["☀️", "🌙", "⭐", "☀️", "🌙"], options: ["☀️", "🌙", "⭐"], answer: "⭐" },
  { id: 6, title: "Hayvanlar", sequence: ["🐱", "🐶", "🐱", "🐶"], options: ["🐱", "🐶", "🐸"], answer: "🐱" },
  { id: 7, title: "Araçlar", sequence: ["🚗", "🚌", "✈️", "🚗", "🚌"], options: ["🚗", "🚌", "✈️"], answer: "✈️" },
  { id: 8, title: "Hava Durumu", sequence: ["🌧️", "🌧️", "🌈", "🌧️", "🌧️"], options: ["🌧️", "🌈", "❄️"], answer: "🌈" },
  { id: 9, title: "Müzik Ritmi", sequence: ["🥁", "🎵", "🎵", "🥁", "🎵"], options: ["🥁", "🎵", "🎸"], answer: "🎵" },
  { id: 10, title: "Şekiller", sequence: ["🔺", "🟦", "🟢", "🔺", "🟦"], options: ["🔺", "🟦", "🟢"], answer: "🟢" },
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

interface PatternGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PatternGame({ solvedIds = [], onSolve }: PatternGameProps) {
  const [idx, setIdx] = useState(0);
  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");
  const puzzle = PUZZLES[idx];

  const choose = (opt: string) => {
    if (opt === puzzle.answer) {
      setFeedback("right");
      speak("Harika! Doğru örüntüyü buldun!");
      onSolve?.(puzzle.id);
    } else {
      setFeedback("wrong");
      speak("Hmm, bir daha bakalım. Sıradaki hangisi olmalı?");
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PUZZLES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => {
                setIdx(i);
                setFeedback("idle");
              }}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                  : solvedIds.includes(p.id)
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(p.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {i + 1}. {p.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => speak("Sıradaki şekil hangisi olmalı? Aşağıdan seç!")}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      {/* Sequence */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-6">
        {puzzle.sequence.map((item, i) => (
          <div key={i} className="flex h-[70px] w-[70px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-white border-2 border-slate-200 text-4xl sm:text-5xl shadow-xs">
            {item}
          </div>
        ))}
        <div className="flex h-[70px] w-[70px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-4 border-dashed border-emerald-400 bg-emerald-50 text-4xl sm:text-5xl font-extrabold text-emerald-600">
          {feedback === "right" ? puzzle.answer : "?"}
        </div>
      </div>

      {/* Options */}
      <div className="flex flex-wrap items-center justify-center gap-4">
        {puzzle.options.map((opt) => (
          <button
            key={opt}
            onClick={() => choose(opt)}
            className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-3xl border-2 border-slate-200 bg-white text-6xl shadow-sm hover:border-emerald-400 hover:bg-emerald-50 active:scale-95 transition"
          >
            {opt}
          </button>
        ))}
      </div>

      {feedback === "right" && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
          <span>🎉 Bravo! Doğru cevap!</span>
          {idx < PUZZLES.length - 1 && (
            <button
              onClick={() => {
                setIdx(idx + 1);
                setFeedback("idle");
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
            >
              Sonraki →
            </button>
          )}
        </div>
      )}
      {feedback === "wrong" && (
        <p className="text-center text-sm font-bold text-rose-600">
          Tekrar dene! Sıradaki şekli bulabilirsin.
        </p>
      )}
    </div>
  );
}
