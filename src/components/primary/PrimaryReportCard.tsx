"use client";

import { useState } from "react";
import { Award, Printer, Star } from "lucide-react";

interface PrimaryReportCardProps {
  blocksDone: number;
  numbersDone: number;
  condDone: number;
  quizDone: number;
  binaryDone: number;
  coordDone: number;
  loopDone: number;
  debugDone: number;
  varsDone: number;
  logicDone: number;
  pixelDone: number;
  flowDone: number;
  lineDone?: number;
  smartHomeDone?: number;
}

export function PrimaryReportCard({
  blocksDone,
  numbersDone,
  condDone,
  quizDone,
  binaryDone,
  coordDone,
  loopDone,
  debugDone,
  varsDone,
  logicDone,
  pixelDone,
  flowDone,
  lineDone = 0,
  smartHomeDone = 0,
}: PrimaryReportCardProps) {
  const [studentName, setStudentName] = useState("Genç Kodlayıcı");

  const clamp = (n: number) => Math.min(15, Math.max(0, n));
  const skills = [
    { name: "Çizgi İzleyen Robot Pisti", score: clamp(lineDone), total: 15, color: "bg-sky-600" },
    { name: "Akıllı Ev Mimarı (Sensör Kuralları)", score: clamp(smartHomeDone), total: 15, color: "bg-emerald-600" },
    { name: "Blok Kodlama & Döngüler", score: clamp(blocksDone), total: 15, color: "bg-emerald-500" },
    { name: "Sayısal Örüntü & Kod Matematiği", score: clamp(numbersDone), total: 15, color: "bg-indigo-500" },
    { name: "Koşul (Eğer-İse) Mantığı", score: clamp(condDone), total: 15, color: "bg-amber-500" },
    { name: "Robotik & Algoritma Bilgisi", score: clamp(quizDone), total: 15, color: "bg-cyan-500" },
    { name: "İkili Kod (0 ve 1) Sistemi", score: clamp(binaryDone), total: 15, color: "bg-violet-500" },
    { name: "Koordinat & Konum (x, y)", score: clamp(coordDone), total: 15, color: "bg-sky-500" },
    { name: "Döngü Matematiği", score: clamp(loopDone), total: 15, color: "bg-orange-500" },
    { name: "Hata Avı & Debugging", score: clamp(debugDone), total: 15, color: "bg-rose-500" },
    { name: "Değişken Kutusu", score: clamp(varsDone), total: 15, color: "bg-teal-500" },
    { name: "Mantık Kapıları (VE/VEYA/DEĞİL)", score: clamp(logicDone), total: 15, color: "bg-fuchsia-500" },
    { name: "Piksel Kodlama (4×4)", score: clamp(pixelDone), total: 15, color: "bg-pink-500" },
    { name: "Akış Sıralama", score: clamp(flowDone), total: 15, color: "bg-lime-600" },
  ];

  const total = skills.reduce((sum, s) => sum + s.score, 0);
  const max = skills.length * 15;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-700">Öğrenci Adı:</label>
          <input
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
          />
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
        >
          <Printer className="h-4 w-4" /> Gelişim Karnesini Yazdır / PDF
        </button>
      </div>

      <div className="rounded-3xl border-4 border-emerald-300 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-8 sm:p-10 shadow-md space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-200 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              robotikkodla.com • İlkokul (7–10 Yaş)
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
              Blok Kodlama & Robotik Gelişim Karnesi
            </h2>
            <p className="text-base font-semibold text-indigo-700 mt-1">Öğrenci: {studentName}</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-white font-extrabold shadow-sm">
            <Award className="h-7 w-7" />
            <span className="text-xl">{total} / {max}</span>
            <Star className="h-5 w-5 fill-white" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {skills.map((s) => {
            const pct = Math.round((s.score / s.total) * 100);
            return (
              <div key={s.name} className="space-y-1">
                <div className="flex justify-between text-xs sm:text-sm font-bold text-slate-800">
                  <span>{s.name}</span>
                  <span>{s.score}/{s.total}</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full rounded-full transition-all ${s.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white/80 border border-slate-200 p-4 text-sm text-slate-700">
          {total >= 150
            ? "🌟 Müthiş! Artık Ortaokul seviyesindeki Arduino Devre Stüdyosu'na hazırsın!"
            : total >= 50
            ? "👏 Harika ilerleme! 14 farklı kodlama kategorisinde çok güçlü adımlar atıyorsun."
            : "🚀 Harika bir başlangıç! Blok görevleriyle kodlama yolculuğuna başladın."}
        </div>
      </div>
    </div>
  );
}
