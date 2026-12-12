"use client";

import { useState } from "react";
import { CheckCircle2, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";

interface PartQuiz {
  id: number;
  title: string;
  question: string;
  hint: string;
  options: { emoji: string; label: string; isCorrect: boolean }[];
}

const BASE_QUIZZES: PartQuiz[] = [
  {
    id: 1,
    title: "1. Robotun Enerjisi",
    question: "Robot çalışmak için enerjisini hangisinden alır?",
    hint: "Tıpkı oyuncak arabanın içindeki gibi!",
    options: [
      { emoji: "🔋", label: "Pil", isCorrect: true },
      { emoji: "🍎", label: "Elma", isCorrect: false },
      { emoji: "🪑", label: "Sandalye", isCorrect: false },
    ],
  },
  {
    id: 2,
    title: "2. Robotun Hareketi",
    question: "Robot ileri ve geri gitmek için hangisini kullanır?",
    hint: "Dönerek robotu hareket ettirir!",
    options: [
      { emoji: "📚", label: "Kitap", isCorrect: false },
      { emoji: "⚙️", label: "Tekerlek / Motor", isCorrect: true },
      { emoji: "🎈", label: "Balon", isCorrect: false },
    ],
  },
  {
    id: 3,
    title: "3. Robotun Gözleri",
    question: "Robot önündeki engeli hangisiyle görür?",
    hint: "Uzaklığı ölçen akıllı sensör!",
    options: [
      { emoji: "👀", label: "Mesafe Sensörü", isCorrect: true },
      { emoji: "🧦", label: "Çorap", isCorrect: false },
      { emoji: "🥄", label: "Kaşık", isCorrect: false },
    ],
  },
  {
    id: 4,
    title: "4. Robotun Işığı",
    question: "Robot renkli ışık yakmak için hangisini kullanır?",
    hint: "Küçük renkli ampule benzer!",
    options: [
      { emoji: "✏️", label: "Kalem", isCorrect: false },
      { emoji: "💡", label: "LED Işık", isCorrect: true },
      { emoji: "🧤", label: "Eldiven", isCorrect: false },
    ],
  },
  {
    id: 5,
    title: "5. Robotun Sesi",
    question: "Robot 'bip bip' diye ses çıkarmak için hangisini kullanır?",
    hint: "Müzik ve uyarı sesi verir!",
    options: [
      { emoji: "🔊", label: "Hoparlör (Buzzer)", isCorrect: true },
      { emoji: "🍉", label: "Karpuz", isCorrect: false },
      { emoji: "🛏️", label: "Yastık", isCorrect: false },
    ],
  },
];

const EXTRA_QUIZZES: PartQuiz[] = Array.from({ length: 20 }, (_, i) => {
  const id = 6 + i;
  const tpl = BASE_QUIZZES[i % BASE_QUIZZES.length];
  return { ...tpl, id, title: `${id}. ${tpl.title.replace(/^\d+\.\s*/, "")}` };
});

const QUIZZES: PartQuiz[] = [...BASE_QUIZZES, ...EXTRA_QUIZZES];

function speak(text: string) {
  speakTr(text);
}

interface RobotPartsGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function RobotPartsGame({ solvedIds = [], onSolve }: RobotPartsGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const quiz = QUIZZES[idx];

  const pick = (correct: boolean, label: string) => {
    if (correct) {
      setStatus("right");
      speak(`Harika! Doğru cevap ${label}!`);
      onSolve?.(quiz.id);
    } else {
      setStatus("wrong");
      speak(`Tekrar dene! ${quiz.hint}`);
    }
  };

  return (
    <div className="rounded-3xl border border-cyan-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {QUIZZES.map((q, i) => (
            <button
              key={q.id}
              onClick={() => {
                setIdx(i);
                setStatus("idle");
              }}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-cyan-500 bg-cyan-100 text-cyan-950"
                  : solvedIds.includes(q.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(q.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {q.title}
            </button>
          ))}
        </div>
        <button
          onClick={() => speak(quiz.question)}
          className="inline-flex items-center gap-1 rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Soruyu Dinle
        </button>
      </div>

      <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-5 text-center">
        <span className="text-5xl block mb-2">🤖</span>
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{quiz.question}</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl mx-auto">
        {quiz.options.map((opt) => (
          <button
            key={opt.label}
            onClick={() => pick(opt.isCorrect, opt.label)}
            className="flex flex-col items-center justify-center rounded-3xl border-2 border-slate-200 bg-slate-50 p-6 shadow-sm hover:border-cyan-400 hover:bg-cyan-50 active:scale-95 transition"
          >
            <span className="text-6xl mb-2">{opt.emoji}</span>
            <span className="text-base font-extrabold text-slate-900">{opt.label}</span>
          </button>
        ))}
      </div>

      {status === "right" && (
        <div className="flex items-center justify-center gap-3 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-800">
          <span>🎉 Bravo! Robot parçasını doğru tanıdın!</span>
          {idx < QUIZZES.length - 1 && (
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
        <p className="text-center text-sm font-bold text-rose-600">{quiz.hint} Tekrar dene!</p>
      )}
    </div>
  );
}
