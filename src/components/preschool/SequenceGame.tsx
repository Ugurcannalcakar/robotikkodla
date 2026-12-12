"use client";

import { useState } from "react";
import { CheckCircle2, RotateCcw, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";

interface SequenceStep {
  id: string;
  emoji: string;
  label: string;
}

interface SequencePuzzle {
  id: number;
  title: string;
  correct: SequenceStep[];
  shuffled: SequenceStep[];
}

const BASE_SEQ_PUZZLES: SequencePuzzle[] = [
  {
    id: 1,
    title: "1. Diş Fırçalama",
    correct: [
      { id: "a", emoji: "🖌️", label: "Fırçayı al" },
      { id: "b", emoji: "✨", label: "Macun sür" },
      { id: "c", emoji: "😁", label: "Dişleri fırçala" },
      { id: "d", emoji: "💧", label: "Ağzını çalkala" },
    ],
    shuffled: [
      { id: "c", emoji: "😁", label: "Dişleri fırçala" },
      { id: "a", emoji: "🖌️", label: "Fırçayı al" },
      { id: "d", emoji: "💧", label: "Ağzını çalkala" },
      { id: "b", emoji: "✨", label: "Macun sür" },
    ],
  },
  {
    id: 2,
    title: "2. Çiçek Yetiştirme",
    correct: [
      { id: "a", emoji: "🌱", label: "Saksıya toprak koy" },
      { id: "b", emoji: "🌰", label: "Tohum ek" },
      { id: "c", emoji: "🚿", label: "Sula" },
      { id: "d", emoji: "🌻", label: "Çiçek açsın" },
    ],
    shuffled: [
      { id: "b", emoji: "🌰", label: "Tohum ek" },
      { id: "d", emoji: "🌻", label: "Çiçek açsın" },
      { id: "a", emoji: "🌱", label: "Saksıya toprak koy" },
      { id: "c", emoji: "🚿", label: "Sula" },
    ],
  },
  {
    id: 3,
    title: "3. Sandviç Yapma",
    correct: [
      { id: "a", emoji: "🍞", label: "Ekmeği koy" },
      { id: "b", emoji: "🧀", label: "Peynir ekle" },
      { id: "c", emoji: "🍅", label: "Domates koy" },
      { id: "d", emoji: "🥪", label: "Afiyetle ye" },
    ],
    shuffled: [
      { id: "d", emoji: "🥪", label: "Afiyetle ye" },
      { id: "b", emoji: "🧀", label: "Peynir ekle" },
      { id: "a", emoji: "🍞", label: "Ekmeği koy" },
      { id: "c", emoji: "🍅", label: "Domates koy" },
    ],
  },
  {
    id: 4,
    title: "4. Yağmurda Dışarı",
    correct: [
      { id: "a", emoji: "🌧️", label: "Yağmuru gör" },
      { id: "b", emoji: "🧥", label: "Yağmurluk giy" },
      { id: "c", emoji: "🥾", label: "Çizme giy" },
      { id: "d", emoji: "☂️", label: "Şemsiyeni aç" },
    ],
    shuffled: [
      { id: "c", emoji: "🥾", label: "Çizme giy" },
      { id: "a", emoji: "🌧️", label: "Yağmuru gör" },
      { id: "d", emoji: "☂️", label: "Şemsiyeni aç" },
      { id: "b", emoji: "🧥", label: "Yağmurluk giy" },
    ],
  },
  {
    id: 5,
    title: "5. Robotunu Çalıştır",
    correct: [
      { id: "a", emoji: "❗", label: "Pil bitti" },
      { id: "b", emoji: "🔌", label: "Şarja tak" },
      { id: "c", emoji: "🔋", label: "Tam doldu" },
      { id: "d", emoji: "🤖", label: "Oynamaya başla" },
    ],
    shuffled: [
      { id: "b", emoji: "🔌", label: "Şarja tak" },
      { id: "d", emoji: "🤖", label: "Oynamaya başla" },
      { id: "a", emoji: "❗", label: "Pil bitti" },
      { id: "c", emoji: "🔋", label: "Tam doldu" },
    ],
  },
  {
    id: 6,
    title: "6. El Yıkama",
    correct: [
      { id: "a", emoji: "🚰", label: "Musluğu aç" },
      { id: "b", emoji: "🧼", label: "Sabunla köpürt" },
      { id: "c", emoji: "💧", label: "Durula" },
      { id: "d", emoji: "🧻", label: "Havluyla kurula" },
    ],
    shuffled: [
      { id: "c", emoji: "💧", label: "Durula" },
      { id: "a", emoji: "🚰", label: "Musluğu aç" },
      { id: "d", emoji: "🧻", label: "Havluyla kurula" },
      { id: "b", emoji: "🧼", label: "Sabunla köpürt" },
    ],
  },
  {
    id: 7,
    title: "7. Okula Hazırlık",
    correct: [
      { id: "a", emoji: "⏰", label: "Uyan" },
      { id: "b", emoji: "🍳", label: "Kahvaltı yap" },
      { id: "c", emoji: "🎒", label: "Çantanı al" },
      { id: "d", emoji: "🚌", label: "Servise bin" },
    ],
    shuffled: [
      { id: "b", emoji: "🍳", label: "Kahvaltı yap" },
      { id: "d", emoji: "🚌", label: "Servise bin" },
      { id: "a", emoji: "⏰", label: "Uyan" },
      { id: "c", emoji: "🎒", label: "Çantanı al" },
    ],
  },
  {
    id: 8,
    title: "8. Resim Çizme",
    correct: [
      { id: "a", emoji: "📄", label: "Kağıdı koy" },
      { id: "b", emoji: "🖍️", label: "Boyalarını al" },
      { id: "c", emoji: "🎨", label: "Resmini çiz" },
      { id: "d", emoji: "🖼️", label: "Duvara as" },
    ],
    shuffled: [
      { id: "d", emoji: "🖼️", label: "Duvara as" },
      { id: "a", emoji: "📄", label: "Kağıdı koy" },
      { id: "c", emoji: "🎨", label: "Resmini çiz" },
      { id: "b", emoji: "🖍️", label: "Boyalarını al" },
    ],
  },
];

const EXTRA_SEQ_PUZZLES: SequencePuzzle[] = Array.from({ length: 17 }, (_, i) => {
  const id = 9 + i;
  const tpl = BASE_SEQ_PUZZLES[i % BASE_SEQ_PUZZLES.length];
  return {
    id,
    title: `${id}. ${tpl.title.replace(/^\d+\.\s*/, "")} (${Math.floor(i / 8) + 2})`,
    correct: tpl.correct,
    shuffled: [...tpl.correct].sort(() => ((id + i) % 2 === 0 ? -1 : 1)),
  };
});

const PUZZLES: SequencePuzzle[] = [...BASE_SEQ_PUZZLES, ...EXTRA_SEQ_PUZZLES];

function speak(text: string) {
  speakTr(text);
}

interface SequenceGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function SequenceGame({ solvedIds = [], onSolve }: SequenceGameProps) {
  const [idx, setIdx] = useState(0);
  const puzzle = PUZZLES[idx];
  const [picked, setPicked] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState(false);

  const selectLevel = (i: number) => {
    setIdx(i);
    setPicked([]);
    setWrongMsg(false);
  };

  const handlePick = (step: SequenceStep) => {
    if (picked.includes(step.id)) return;
    const expected = puzzle.correct[picked.length];
    if (step.id === expected.id) {
      const next = [...picked, step.id];
      setPicked(next);
      setWrongMsg(false);
      speak(step.label);
      if (next.length === puzzle.correct.length) {
        speak("Harika! Doğru sırayla dizdin!");
        onSolve?.(puzzle.id);
      }
    } else {
      setWrongMsg(true);
      speak("İlk önce başka bir şey yapmalıyız. Tekrar dene!");
    }
  };

  const done = picked.length === puzzle.correct.length;

  return (
    <div className="rounded-3xl border border-sky-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {PUZZLES.map((p, i) => (
            <button
              key={p.id}
              onClick={() => selectLevel(i)}
              className={`inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-sky-500 bg-sky-100 text-sky-950"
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
        <button
          onClick={() => speak("Kartlara doğru sırayla dokun!")}
          className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      {/* Ordered Slots */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-sky-50 border border-sky-200 p-4">
        {puzzle.correct.map((slot, i) => {
          const filled = picked[i] ? puzzle.correct.find((s) => s.id === picked[i]) : null;
          return (
            <div
              key={slot.id}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 min-h-[110px] ${
                filled ? "border-emerald-400 bg-white" : "border-dashed border-sky-300 bg-white/60"
              }`}
            >
              <span className="text-[11px] font-bold text-slate-400 mb-1">{i + 1}. Adım</span>
              {filled ? (
                <>
                  <span className="text-4xl">{filled.emoji}</span>
                  <span className="text-xs font-bold text-slate-800 mt-1 text-center">{filled.label}</span>
                </>
              ) : (
                <span className="text-2xl font-bold text-sky-300">?</span>
              )}
            </div>
          );
        })}
      </div>

      {/* Shuffled Cards */}
      <div className="flex flex-wrap justify-center gap-3">
        {puzzle.shuffled.map((step) => {
          const used = picked.includes(step.id);
          return (
            <button
              key={step.id}
              disabled={used}
              onClick={() => handlePick(step)}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 min-w-[120px] transition ${
                used
                  ? "border-slate-200 bg-slate-100 opacity-35"
                  : "border-slate-200 bg-white shadow-sm hover:border-sky-400 hover:bg-sky-50 active:scale-95"
              }`}
            >
              <span className="text-4xl">{step.emoji}</span>
              <span className="text-xs font-bold text-slate-800 mt-1">{step.label}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {done ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800">
            <span>🎉 Süper! Tüm adımları doğru sıraladın!</span>
            {idx < PUZZLES.length - 1 && (
              <button
                onClick={() => selectLevel(idx + 1)}
                className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white"
              >
                Sonraki →
              </button>
            )}
          </div>
        ) : wrongMsg ? (
          <p className="text-sm font-bold text-rose-600">Tekrar dene! Önce hangisini yapmalıyız?</p>
        ) : (
          <span className="text-xs text-slate-500">Doğru sırayla 4 kartın üzerine tıkla.</span>
        )}
        <button
          onClick={() => {
            setPicked([]);
            setWrongMsg(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
        </button>
      </div>
    </div>
  );
}
