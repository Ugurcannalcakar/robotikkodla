"use client";

import { ArrowRight, CalendarDays, CheckCircle2 } from "lucide-react";

interface WeekItem {
  week: number;
  title: string;
  goal: string;
  targetTab: "maze" | "pattern" | "debug" | "sequence" | "sorting" | "memory" | "odd" | "cards" | "report";
  badge: string;
  isDone: boolean;
  progressText: string;
}

interface WeeklyRoadmapProps {
  mazeDone: number;
  patternDone: number;
  debugDone: number;
  sequenceDone: number;
  sortingDone: number;
  memoryDone: number;
  oddDone: number;
  onJump: (tab: WeekItem["targetTab"]) => void;
}

export function WeeklyRoadmap({
  mazeDone,
  patternDone,
  debugDone,
  sequenceDone,
  sortingDone,
  memoryDone,
  oddDone,
  onJump,
}: WeeklyRoadmapProps) {
  const weeks: WeekItem[] = [
    {
      week: 1,
      title: "Yönleri Tanı & İlk Adımlar",
      goal: "Sağ, sol, yukarı, aşağı yönlerini sesli olarak keşfet ve robotu hedefe ulaştır.",
      targetTab: "maze",
      badge: "Labirent",
      isDone: mazeDone >= 3,
      progressText: `${Math.min(mazeDone, 3)}/3 İlk Bölüm`,
    },
    {
      week: 2,
      title: "Örüntü & Renk Dizileri",
      goal: "Tekrarlayan renk ve şekil dizilerini tahmin ederek kuralı bul.",
      targetTab: "pattern",
      badge: "Örüntü",
      isDone: patternDone >= 5,
      progressText: `${patternDone}/10 Bulmaca`,
    },
    {
      week: 3,
      title: "Günlük Hayat Algoritması",
      goal: "Diş fırçalama, çiçek yetiştirme gibi işleri doğru sıraya diz.",
      targetTab: "sequence",
      badge: "Sıralama",
      isDone: sequenceDone >= 4,
      progressText: `${sequenceDone}/8 Görev`,
    },
    {
      week: 4,
      title: "Eğer-İse Mantığına Giriş",
      goal: "Meyve/sebze, uçan/yüzen gibi özelliklere göre doğru sepete ayır.",
      targetTab: "sorting",
      badge: "Ayırma",
      isDone: sortingDone >= 4,
      progressText: `${sortingDone}/8 Oyun`,
    },
    {
      week: 5,
      title: "Dikkat & Farklı Olanı Bul",
      goal: "Görsel ayrım yaparak gruba uymayan nesneyi keşfet.",
      targetTab: "odd",
      badge: "Farklıyı Bul",
      isDone: oddDone >= 4,
      progressText: `${oddDone}/8 Bölüm`,
    },
    {
      week: 6,
      title: "Hafıza & Eşleştirme",
      goal: "Robot parçaları, hayvanlar ve uzay kartlarıyla çalışma belleğini güçlendir.",
      targetTab: "memory",
      badge: "Hafıza",
      isDone: memoryDone >= 3,
      progressText: `${memoryDone}/5 Tema`,
    },
    {
      week: 7,
      title: "Hata Avı (Debugging)",
      goal: "Yanlış verilmiş ok dizilerini test et ve hatalı adımı bulup düzelt.",
      targetTab: "debug",
      badge: "Hata Avı",
      isDone: debugDone >= 3,
      progressText: `${debugDone}/6 Görev`,
    },
    {
      week: 8,
      title: "Döngü Ustası & Gelişim Karnesi",
      goal: "Labirentin 2x Tekrar bölümlerini bitir ve dönem sonu PDF karneni yazdır!",
      targetTab: "report",
      badge: "Karne",
      isDone: mazeDone >= 10,
      progressText: `${mazeDone}/10 Labirent`,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-3">
        <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
          <CalendarDays className="h-5 w-5 text-amber-600" />
          8 Haftalık Okul Öncesi Algoritma Müfredatı
        </div>
        <span className="text-xs font-semibold text-amber-800">
          Anaokulu & Veli Kullanımına Hazır
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {weeks.map((w) => (
          <div
            key={w.week}
            className={`flex flex-col justify-between rounded-2xl border-2 p-5 transition ${
              w.isDone
                ? "border-emerald-300 bg-emerald-50/50"
                : "border-slate-200 bg-white hover:border-amber-300"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                  {w.week}. Hafta • {w.badge}
                </span>
                {w.isDone ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" /> Tamamlandı
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-slate-500">{w.progressText}</span>
                )}
              </div>
              <h3 className="text-base font-bold text-slate-900">{w.title}</h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{w.goal}</p>
            </div>

            <button
              onClick={() => onJump(w.targetTab)}
              className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600 transition w-fit"
            >
              Bu Haftaya Git <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
