"use client";

import { useState } from "react";
import { CheckCircle2, Cpu } from "lucide-react";

interface QuizQ {
  id: number;
  title: string;
  q: string;
  options: string[];
  answerIdx: number;
  explain: string;
}

const QUESTIONS: QuizQ[] = [
  { id: 1, title: "1. Algoritma Nedir?", q: "Bir sorunu çözmek için izlenen adım adım yola ne denir?", options: ["Pil", "Algoritma", "Ekran"], answerIdx: 1, explain: "Algoritma, bir işi başarmak için sırayla yazılan talimatlardır." },
  { id: 2, title: "2. Hata (Bug)", q: "Bilgisayar veya robot kodundaki hataya ne ad verilir?", options: ["Bug (Hata)", "LED", "Sensör"], answerIdx: 0, explain: "Kod hatalarına 'bug', onları düzeltmeye 'debugging' denir." },
  { id: 3, title: "3. Döngü (Loop)", q: "Aynı komutu tekrar tekrar çalıştıran blok hangisidir?", options: ["Bekle", "Sil", "Tekrarla (Döngü)"], answerIdx: 2, explain: "Döngüler sayesinde uzun kodları kısacık yazabiliriz!" },
  { id: 4, title: "4. Sensör Görevi", q: "Robotun çevresini algılamasını sağlayan parça hangisidir?", options: ["Kutu", "Sensör", "Bant"], answerIdx: 1, explain: "Sensörler robotun gözü, kulağı ve dokunma duyusudur." },
  { id: 5, title: "5. LED Nedir?", q: "Elektrik verilince ışık yayan küçük elektronik parça hangisidir?", options: ["Motor", "Kablo", "LED"], answerIdx: 2, explain: "LED'ler çok az enerji harcayarak parlak ışık verir." },
  { id: 6, title: "6. Direnç Neden Lazım?", q: "LED'in yanmasını önlemek için devreye ne bağlanır?", options: ["Direnç", "Mıknatıs", "Pil"], answerIdx: 0, explain: "Direnç elektrik akımını sınırlandırarak LED'i korur." },
  { id: 7, title: "7. İkili Sistem", q: "Bilgisayarlar her bilgiyi hangi iki rakamla saklar?", options: ["5 ve 9", "0 ve 1", "2 ve 8"], answerIdx: 1, explain: "Bilgisayar dili (binary) sadece 0 (kapalı) ve 1 (açık) kullanır." },
  { id: 8, title: "8. Çıkış Birimi", q: "Aşağıdakilerden hangisi bir ÇIKIŞ (Output) elemanıdır?", options: ["Buton", "Işık Sensörü", "Hoparlör / LED"], answerIdx: 2, explain: "LED ve hoparlör dışarıya ışık veya ses verir." },
  { id: 9, title: "9. Giriş Birimi", q: "Aşağıdakilerden hangisi bir GİRİŞ (Input) elemanıdır?", options: ["Basmalı Buton", "LED", "Servo Motor"], answerIdx: 0, explain: "Buton dışarıdan komut alarak karta bilgi gönderir." },
  { id: 10, title: "10. Servo Motor", q: "Robot kolun 0°–180° arasında hassas dönmesini sağlayan motor?", options: ["Fener", "Servo Motor", "Buzzer"], answerIdx: 1, explain: "Servo motor verilen açıya dönüp orada sabit kalır." },
];

interface PrimaryQuizGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PrimaryQuizGame({ solvedIds = [], onSolve }: PrimaryQuizGameProps) {
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const q = QUESTIONS[idx];

  const pick = (i: number) => {
    if (i === q.answerIdx) {
      setStatus("right");
      onSolve?.(q.id);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-cyan-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {QUESTIONS.map((item, i) => (
          <button
            key={item.id}
            onClick={() => {
              setIdx(i);
              setStatus("idle");
            }}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx
                ? "border-cyan-500 bg-cyan-100 text-cyan-950"
                : solvedIds.includes(item.id)
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(item.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {item.title}
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-cyan-50 border border-cyan-200 p-6 text-center space-y-2">
        <Cpu className="h-8 w-8 text-cyan-600 mx-auto" />
        <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{q.q}</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto">
        {q.options.map((opt, i) => (
          <button
            key={opt}
            onClick={() => pick(i)}
            className="rounded-2xl border-2 border-slate-200 bg-slate-50 px-5 py-4 text-base font-extrabold text-slate-900 hover:border-cyan-400 hover:bg-cyan-50 active:scale-95 transition"
          >
            {opt}
          </button>
        ))}
      </div>

      {status === "right" && (
        <div className="flex flex-col items-center gap-2 rounded-xl bg-emerald-100 px-4 py-3 text-sm font-bold text-emerald-900 text-center">
          <span>🎉 Doğru! {q.explain}</span>
          {idx < QUESTIONS.length - 1 && (
            <button onClick={() => { setIdx(idx + 1); setStatus("idle"); }} className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white">
              Sonraki →
            </button>
          )}
        </div>
      )}
      {status === "wrong" && <p className="text-center text-sm font-bold text-rose-600">Tekrar düşün, başarabilirsin!</p>}
    </div>
  );
}
