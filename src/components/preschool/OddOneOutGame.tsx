"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";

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
  { id: 9, title: "9. Sebzeler", items: ["🥕", "🥦", "🌽", "🍦"], answerIdx: 3, hint: "Biri sebze değil!" },
  { id: 10, title: "10. Araçlar", items: ["🚗", "🚌", "🚂", "🍎"], answerIdx: 3, hint: "Biri araç değil!" },
  { id: 11, title: "11. Müzik", items: ["🥁", "🎸", "🎹", "🧦"], answerIdx: 3, hint: "Biri müzik aleti değil!" },
  { id: 12, title: "12. Okul", items: ["📚", "✏️", "🎒", "🐶"], answerIdx: 3, hint: "Biri okul eşyası değil!" },
  { id: 13, title: "13. Uzay", items: ["🚀", "🪐", "☄️", "🍌"], answerIdx: 3, hint: "Biri uzayda olmaz!" },
  { id: 14, title: "14. Spor", items: ["⚽", "🏀", "🎾", "🛏️"], answerIdx: 3, hint: "Biri spor topu değil!" },
  { id: 15, title: "15. Çiçekler", items: ["🌻", "🌹", "🌷", "🔨"], answerIdx: 3, hint: "Biri çiçek değil!" },
  { id: 16, title: "16. Kıyafet", items: ["👕", "👖", "🧥", "🍉"], answerIdx: 3, hint: "Biri kıyafet değil!" },
  { id: 17, title: "17. Böcekler", items: ["🐝", "🦋", "🐞", "🚁"], answerIdx: 3, hint: "Biri böcek değil!" },
  { id: 18, title: "18. Yaz", items: ["🕶️", "🏖️", "🍉", "⛄"], answerIdx: 3, hint: "Biri kışa ait!" },
  { id: 19, title: "19. Işıklar", items: ["💡", "🔦", "🕯️", "🥦"], answerIdx: 3, hint: "Biri ışık vermez!" },
  { id: 20, title: "20. Tatlılar", items: ["🍰", "🍩", "🍪", "🧅"], answerIdx: 3, hint: "Biri tatlı değil!" },
  { id: 21, title: "21. Kuşlar", items: ["🦅", "🦉", "🐧", "🐟"], answerIdx: 3, hint: "Biri kuş değil!" },
  { id: 22, title: "22. Mobilya", items: ["🪑", "🛋️", "🛏️", "🌈"], answerIdx: 3, hint: "Biri mobilya değil!" },
  { id: 23, title: "23. Hava", items: ["🌧️", "⚡", "🌪️", "🍰"], answerIdx: 3, hint: "Biri hava olayı değil!" },
  { id: 24, title: "24. Kodlama", items: ["💻", "🤖", "⚙️", "🥕"], answerIdx: 3, hint: "Biri teknoloji değil!" },
  { id: 25, title: "25. Madalya", items: ["🥇", "🥈", "🥉", "🧱"], answerIdx: 3, hint: "Biri ödül değil!" },
];

interface OddOneOutGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function shuffleOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function OddOneOutGame({ solvedIds = [], onSolve }: OddOneOutGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3]);
  const level = LEVELS[idx];

  useEffect(() => {
    setOrder(shuffleOrder(level.items.length));
  }, [idx, level.items.length]);

  const pick = (displayIdx: number) => {
    const origIdx = order[displayIdx] ?? displayIdx;
    setPickedIdx(displayIdx);
    if (origIdx === level.answerIdx) {
      setStatus("right");
      speakTr("Harika! Farklı olanı hemen buldun!");
      onSolve?.(level.id);
    } else {
      setStatus("wrong");
      speakTr("Tekrar bak! " + level.hint);
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {LEVELS.map((l, i) => (
            <button
              key={l.id}
              onClick={() => {
                setIdx(i);
                setStatus("idle");
              }}
              className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                i === idx
                  ? "border-teal-500 bg-teal-100 text-teal-950"
                  : solvedIds.includes(l.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solvedIds.includes(l.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {l.id}
            </button>
          ))}
        </div>
        <button
          onClick={() => speakTr(`Hangisi farklı? ${level.hint}`)}
          className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <p className="text-center text-base font-bold text-slate-700">
        {level.title} — Hangisi <span className="text-teal-700 underline">farklı</span>?
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4 max-w-2xl mx-auto">
        {order.map((origIdx, displayIdx) => {
          const item = level.items[origIdx];
          const isPicked = pickedIdx === displayIdx;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={`${level.id}-${origIdx}`}
              onClick={() => pick(displayIdx)}
              className={`relative flex h-36 sm:h-40 items-center justify-center rounded-3xl border-2 border-b-4 text-7xl shadow-sm active:translate-y-0.5 transition p-3 ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-teal-50"
              }`}
            >
              <GameToken value={item} className="h-20 w-20 sm:h-24 sm:w-24" />
              {isRight && <span className="absolute right-2 top-1 text-xl font-extrabold">✓</span>}
              {isWrong && <span className="absolute right-2 top-1 text-xl font-extrabold">✗</span>}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Farklı olanı buldun!"
          onNext={idx < LEVELS.length - 1 ? () => { setIdx(idx + 1); setStatus("idle"); setPickedIdx(null); } : undefined}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message={`Yanlış! ${level.hint}`} />}
    </div>
  );
}
