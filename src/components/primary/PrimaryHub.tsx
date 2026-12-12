"use client";

import { useEffect, useState } from "react";
import { Award, Binary, Blocks, Cpu, Crosshair, GitBranch, Hash, Star } from "lucide-react";
import { PrimaryBlockGame } from "./PrimaryBlockGame";
import { NumberPatternGame } from "./NumberPatternGame";
import { ConditionQuizGame } from "./ConditionQuizGame";
import { PrimaryQuizGame } from "./PrimaryQuizGame";
import { BinaryGame } from "./BinaryGame";
import { CoordinateGame } from "./CoordinateGame";
import { PrimaryReportCard } from "./PrimaryReportCard";

type TabId = "blocks" | "numbers" | "cond" | "quiz" | "binary" | "coord" | "report";

interface ProgressState {
  blocks: number[];
  numbers: number[];
  cond: number[];
  quiz: number[];
  binary: number[];
  coord: number[];
}

const STORAGE_KEY = "rk_primary_progress_v1";

export function PrimaryHub() {
  const [tab, setTab] = useState<TabId>("blocks");
  const [progress, setProgress] = useState<ProgressState>({
    blocks: [],
    numbers: [],
    cond: [],
    quiz: [],
    binary: [],
    coord: [],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        setProgress({
          blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
          numbers: Array.isArray(parsed.numbers) ? parsed.numbers : [],
          cond: Array.isArray(parsed.cond) ? parsed.cond : [],
          quiz: Array.isArray(parsed.quiz) ? parsed.quiz : [],
          binary: Array.isArray(parsed.binary) ? parsed.binary : [],
          coord: Array.isArray(parsed.coord) ? parsed.coord : [],
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const next = { ...prev, [key]: [...prev[key], id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalStars =
    progress.blocks.length +
    progress.numbers.length +
    progress.cond.length +
    progress.quiz.length +
    progress.binary.length +
    progress.coord.length;

  const tabs: { id: TabId; label: string; icon: typeof Blocks; badge?: string }[] = [
    { id: "blocks", label: "Blok Kodlama", icon: Blocks, badge: `${progress.blocks.length}/10` },
    { id: "numbers", label: "Sayısal Örüntü", icon: Hash, badge: `${progress.numbers.length}/12` },
    { id: "cond", label: "Eğer-İse Mantığı", icon: GitBranch, badge: `${progress.cond.length}/10` },
    { id: "quiz", label: "Robotik Bilgi", icon: Cpu, badge: `${progress.quiz.length}/10` },
    { id: "binary", label: "İkili Kod (0/1)", icon: Binary, badge: `${progress.binary.length}/10` },
    { id: "coord", label: "Koordinat (x,y)", icon: Crosshair, badge: `${progress.coord.length}/10` },
    { id: "report", label: "Karne", icon: Award },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "border-emerald-500 bg-emerald-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
                {t.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-100 border border-emerald-300 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
          <Star className="h-4 w-4 fill-emerald-500 text-emerald-600" />
          {totalStars} / 62
        </div>
      </div>

      {tab === "blocks" && <PrimaryBlockGame solvedIds={progress.blocks} onSolve={(id) => markDone("blocks", id)} />}
      {tab === "numbers" && <NumberPatternGame solvedIds={progress.numbers} onSolve={(id) => markDone("numbers", id)} />}
      {tab === "cond" && <ConditionQuizGame solvedIds={progress.cond} onSolve={(id) => markDone("cond", id)} />}
      {tab === "quiz" && <PrimaryQuizGame solvedIds={progress.quiz} onSolve={(id) => markDone("quiz", id)} />}
      {tab === "binary" && <BinaryGame solvedIds={progress.binary} onSolve={(id) => markDone("binary", id)} />}
      {tab === "coord" && <CoordinateGame solvedIds={progress.coord} onSolve={(id) => markDone("coord", id)} />}
      {tab === "report" && (
        <PrimaryReportCard
          blocksDone={progress.blocks.length}
          numbersDone={progress.numbers.length}
          condDone={progress.cond.length}
          quizDone={progress.quiz.length}
          binaryDone={progress.binary.length}
          coordDone={progress.coord.length}
        />
      )}
    </div>
  );
}
