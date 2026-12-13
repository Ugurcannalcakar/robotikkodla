"use client";

import { useState } from "react";
import {
  Copy,
  Download,
  Eraser,
  Grid3x3,
  Play,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { playLevelUpFanfare, playSuccessChime } from "@/lib/gamification";

const PALETTE = [
  "#0EA5E9",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#EC4899",
  "#0F172A",
  "#FFFFFF",
];

const PIXEL_PRESETS: Record<string, string[]> = {
  Kalp: [
    "00000000",
    "01100110",
    "11111111",
    "11111111",
    "01111110",
    "00111100",
    "00011000",
    "00000000",
  ],
  Robot: [
    "00011000",
    "01111110",
    "01011010",
    "01111110",
    "00100100",
    "01111110",
    "01000010",
    "01100110",
  ],
  Yıldız: [
    "00011000",
    "00011000",
    "11111111",
    "01111110",
    "00111100",
    "01100110",
    "11000011",
    "00000000",
  ],
};

type CellType = "empty" | "wall" | "start" | "goal";
type Cmd = "F" | "L" | "R";
const DIR_ARROW: Record<number, string> = { 0: "➡️", 1: "⬇️", 2: "⬅️", 3: "⬆️" };

export function MakerStudio() {
  const [tab, setTab] = useState<"pixel" | "maze">("pixel");

  // Pixel Art 8x8 state
  const [pixels, setPixels] = useState<string[]>(() => Array(64).fill("#FFFFFF"));
  const [brush, setBrush] = useState<string>("#0EA5E9");
  const [copied, setCopied] = useState(false);

  // Maze Builder 5x5 state
  const [mazeTool, setMazeTool] = useState<"wall" | "start" | "goal" | "empty">("wall");
  const [mazeMode, setMazeMode] = useState<"build" | "play">("build");
  const [grid, setGrid] = useState<CellType[]>(() => {
    const arr: CellType[] = Array(25).fill("empty");
    arr[20] = "start";
    arr[4] = "goal";
    arr[12] = "wall";
    arr[17] = "wall";
    arr[7] = "wall";
    return arr;
  });
  const [cmds, setCmds] = useState<Cmd[]>([]);
  const [running, setRunning] = useState(false);
  const [botPos, setBotPos] = useState<{ idx: number; dir: number } | null>(null);
  const [mazeMsg, setMazeMsg] = useState<string | null>(null);

  const loadPreset = (name: string) => {
    const rows = PIXEL_PRESETS[name];
    const color = name === "Kalp" ? "#EF4444" : name === "Robot" ? "#0EA5E9" : "#F59E0B";
    const next: string[] = [];
    rows.forEach((r) => {
      for (const ch of r) next.push(ch === "1" ? color : "#FFFFFF");
    });
    setPixels(next);
    playSuccessChime();
  };

  const binaryRows = Array.from({ length: 8 }, (_, r) =>
    pixels
      .slice(r * 8, r * 8 + 8)
      .map((c) => (c === "#FFFFFF" ? "0" : "1"))
      .join("")
  );

  const copyPixelCode = () => {
    navigator.clipboard?.writeText(binaryRows.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    pixels.forEach((c, i) => {
      const x = (i % 8) * 40;
      const y = Math.floor(i / 8) * 40;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 40, 40);
      ctx.strokeStyle = "#E2E8F0";
      ctx.strokeRect(x, y, 40, 40);
    });
    const a = document.createElement("a");
    a.download = "robotikkodla-piksel.png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  const tapMazeCell = (idx: number) => {
    if (mazeMode !== "build") return;
    setGrid((prev) => {
      const next = [...prev];
      if (mazeTool === "start") {
        const old = next.indexOf("start");
        if (old >= 0) next[old] = "empty";
      }
      if (mazeTool === "goal") {
        const old = next.indexOf("goal");
        if (old >= 0) next[old] = "empty";
      }
      next[idx] = mazeTool;
      return next;
    });
    setMazeMsg(null);
  };

  const runMaze = async () => {
    const startIdx = grid.indexOf("start");
    const goalIdx = grid.indexOf("goal");
    if (startIdx < 0 || goalIdx < 0) {
      setMazeMsg("Önce başlangıç (🤖) ve hedef (🏁) koy!");
      return;
    }
    setRunning(true);
    setMazeMsg(null);
    let x = startIdx % 5;
    let y = Math.floor(startIdx / 5);
    let dir = 0; // right
    const dx = [1, 0, -1, 0];
    const dy = [0, 1, 0, -1];
    setBotPos({ idx: startIdx, dir });

    for (const c of cmds) {
      await new Promise((r) => setTimeout(r, 380));
      if (c === "L") dir = (dir + 3) % 4;
      else if (c === "R") dir = (dir + 1) % 4;
      else {
        const nx = x + dx[dir];
        const ny = y + dy[dir];
        const nIdx = ny * 5 + nx;
        if (nx < 0 || ny < 0 || nx >= 5 || ny >= 5 || grid[nIdx] === "wall") {
          setMazeMsg("💥 Duvara veya sınır dışına çarptı!");
          setRunning(false);
          return;
        }
        x = nx;
        y = ny;
      }
      setBotPos({ idx: y * 5 + x, dir });
    }
    setRunning(false);
    if (y * 5 + x === goalIdx) {
      playLevelUpFanfare();
      setMazeMsg("🎉 Harika! Kendi labirentini başarıyla çözdün!");
    } else {
      setMazeMsg("Henüz bayrağa ulaşmadı, biraz daha komut ekle!");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-10 space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-teal-600 via-indigo-600 to-violet-600 p-6 sm:p-8 text-white shadow-lg">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
          <Sparkles className="h-3.5 w-3.5" /> Serbest Üretim Köşesi
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">
          Kendi Piksel Sanatını &amp; Labirentini Tasarla!
        </h1>
        <p className="mt-1 text-sm text-indigo-100">
          Çiz, kodunu (0/1) kopyala, PNG indir veya kendi engelli labirentini kurup robotunla test et!
        </p>
      </div>

      {/* Mode tabs */}
      <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
        <button
          onClick={() => setTab("pixel")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            tab === "pixel" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Grid3x3 className="h-4 w-4" /> Piksel Sanat (8×8)
        </button>
        <button
          onClick={() => setTab("maze")}
          className={`inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition ${
            tab === "maze" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50"
          }`}
        >
          <Puzzle className="h-4 w-4" /> Kendi Labirentim (5×5)
        </button>
      </div>

      {tab === "pixel" ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          {/* 8x8 Canvas */}
          <div className="space-y-4">
            <div className="grid grid-cols-8 gap-1 rounded-2xl bg-slate-100 p-3 border border-slate-200 max-w-sm mx-auto">
              {pixels.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    const next = [...pixels];
                    next[i] = brush;
                    setPixels(next);
                  }}
                  style={{ backgroundColor: c }}
                  className="aspect-square rounded-md border border-slate-200 hover:scale-105 transition"
                  aria-label={`Piksel ${i + 1}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {PALETTE.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setBrush(c)}
                  style={{ backgroundColor: c }}
                  className={`h-8 w-8 rounded-full border-2 transition ${
                    brush === c ? "border-slate-900 scale-110 shadow" : "border-slate-300"
                  }`}
                  aria-label={`Renk ${c}`}
                />
              ))}
              <button
                type="button"
                onClick={() => setBrush("#FFFFFF")}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-600"
              >
                <Eraser className="h-3.5 w-3.5" /> Silgi
              </button>
              <button
                type="button"
                onClick={() => setPixels(Array(64).fill("#FFFFFF"))}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700"
              >
                <Trash2 className="h-3.5 w-3.5" /> Temizle
              </button>
            </div>
          </div>

          {/* Code export & presets */}
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Hazır Şablonlar</p>
              <div className="flex flex-wrap gap-2">
                {Object.keys(PIXEL_PRESETS).map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => loadPreset(name)}
                    className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Canlı İkili Kod (0 / 1)</p>
              <pre className="rounded-2xl bg-slate-950 p-4 font-mono text-xs sm:text-sm text-emerald-300 tracking-widest leading-relaxed overflow-x-auto">
                {binaryRows.join("\n")}
              </pre>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyPixelCode}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                <Copy className="h-4 w-4" />
                {copied ? "✓ Kopyalandı!" : "Kodu Kopyala"}
              </button>
              <button
                type="button"
                onClick={downloadPng}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
              >
                <Download className="h-4 w-4" /> Resim İndir (PNG)
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                onClick={() => { setMazeMode("build"); setBotPos(null); setMazeMsg(null); }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${mazeMode === "build" ? "bg-indigo-600 text-white" : "text-slate-600"}`}
              >
                1. Tasarla
              </button>
              <button
                onClick={() => { setMazeMode("play"); setCmds([]); setBotPos({ idx: grid.indexOf("start"), dir: 0 }); setMazeMsg(null); }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-bold ${mazeMode === "play" ? "bg-emerald-600 text-white" : "text-slate-600"}`}
              >
                2. Oyna &amp; Test Et
              </button>
            </div>

            {mazeMode === "build" && (
              <div className="flex flex-wrap gap-1.5">
                {([["wall", "🧱 Duvar"], ["start", "🤖 Başlangıç"], ["goal", "🏁 Hedef"], ["empty", "⬜ Sil"]] as const).map(([t, label]) => (
                  <button
                    key={t}
                    onClick={() => setMazeTool(t)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold ${mazeTool === t ? "border-indigo-600 bg-indigo-50 text-indigo-800" : "border-slate-200 text-slate-600"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="mx-auto grid max-w-xs grid-cols-5 gap-1.5 rounded-2xl bg-slate-900 p-3">
            {grid.map((cell, i) => {
              const showBot = mazeMode === "play" && botPos?.idx === i;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => tapMazeCell(i)}
                  className={`flex aspect-square items-center justify-center rounded-xl text-2xl font-bold transition ${
                    cell === "wall" ? "bg-rose-900" : cell === "goal" ? "bg-emerald-500/30 border-2 border-emerald-400" : "bg-slate-800 hover:bg-slate-700"
                  }`}
                >
                  {showBot ? (
                    <span className="flex flex-col items-center leading-none">
                      <span className="text-xl">🤖</span>
                      <span className="text-[9px]">{DIR_ARROW[botPos.dir]}</span>
                    </span>
                  ) : cell === "start" && mazeMode === "build" ? "🤖" : cell === "goal" ? "🏁" : cell === "wall" ? "🧱" : ""}
                </button>
              );
            })}
          </div>

          {mazeMode === "play" && (
            <div className="space-y-3">
              <div className="flex flex-wrap justify-center gap-2">
                <button disabled={running} onClick={() => setCmds((c) => [...c, "F"])} className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white">+ İleri</button>
                <button disabled={running} onClick={() => setCmds((c) => [...c, "L"])} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white">↺ Sola Dön</button>
                <button disabled={running} onClick={() => setCmds((c) => [...c, "R"])} className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white">↻ Sağa Dön</button>
                <button disabled={running} onClick={() => { setCmds([]); setBotPos({ idx: grid.indexOf("start"), dir: 0 }); setMazeMsg(null); }} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-slate-600"><RotateCcw className="h-4 w-4" /></button>
                <button disabled={running} onClick={runMaze} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-extrabold text-white"><Play className="h-3.5 w-3.5" /> Çalıştır</button>
              </div>
              <div className="min-h-[42px] flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2">
                {cmds.length === 0 ? <span className="text-xs text-slate-400">Komut ekle (Başlangıç yönü: Sağa ➡️)</span> : cmds.map((c, i) => (
                  <span key={`${c}-${i}`} className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">{c === "F" ? "İleri" : c === "L" ? "Sol" : "Sağ"}</span>
                ))}
              </div>
            </div>
          )}

          {mazeMsg && (
            <p className="rounded-2xl bg-slate-100 p-3 text-center text-sm font-extrabold text-slate-800">
              {mazeMsg}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
