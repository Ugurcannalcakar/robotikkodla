"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Clock, Crown, Trophy, Zap } from "lucide-react";
import { WeeklyScoreEntry, loadPlatformData } from "@/lib/platformStore";

interface WeeklyLeaderboardProps {
  week?: number;
  refreshKey?: number;
  showCta?: boolean;
}

export function WeeklyLeaderboard({
  week = 1,
  refreshKey = 0,
  showCta = false,
}: WeeklyLeaderboardProps) {
  const [entries, setEntries] = useState<WeeklyScoreEntry[]>([]);

  useEffect(() => {
    const data = loadPlatformData();
    const list = data.weeklyScores
      .filter((s) => s.week === week)
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        return a.totalTimeMs - b.totalTimeMs;
      })
      .slice(0, 10);
    setEntries(list);
  }, [week, refreshKey]);

  const medalFor = (idx: number) => {
    if (idx === 0) return { label: "🥇", bg: "bg-amber-50 border-amber-300", pts: "text-amber-700" };
    if (idx === 1) return { label: "🥈", bg: "bg-slate-50 border-slate-300", pts: "text-slate-700" };
    if (idx === 2) return { label: "🥉", bg: "bg-orange-50 border-orange-300", pts: "text-orange-700" };
    return { label: `#${idx + 1}`, bg: "bg-white border-slate-200", pts: "text-indigo-700" };
  };

  return (
    <div className="rounded-3xl border-2 border-amber-200 bg-gradient-to-br from-amber-50/70 via-white to-indigo-50/50 p-5 sm:p-7 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
              <Crown className="h-3.5 w-3.5" />
              Haftanın En İyileri • {week}. Hafta
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Hız &amp; Doğruluk Puan Tablosu
            </h2>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-white px-3 py-1 text-xs font-bold text-indigo-700 shadow-sm">
          <Zap className="h-3.5 w-3.5 text-amber-500" />
          Hızlı + Doğru = Yüksek Puan
        </span>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 p-6 text-center">
          <Award className="mx-auto mb-2 h-8 w-8 text-slate-300" />
          <p className="text-sm font-bold text-slate-700">
            {week}. hafta için henüz kayıtlı puan yok.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Giriş yapıp görevleri çözen ilk öğrenci lider koltuğuna oturacak!
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {entries.map((entry, idx) => {
            const medal = medalFor(idx);
            const avgSec =
              entry.completedCount > 0
                ? (entry.totalTimeMs / entry.completedCount / 1000).toFixed(1)
                : "0.0";
            return (
              <div
                key={`${entry.studentId}-${entry.week}`}
                className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-sm transition hover:-translate-y-0.5 ${medal.bg}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-base font-extrabold text-slate-700 shadow-sm">
                    {medal.label}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm sm:text-base font-extrabold text-slate-900">
                      {entry.name}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500">
                      {entry.level} • {entry.className} • {entry.completedCount} görev
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-right">
                  <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 border border-slate-200">
                    <Clock className="h-3 w-3 text-sky-500" />
                    ort. {avgSec} sn
                  </span>
                  <span className={`text-base sm:text-lg font-extrabold ${medal.pts}`}>
                    {entry.points.toLocaleString("tr-TR")} <span className="text-xs font-bold">puan</span>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showCta && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/haftalik-plan"
            className="inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700 transition"
          >
            <Trophy className="h-4 w-4" />
            Haftalık Kodlama Ligi&apos;ne Katıl &amp; Yarış
          </Link>
          <Link
            href="/ogretmen-paneli"
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition"
          >
            Öğrenci Girişi Yap
          </Link>
        </div>
      )}
    </div>
  );
}
