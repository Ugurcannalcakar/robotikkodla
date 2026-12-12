"use client";

import { useState } from "react";
import { Box, CheckCircle2 } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";

interface VarPuzzle {
  id: number;
  title: string;
  code: string;
  varName: string;
  options: number[];
  answer: number;
}

const PUZZLES: VarPuzzle[] = [
  { id: 1, title: "1. İlk Kutu", code: "x = 5\nx = x + 3", varName: "x", options: [8, 6, 9], answer: 8 },
  { id: 2, title: "2. Skor Kutusu", code: "skor = 10\nskor = skor + 5", varName: "skor", options: [12, 15, 20], answer: 15 },
  { id: 3, title: "3. Can Azaldı", code: "can = 5\ncan = can - 2", varName: "can", options: [3, 4, 2], answer: 3 },
  { id: 4, title: "4. İki Katı", code: "a = 4\na = a × 2", varName: "a", options: [6, 10, 8], answer: 8 },
  { id: 5, title: "5. Üzerine Yaz", code: "puan = 7\npuan = 20", varName: "puan", options: [27, 20, 7], answer: 20 },
  { id: 6, title: "6. İki Adım", code: "x = 2\nx = x + 4\nx = x + 1", varName: "x", options: [7, 6, 8], answer: 7 },
  { id: 7, title: "7. Kutu Toplama", code: "a = 3\nb = 5\ntoplam = a + b", varName: "toplam", options: [7, 9, 8], answer: 8 },
  { id: 8, title: "8. Çıkarma", code: "elma = 12\nelma = elma - 4", varName: "elma", options: [8, 9, 6], answer: 8 },
  { id: 9, title: "9. Hız Artışı", code: "hiz = 10\nhiz = hiz + 10\nhiz = hiz - 5", varName: "hiz", options: [15, 20, 25], answer: 15 },
  { id: 10, title: "10. Yarısı", code: "k = 18\nk = k ÷ 2", varName: "k", options: [6, 9, 10], answer: 9 },
  { id: 11, title: "11. Kopyala", code: "a = 9\nb = a\nb = b + 1", varName: "b", options: [10, 9, 11], answer: 10 },
  { id: 12, title: "12. Süre Sayacı", code: "sn = 0\nsn = sn + 15\nsn = sn + 15", varName: "sn", options: [25, 30, 35], answer: 30 },
  { id: 13, title: "13. Çarp ve Topla", code: "n = 3\nn = n × 3\nn = n + 1", varName: "n", options: [10, 9, 12], answer: 10 },
  { id: 14, title: "14. Altın Kutusu", code: "altin = 20\naltin = altin - 6\naltin = altin + 2", varName: "altin", options: [14, 16, 18], answer: 16 },
  { id: 15, title: "15. Pil Durumu", code: "pil = 100\npil = pil - 30", varName: "pil", options: [60, 70, 80], answer: 70 },
  { id: 16, title: "16. Mesafe", code: "cm = 50\ncm = cm ÷ 2\ncm = cm + 5", varName: "cm", options: [30, 25, 35], answer: 30 },
  { id: 17, title: "17. Sıfırlama", code: "sayac = 99\nsayac = 0\nsayac = sayac + 4", varName: "sayac", options: [103, 4, 0], answer: 4 },
  { id: 18, title: "18. Üç Kutu", code: "x = 2\ny = 3\nz = x × y", varName: "z", options: [6, 5, 8], answer: 6 },
  { id: 19, title: "19. Sıcaklık", code: "isi = 22\nisi = isi + 6\nisi = isi - 3", varName: "isi", options: [25, 28, 31], answer: 25 },
  { id: 20, title: "20. Takım Puanı", code: "p = 15\np = p + 10\np = p × 2", varName: "p", options: [35, 50, 40], answer: 50 },
  { id: 21, title: "21. Yıldızlar", code: "y = 8\ny = y + 7", varName: "y", options: [14, 15, 16], answer: 15 },
  { id: 22, title: "22. Geri Adım", code: "konum = 12\nkonum = konum - 5\nkonum = konum - 2", varName: "konum", options: [5, 7, 3], answer: 5 },
  { id: 23, title: "23. Kalan Sayı", code: "t = 14\nt = t - 4\nt = t ÷ 2", varName: "t", options: [10, 5, 7], answer: 5 },
  { id: 24, title: "24. Çift Artış", code: "m = 5\nm = m + m\nm = m + 3", varName: "m", options: [13, 10, 15], answer: 13 },
  { id: 25, title: "25. Şampiyon Kutu", code: "s = 4\ns = s × 5\ns = s - 8", varName: "s", options: [12, 16, 20], answer: 12 },
];

interface VariableBoxGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function VariableBoxGame({ solvedIds = [], onSolve }: VariableBoxGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const p = PUZZLES[idx];
  const displayOptions = [0, 1, 2].map((o) => p.options[(p.id + o) % 3]);

  const pick = (v: number) => {
    setPickedOpt(v);
    if (v === p.answer) {
      setStatus("right");
      onSolve?.(p.id);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {PUZZLES.map((item, i) => (
          <button
            key={item.id}
            onClick={() => { setIdx(i); setStatus("idle"); }}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx ? "border-teal-500 bg-teal-100 text-teal-950" : solvedIds.includes(item.id) ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(item.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {item.title}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-slate-900 p-5 text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400">
          <Box className="h-4 w-4" /> DEĞİŞKEN KUTUSU
        </div>
        <pre className="font-mono text-base sm:text-lg text-cyan-300 whitespace-pre-wrap">{p.code}</pre>
      </div>

      <p className="text-center text-base sm:text-lg font-extrabold text-slate-900">
        Kod çalıştıktan sonra <span className="font-mono text-teal-700">{p.varName}</span> kutusunun içinde hangi sayı olur?
      </p>

      <div className="flex flex-wrap justify-center gap-4">
        {displayOptions.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className={`flex h-20 w-28 items-center justify-center rounded-2xl border-4 text-2xl font-extrabold active:scale-95 transition shadow-sm ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-400 hover:bg-teal-50"
              }`}
            >
              {opt} {isRight && "✓"} {isWrong && "✗"}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! ${p.varName} = ${p.answer}`}
          onNext={idx < PUZZLES.length - 1 ? () => { setIdx(idx + 1); setStatus("idle"); setPickedOpt(null); } : undefined}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Satır satır tekrar takip et." />}
    </div>
  );
}
