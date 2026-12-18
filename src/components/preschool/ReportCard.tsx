"use client";

import { useState } from "react";
import { Award, Printer, Star } from "lucide-react";

interface ReportCardProps {
  mazeDone: number;
  patternDone: number;
  debugDone: number;
  sequenceDone: number;
  sortingDone: number;
  memoryDone: number;
  oddDone: number;
  partsDone: number;
  simonDone: number;
  rhythmDone?: number;
}

export function ReportCard({
  mazeDone,
  patternDone,
  debugDone,
  sequenceDone,
  sortingDone,
  memoryDone,
  oddDone,
  partsDone,
  simonDone,
  rhythmDone = 0,
}: ReportCardProps) {
  const [childName, setChildName] = useState("Minik Mühendis");

  const clamp = (n: number) => Math.min(15, Math.max(0, n));
  const skills = [
    { name: "Ritim Kodlama & Müzikal Sıralama", score: clamp(rhythmDone), total: 15, color: "bg-pink-500" },
    { name: "Yön Kavramı & Döngü (Labirent)", score: clamp(mazeDone), total: 15, color: "bg-amber-500" },
    { name: "Örüntü & Renk/Şekil Algısı", score: clamp(patternDone), total: 15, color: "bg-emerald-500" },
    { name: "Problem Çözme & Hata Ayıklama", score: clamp(debugDone), total: 15, color: "bg-purple-500" },
    { name: "Sıralama (Günlük Hayat Algoritması)", score: clamp(sequenceDone), total: 15, color: "bg-sky-500" },
    { name: "Sınıflandırma (Eğer-İse Mantığı)", score: clamp(sortingDone), total: 15, color: "bg-rose-500" },
    { name: "Hafıza & Eşleştirme", score: clamp(memoryDone), total: 15, color: "bg-indigo-500" },
    { name: "Dikkat & Farklı Olanı Bulma", score: clamp(oddDone), total: 15, color: "bg-teal-500" },
    { name: "Robot Parçalarını Tanıma", score: clamp(partsDone), total: 15, color: "bg-cyan-500" },
    { name: "Sesli Komut & Hafıza (Robot Söyledi)", score: clamp(simonDone), total: 15, color: "bg-orange-500" },
  ];

  const totalStars = skills.reduce((sum, s) => sum + s.score, 0);
  const maxStars = skills.length * 15;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div className="flex items-center gap-2">
          <label className="text-sm font-semibold text-slate-700">Öğrenci Adı:</label>
          <input
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
          />
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
        >
          <Printer className="h-4 w-4" /> Gelişim Karnesini Yazdır / PDF
        </button>
      </div>

      <div className="rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-8 sm:p-10 shadow-md space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200 pb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-700">
              robotikkodla.com • Okul Öncesi (4–6 Yaş)
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-1">
              Algoritmik Düşünme Gelişim Karnesi
            </h2>
            <p className="text-base font-semibold text-indigo-700 mt-1">
              Öğrenci: {childName}
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-3 text-slate-950 font-extrabold shadow-sm">
            <Award className="h-7 w-7" />
            <span className="text-xl">{totalStars} / {maxStars}</span>
            <Star className="h-5 w-5 fill-slate-950" />
          </div>
        </div>

        <div className="space-y-4">
          {skills.map((s) => {
            const pct = Math.round((s.score / s.total) * 100);
            return (
              <div key={s.name} className="space-y-1.5">
                <div className="flex justify-between text-sm font-bold text-slate-800">
                  <span>{s.name}</span>
                  <span>{s.score} / {s.total} Bölüm ({pct}%)</span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full rounded-full transition-all ${s.color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-white/80 border border-slate-200 p-4 text-sm text-slate-700">
          {totalStars >= 100
            ? "🌟 Olağanüstü! Algoritmik düşünme, dikkat, hafıza ve problem çözme becerileri çok güçlü."
            : totalStars >= 30
            ? "👏 Harika ilerleme! 10 farklı oyun kategorisinde çok güzel adımlar atıyor."
            : "🌱 Harika bir başlangıç! Sesli yön ve eşleştirme oyunlarıyla temeller atılıyor."}
        </div>
      </div>
    </div>
  );
}
