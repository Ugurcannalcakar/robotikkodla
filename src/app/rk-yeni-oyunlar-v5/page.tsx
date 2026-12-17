"use client";

import { useState } from "react";
import { Cpu, Home, Music, Plane, Route, Sparkles } from "lucide-react";
import { RhythmCodingGame } from "@/components/games/RhythmCodingGame";
import { LineFollowerGame } from "@/components/games/LineFollowerGame";
import { SmartHomeGame } from "@/components/games/SmartHomeGame";
import { CircuitRepairGame } from "@/components/games/CircuitRepairGame";
import { DroneRescueGame } from "@/components/games/DroneRescueGame";

type GameTab = "rhythm" | "line" | "home" | "circuit" | "drone";

const GAMES: {
  id: GameTab;
  grade: string;
  title: string;
  icon: typeof Music;
  activeClass: string;
}[] = [
  { id: "rhythm", grade: "Okul Öncesi", title: "Ritim Kodlama", icon: Music, activeClass: "bg-sky-600 text-white" },
  { id: "line", grade: "İlkokul", title: "Çizgi İzleyen Pist", icon: Route, activeClass: "bg-amber-500 text-white" },
  { id: "home", grade: "İlkokul / Ortaokul", title: "Akıllı Ev Mimarı", icon: Home, activeClass: "bg-emerald-600 text-white" },
  { id: "circuit", grade: "Ortaokul", title: "Devre Tamircisi", icon: Cpu, activeClass: "bg-teal-600 text-white" },
  { id: "drone", grade: "Lise", title: "Otonom Drone (Python)", icon: Plane, activeClass: "bg-indigo-600 text-white" },
];

export default function NewGamesPreviewPage() {
  const [tab, setTab] = useState<GameTab>("rhythm");

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10 space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3.5 py-1 text-xs font-extrabold text-indigo-700 shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-amber-500" />
          Yeni Oyunlar Test Alanı (Menülerde Gizli)
        </div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0f2942] tracking-tight">
          5 Yeni Etkileşimli Oyun Önizlemesi
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Her kademe için sıfırdan tasarlanan 5 yeni oyunu buradan canlı test edebilirsin. Onayladıklarını ilgili kademe sayfalarına hemen ekleyelim.
        </p>
      </div>

      {/* 5 Game Switcher */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {GAMES.map((g) => {
          const Icon = g.icon;
          const active = tab === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setTab(g.id)}
              className={`flex flex-col items-start gap-1 rounded-2xl border-2 p-3.5 text-left transition ${
                active
                  ? `${g.activeClass} border-transparent shadow-md`
                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Icon className="h-5 w-5" />
                <span className={`text-[10px] font-bold ${active ? "text-white/80" : "text-slate-400"}`}>
                  {g.grade}
                </span>
              </div>
              <span className="text-xs sm:text-sm font-extrabold">{g.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active Game */}
      {tab === "rhythm" && <RhythmCodingGame />}
      {tab === "line" && <LineFollowerGame />}
      {tab === "home" && <SmartHomeGame />}
      {tab === "circuit" && <CircuitRepairGame />}
      {tab === "drone" && <DroneRescueGame />}
    </div>
  );
}
