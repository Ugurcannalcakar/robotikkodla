"use client";

import { useState } from "react";
import { CheckCircle2, Repeat } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";

interface LoopPuzzle {
  id: number;
  title: string;
  code: string;
  question: string;
  options: number[];
  answer: number;
}

const PUZZLES: LoopPuzzle[] = [
  { id: 1, title: "1. İlk Döngü", code: "TEKRARLA 3 KEZ:\n  2 adım ileri git", question: "Robot toplam kaç adım ileri gitti?", options: [5, 6, 8], answer: 6 },
  { id: 2, title: "2. Yıldız Topla", code: "TEKRARLA 4 KEZ:\n  2 yıldız topla", question: "Toplam kaç yıldız toplandı?", options: [6, 8, 10], answer: 8 },
  { id: 3, title: "3. Puan Artışı", code: "puan = 0\nTEKRARLA 5 KEZ:\n  puan + 3", question: "Oyun sonunda puan kaç olur?", options: [12, 15, 18], answer: 15 },
  { id: 4, title: "4. İleri ve Geri", code: "TEKRARLA 2 KEZ:\n  4 ileri, 1 geri", question: "Robot baştan kaç adım ilerledi?", options: [5, 6, 8], answer: 6 },
  { id: 5, title: "5. LED Sayacı", code: "TEKRARLA 6 KEZ:\n  LED'i 1 kez yak-söndür", question: "LED toplam kaç kez yandı?", options: [5, 6, 12], answer: 6 },
  { id: 6, title: "6. Elma Sepeti", code: "sepet = 2\nTEKRARLA 3 KEZ:\n  sepete 4 elma ekle", question: "Sepette toplam kaç elma olur?", options: [12, 14, 16], answer: 14 },
  { id: 7, title: "7. Geri Sayım", code: "sayac = 20\nTEKRARLA 4 KEZ:\n  sayac - 3", question: "Sayacın son değeri kaç olur?", options: [6, 8, 10], answer: 8 },
  { id: 8, title: "8. Kare Çizimi", code: "TEKRARLA 4 KEZ:\n  5 cm çiz, 90° dön", question: "Toplam kaç cm çizgi çizildi?", options: [16, 20, 24], answer: 20 },
  { id: 9, title: "9. Zıplayan Robot", code: "TEKRARLA 7 KEZ:\n  2 kez zıpla", question: "Robot toplam kaç kez zıpladı?", options: [12, 14, 16], answer: 14 },
  { id: 10, title: "10. Pil Şarjı", code: "pil = 10\nTEKRARLA 5 KEZ:\n  pil + 10", question: "Robotun pili yüzde kaç olur?", options: [50, 60, 70], answer: 60 },
  { id: 11, title: "11. Çift Bip", code: "TEKRARLA 3 KEZ:\n  3 kez bip çal", question: "Hoparlör kaç kez bipledi?", options: [6, 9, 12], answer: 9 },
  { id: 12, title: "12. Üçgen Çiz", code: "TEKRARLA 3 KEZ:\n  6 cm çiz, 120° dön", question: "Toplam çevre kaç cm olur?", options: [15, 18, 21], answer: 18 },
  { id: 13, title: "13. Elmas Kaybı", code: "elmas = 15\nTEKRARLA 3 KEZ:\n  2 elmas harca", question: "Geriye kaç elmas kalır?", options: [6, 9, 12], answer: 9 },
  { id: 14, title: "14. Altıgen", code: "TEKRARLA 6 KEZ:\n  3 cm çiz", question: "Altıgenin çevresi kaç cm?", options: [12, 18, 24], answer: 18 },
  { id: 15, title: "15. Hızlı Koşu", code: "TEKRARLA 4 KEZ:\n  5 adım ileri, 2 geri", question: "Robot kaç adım ilerlemiş olur?", options: [10, 12, 14], answer: 12 },
  { id: 16, title: "16. Süre Hesabı", code: "TEKRARLA 5 KEZ:\n  2 saniye bekle", question: "Toplam kaç saniye beklenir?", options: [8, 10, 12], answer: 10 },
  { id: 17, title: "17. İkişer Artış", code: "sayi = 1\nTEKRARLA 4 KEZ:\n  sayi + 2", question: "Sayı en son kaç olur?", options: [7, 9, 11], answer: 9 },
  { id: 18, title: "18. Çiçek Sulama", code: "TEKRARLA 8 KEZ:\n  2 damla su ver", question: "Toplam kaç damla su verildi?", options: [14, 16, 18], answer: 16 },
  { id: 19, title: "19. Skor Bonusu", code: "skor = 5\nTEKRARLA 3 KEZ:\n  skor + 5", question: "Skor en son kaç olur?", options: [15, 20, 25], answer: 20 },
  { id: 20, title: "20. Geri Gidiş", code: "konum = 30\nTEKRARLA 5 KEZ:\n  konum - 4", question: "Son konum kaç olur?", options: [8, 10, 12], answer: 10 },
  { id: 21, title: "21. İki Katı", code: "x = 1\nTEKRARLA 3 KEZ:\n  x = x × 2", question: "x değeri en son kaç olur?", options: [6, 8, 12], answer: 8 },
  { id: 22, title: "22. Beşgen Çiz", code: "TEKRARLA 5 KEZ:\n  4 cm çiz", question: "Toplam çizgi uzunluğu kaç cm?", options: [16, 20, 25], answer: 20 },
  { id: 23, title: "23. Kutu Taşıma", code: "TEKRARLA 6 KEZ:\n  3 kutu taşı", question: "Toplam kaç kutu taşındı?", options: [15, 18, 21], answer: 18 },
  { id: 24, title: "24. Çift Dönüş", code: "TEKRARLA 4 KEZ:\n  1 kez zıpla, 2 kez alkışla", question: "Toplam kaç kez alkışlandı?", options: [4, 8, 12], answer: 8 },
  { id: 25, title: "25. Final Döngü", code: "puan = 10\nTEKRARLA 4 KEZ:\n  puan + 5, sonra 1 çıkar", question: "En son puan kaç olur?", options: [24, 26, 30], answer: 26 },
];

interface LoopMathGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function LoopMathGame({ solvedIds = [], onSolve }: LoopMathGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const puzzle = PUZZLES[idx];
  const displayOptions = [0, 1, 2].map((o) => puzzle.options[(puzzle.id * 2 + o) % 3]);

  const pick = (val: number) => {
    setPickedOpt(val);
    if (val === puzzle.answer) {
      setStatus("right");
      onSolve?.(puzzle.id);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-orange-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {PUZZLES.map((p, i) => (
          <button
            key={p.id}
            onClick={() => {
              setIdx(i);
              setStatus("idle");
            }}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx
                ? "border-orange-500 bg-orange-100 text-orange-950"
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

      <div className="rounded-2xl bg-slate-900 p-5 text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-400">
          <Repeat className="h-4 w-4" /> DÖNGÜ KODU
        </div>
        <pre className="font-mono text-sm sm:text-base text-amber-300 whitespace-pre-wrap">{puzzle.code}</pre>
      </div>

      <p className="text-center text-base sm:text-lg font-extrabold text-slate-900">{puzzle.question}</p>

      <div className="flex flex-wrap justify-center gap-4">
        {displayOptions.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className={`relative flex h-20 w-28 items-center justify-center rounded-2xl border-4 text-2xl font-extrabold active:scale-95 transition shadow-sm ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-orange-400 hover:bg-orange-50"
              }`}
            >
              {opt}
              {isRight && <span className="ml-1.5 text-lg">✓</span>}
              {isWrong && <span className="ml-1.5 text-lg">✗</span>}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru hesapladın!"
          onNext={idx < PUZZLES.length - 1 ? () => { setIdx(idx + 1); setStatus("idle"); setPickedOpt(null); } : undefined}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Tekrar sayıp dene." />}
    </div>
  );
}
