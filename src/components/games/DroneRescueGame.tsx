"use client";

import { useEffect, useState } from "react";
import { BatteryCharging, Play, RotateCcw, Terminal } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface DroneMission {
  id: number;
  title: string;
  brief: string;
  gridSize?: number;
  batteryDrain?: number;
  start: { x: number; y: number };
  sos: { x: number; y: number };
  mountains: { x: number; y: number }[];
  maxSteps: number;
}

const MISSIONS: DroneMission[] = [
  {
    id: 1,
    title: "1. İlk Yardım Uçuşu",
    brief: "Drone (0, 4) noktasında. Dağlara çarpmadan (3, 2) SOS noktasına uç ve drop_kit() ile paketi bırak!",
    start: { x: 0, y: 4 },
    sos: { x: 3, y: 2 },
    mountains: [
      { x: 1, y: 4 },
      { x: 2, y: 3 },
    ],
    maxSteps: 6,
  },
  {
    id: 2,
    title: "2. Dağ Geçidi",
    brief: "Sıradağların arasındaki tek geçitten (x=3) geçerek (4, 0) SOS noktasına en az pil harcayarak ulaş!",
    start: { x: 0, y: 4 },
    sos: { x: 4, y: 0 },
    mountains: [
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 4, y: 2 },
    ],
    maxSteps: 9,
  },
  {
    id: 3,
    title: "3. Kanyon Koridoru",
    brief: "Kanyon duvarlarından sekmeden (0, 0) noktasından (4, 4) SOS noktasına rotanı Python ile kodla!",
    start: { x: 0, y: 0 },
    sos: { x: 4, y: 4 },
    mountains: [
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
      { x: 3, y: 4 },
    ],
    maxSteps: 10,
  },
  {
    id: 4,
    title: "4. Zirve Operasyonu",
    brief: "Güney üssünden (2, 4) kalk, ortadaki dağ engelini aşarak kuzey zirvesindeki (2, 0) SOS noktasına paketi bırak!",
    start: { x: 2, y: 4 },
    sos: { x: 2, y: 0 },
    mountains: [
      { x: 1, y: 2 },
      { x: 2, y: 2 },
      { x: 3, y: 2 },
    ],
    maxSteps: 9,
  },
  {
    id: 5,
    title: "5. Doğu Kulesi",
    brief: "Sağ üstten (4, 0) kalk, dağ bloğunun altından dolaşarak sol alttaki (0, 4) SOS noktasına paketi bırak!",
    start: { x: 4, y: 0 },
    sos: { x: 0, y: 4 },
    mountains: [
      { x: 2, y: 0 },
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
    ],
    maxSteps: 10,
  },
  {
    id: 6,
    title: "6. Labirent Kurtarma",
    brief: "Dar geçitlerden (0, 4) → (4, 0) rotasıyla geçip pil bitmeden yardım paketini teslim et!",
    start: { x: 0, y: 4 },
    sos: { x: 4, y: 0 },
    mountains: [
      { x: 1, y: 4 },
      { x: 1, y: 3 },
      { x: 3, y: 0 },
      { x: 3, y: 1 },
      { x: 3, y: 2 },
    ],
    maxSteps: 11,
  },
];

const EXTRA_UNIQUE_MISSIONS: DroneMission[] = [
  { id: 7, title: "7. Kuzey Geçidi", brief: "Batıdaki (0, 2) üssünden kalk, ortadaki dağ sırasının üstünden geçip (4, 2) SOS noktasına paketi bırak!", start: { x: 0, y: 2 }, sos: { x: 4, y: 2 }, mountains: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }], maxSteps: 9 },
  { id: 8, title: "8. Sisli Vadi", brief: "(4, 4) noktasından kuzeybatıdaki (0, 0) SOS noktasına en kısa rotayla uç!", start: { x: 4, y: 4 }, sos: { x: 0, y: 0 }, mountains: [{ x: 3, y: 3 }, { x: 2, y: 2 }, { x: 1, y: 1 }, { x: 2, y: 0 }], maxSteps: 10 },
  { id: 9, title: "9. Rüzgâr Hattı", brief: "(1, 0) noktasından güneydeki (3, 4) SOS noktasına dağ bloklarına çarpmadan ulaş!", start: { x: 1, y: 0 }, sos: { x: 3, y: 4 }, mountains: [{ x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }, { x: 0, y: 3 }], maxSteps: 10 },
  { id: 10, title: "10. Orman İnişi", brief: "Sağ ortadan (4, 2) kalk, labirentin güneyinden dolaşarak (0, 0) SOS noktasına ulaş!", start: { x: 4, y: 2 }, sos: { x: 0, y: 0 }, mountains: [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }, { x: 2, y: 3 }], maxSteps: 10 },
  { id: 11, title: "11. Kayalık Rota", brief: "(0, 0) noktasından (4, 3) SOS noktasına iki kayalık duvar arasından geç!", start: { x: 0, y: 0 }, sos: { x: 4, y: 3 }, mountains: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 3, y: 3 }], maxSteps: 11 },
  { id: 12, title: "12. Hızlı Teslimat", brief: "(0, 3) noktasından (4, 1) noktasına zikzak yaparak hızlıca paketi teslim et!", start: { x: 0, y: 3 }, sos: { x: 4, y: 1 }, mountains: [{ x: 1, y: 3 }, { x: 1, y: 2 }, { x: 3, y: 0 }, { x: 3, y: 1 }], maxSteps: 10 },
  { id: 13, title: "13. Güney İstasyonu", brief: "Kuzeydoğudaki (4, 0) üssünden güneydeki (1, 4) noktasına pil bitmeden ulaş!", start: { x: 4, y: 0 }, sos: { x: 1, y: 4 }, mountains: [{ x: 3, y: 0 }, { x: 3, y: 1 }, { x: 2, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 3 }], maxSteps: 11 },
  { id: 14, title: "14. Çift Zirve", brief: "(0, 4) üssünden iki dağ geçidini aşarak (4, 4) doğu kampına ulaş!", start: { x: 0, y: 4 }, sos: { x: 4, y: 4 }, mountains: [{ x: 1, y: 4 }, { x: 1, y: 3 }, { x: 1, y: 2 }, { x: 3, y: 4 }, { x: 3, y: 3 }], maxSteps: 12 },
  { id: 15, title: "15. Temel Final Kurtarma", brief: "15. Temel Bölüm Finali! (0, 4) noktasından 6 dağ engelini aşarak (4, 0) zirvesine paketi bırak!", start: { x: 0, y: 4 }, sos: { x: 4, y: 0 }, mountains: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 4 }, { x: 2, y: 3 }, { x: 3, y: 1 }, { x: 3, y: 0 }], maxSteps: 12 },
];

const ALL_MISSIONS: DroneMission[] = [...MISSIONS, ...EXTRA_UNIQUE_MISSIONS];

const EMPTY_TEMPLATE = `# Kendi Python uçuş kodunu aşağıya yaz:
# Örnek: move_up(2)
`;

interface DroneRescueGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function hasDronePath(
  gridSize: number,
  start: { x: number; y: number },
  sos: { x: number; y: number },
  mountains: { x: number; y: number }[]
): number {
  const blocked = new Set(mountains.map((m) => `${m.x},${m.y}`));
  const seen = new Set<string>([`${start.x},${start.y}`]);
  const q: { x: number; y: number; d: number }[] = [{ ...start, d: 0 }];
  while (q.length > 0) {
    const cur = q.shift()!;
    if (cur.x === sos.x && cur.y === sos.y) return cur.d;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize && !blocked.has(key) && !seen.has(key)) {
        seen.add(key);
        q.push({ x: nx, y: ny, d: cur.d + 1 });
      }
    }
  }
  return -1;
}

function generateArenaDrone(tier: ArenaTier, seed: number): DroneMission {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const gridSize = tier === "zor" || tier === "ultra" ? 6 : 5;
  const mCount = tier === "kolay" ? 2 : tier === "orta" ? 5 : tier === "zor" ? 8 : 11;
  const minDist = tier === "kolay" ? 3 : tier === "orta" ? 5 : tier === "zor" ? 6 : 8;
  const batteryDrain = tier === "kolay" ? 6 : tier === "orta" ? 7 : tier === "zor" ? 6 : 7;
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  for (let attempt = 0; attempt < 90; attempt++) {
    const start = { x: rnd() % gridSize, y: rnd() % gridSize };
    const sos = { x: rnd() % gridSize, y: rnd() % gridSize };
    if (Math.abs(start.x - sos.x) + Math.abs(start.y - sos.y) < Math.min(minDist, gridSize)) continue;
    const mountains: { x: number; y: number }[] = [];
    const used = new Set<string>([`${start.x},${start.y}`, `${sos.x},${sos.y}`]);
    for (let t = 0; t < 70 && mountains.length < mCount; t++) {
      const mx = rnd() % gridSize;
      const my = rnd() % gridSize;
      const k = `${mx},${my}`;
      if (!used.has(k)) {
        used.add(k);
        mountains.push({ x: mx, y: my });
      }
    }
    const dist = hasDronePath(gridSize, start, sos, mountains);
    const maxAffordable = Math.floor(92 / batteryDrain);
    if (dist >= minDist && dist <= maxAffordable) {
      return {
        id: 10000 + seed,
        title: `Seviye Arenası • ${tName} (${gridSize}×${gridSize}) #${seed}`,
        brief: `Drone (${start.x}, ${start.y}) noktasında. ${mountains.length} dağ engelini aşarak (${sos.x}, ${sos.y}) SOS noktasına uç (en kısa ${dist} adım) ve drop_kit() ile paketi bırak!`,
        gridSize,
        batteryDrain,
        start,
        sos,
        mountains,
        maxSteps: dist + 2,
      };
    }
  }
  return { ...MISSIONS[0], id: 10000 + seed, title: `Seviye Arenası • ${tName} #${seed}`, gridSize: 5, batteryDrain: 7 };
}

export function DroneRescueGame({ solvedIds = [], onSolve }: DroneRescueGameProps = {}) {
  const arena = useGameArena({
    gameKey: "highschool_drone",
    returnPath: "/lise?game=drone&arena=1",
    allItems: ALL_MISSIONS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaDrone(tier, seed),
  });
  const mission = arena.currentItem;
  const gridSize = mission.gridSize ?? 5;
  const drainPerStep = mission.batteryDrain ?? 7;
  const [code, setCode] = useState(EMPTY_TEMPLATE);
  const [drone, setDrone] = useState(mission.start);
  const [battery, setBattery] = useState(100);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "crash" | "miss">("idle");
  const [log, setLog] = useState("Kendi Python komutlarını yaz (veya aşağıdan ekle) ve çalıştır.");

  useEffect(() => {
    setCode(EMPTY_TEMPLATE);
    setDrone(mission.start);
    setBattery(100);
    setRunning(false);
    setStatus("idle");
    setLog("Yeni görev hazır! Kendi uçuş kodunu yaz.");
  }, [mission.id, arena.mode, arena.tier, arena.infSeed]);

  const loadMission = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setCode(EMPTY_TEMPLATE);
      setBattery(100);
      setRunning(false);
      setStatus("idle");
      setLog("Yeni görev hazır! Kendi uçuş kodunu yaz.");
    }
  };

  const appendSnippet = (snippet: string) => {
    setCode((prev) => `${prev.trimEnd()}\n${snippet}`);
  };

  const runPython = async () => {
    if (running) return;
    setRunning(true);
    setStatus("idle");
    let cx = mission.start.x;
    let cy = mission.start.y;
    let bat = 100;
    let dropped = false;
    setDrone({ x: cx, y: cy });
    setBattery(bat);

    const lines = code
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));

    if (lines.length === 0) {
      setStatus("miss");
      setLog("Henüz hiç komut yazmadın! Örn: move_up(2) ve drop_kit() ekle.");
      setRunning(false);
      return;
    }

    for (const line of lines) {
      const m = line.match(/^(move_up|move_down|move_left|move_right)\((\d+)\)$/);
      if (m) {
        const fn = m[1];
        const count = Math.min(8, Number(m[2]));
        for (let k = 0; k < count; k++) {
          await new Promise((r) => setTimeout(r, 270));
          const nx = cx + (fn === "move_right" ? 1 : fn === "move_left" ? -1 : 0);
          const ny = cy + (fn === "move_down" ? 1 : fn === "move_up" ? -1 : 0);
          bat = Math.max(0, bat - drainPerStep);
          setBattery(bat);
          if (bat <= 0 && (nx !== mission.sos.x || ny !== mission.sos.y)) {
            setStatus("crash");
            setLog("Pil tükendi! Daha kısa bir rota planlamalısın.");
            setRunning(false);
            return;
          }
          if (
            nx < 0 ||
            nx >= gridSize ||
            ny < 0 ||
            ny >= gridSize ||
            mission.mountains.some((mt) => mt.x === nx && mt.y === ny)
          ) {
            setStatus("crash");
            setLog(`Çarpışma! Drone (${nx}, ${ny}) noktasında engele veya harita dışına çarptı.`);
            setRunning(false);
            return;
          }
          cx = nx;
          cy = ny;
          setDrone({ x: cx, y: cy });
        }
      } else if (line === "drop_kit()") {
        await new Promise((r) => setTimeout(r, 280));
        if (cx === mission.sos.x && cy === mission.sos.y) {
          dropped = true;
          setLog("Yardım paketi SOS noktasına başarıyla bırakıldı!");
        } else {
          setLog(`Uyarı: (${cx}, ${cy}) noktasında SOS sinyali yok (Hedef: ${mission.sos.x}, ${mission.sos.y}).`);
        }
      } else {
        setStatus("miss");
        setLog(`Python Sözdizimi Hatası: "${line}" tanınmadı.`);
        setRunning(false);
        return;
      }
    }

    if (dropped) {
      setStatus("won");
      arena.handleWin();
    } else {
      setStatus("miss");
      setLog("Drone SOS noktasına ulaşmadı veya sona drop_kit() eklemedin.");
    }
    setRunning(false);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={loadMission}
            getLabel={(m) => m.title}
            accent="indigo"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ {mission.title}</span>
        )}

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
          <BatteryCharging className="h-4 w-4 text-emerald-600" />
          Pil: %{battery} (Her adım -{drainPerStep}%)
        </div>
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs sm:text-sm font-bold text-indigo-950">
        {mission.brief}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tactical Drone Map */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-3">
          <div className={`grid ${gridSize === 6 ? "grid-cols-6 max-w-[400px]" : "grid-cols-5 max-w-[360px]"} gap-2 rounded-3xl border-2 border-slate-800 bg-slate-950 p-4 w-full`}>
            {Array.from({ length: gridSize * gridSize }).map((_, i) => {
              const x = i % gridSize;
              const y = Math.floor(i / gridSize);
              const isDrone = drone.x === x && drone.y === y;
              const isSos = mission.sos.x === x && mission.sos.y === y;
              const isMtn = mission.mountains.some((m) => m.x === x && m.y === y);
              return (
                <div
                  key={i}
                  className={`flex aspect-square items-center justify-center rounded-2xl border transition-all duration-200 ${
                    isDrone
                      ? "border-cyan-400 bg-cyan-950/90 shadow-[0_0_16px_rgba(34,211,238,0.45)] scale-105"
                      : isSos
                      ? "border-rose-500 bg-rose-950/70 animate-pulse"
                      : isMtn
                      ? "border-slate-700 bg-slate-800"
                      : "border-slate-800 bg-slate-900/90"
                  }`}
                >
                  {isDrone ? (
                    <svg viewBox="0 0 48 48" className="h-10 w-10">
                      <line x1="10" y1="10" x2="38" y2="38" stroke="#38bdf8" strokeWidth="3" />
                      <line x1="38" y1="10" x2="10" y2="38" stroke="#38bdf8" strokeWidth="3" />
                      <circle cx="10" cy="10" r="5" fill="#7dd3fc" />
                      <circle cx="38" cy="10" r="5" fill="#7dd3fc" />
                      <circle cx="10" cy="38" r="5" fill="#7dd3fc" />
                      <circle cx="38" cy="38" r="5" fill="#7dd3fc" />
                      <rect x="18" y="18" width="12" height="12" rx="4" fill="#0ea5e9" stroke="#fff" strokeWidth="2" />
                    </svg>
                  ) : isSos ? (
                    <span className="text-[11px] font-mono font-extrabold text-rose-300">SOS</span>
                  ) : isMtn ? (
                    <svg viewBox="0 0 48 48" className="h-9 w-9">
                      <polygon points="24,8 42,40 6,40" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
                      <polygon points="24,8 30,19 18,19" fill="#e2e8f0" />
                    </svg>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-500">{x},{y}</span>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-xs font-mono font-bold text-slate-600 text-center">{log}</p>
        </div>

        {/* Python Code Editor + Quick Command Helpers */}
        <div className="lg:col-span-6 space-y-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-cyan-400 font-bold">
                <Terminal className="h-3.5 w-3.5" /> rescue_drone.py
              </span>
              <span>Kendi algoritmanı yaz</span>
            </div>

            {/* Quick-insert buttons */}
            <div className="flex flex-wrap gap-1.5">
              {["move_up(1)", "move_down(1)", "move_left(1)", "move_right(1)", "drop_kit()"].map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  disabled={running}
                  onClick={() => appendSnippet(cmd)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 font-mono text-[11px] font-bold text-sky-300 hover:bg-slate-700 transition"
                >
                  + {cmd}
                </button>
              ))}
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={7}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-800 bg-slate-900 p-3 font-mono text-sm text-emerald-300 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={running}
              onClick={runPython}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 py-3 text-sm font-extrabold text-white hover:bg-indigo-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition"
            >
              <Play className="h-4 w-4 fill-white" />
              {running ? "Drone Uçuyor..." : "Python Kodunu Çalıştır"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCode(EMPTY_TEMPLATE);
                setDrone(mission.start);
                setBattery(100);
                setRunning(false);
                setStatus("idle");
                setLog("Görev sıfırlandı! Kendi uçuş kodunu yaz.");
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 border-b-4 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {status === "won" && (
        <FeedbackBanner
          status="right"
          message={`Görev başarılı! Yardım paketi teslim edildi (Kalan Pil: %${battery}).`}
          onNext={() => arena.handleNext()}
          nextLabel={arena.nextLabel}
        />
      )}
      {(status === "crash" || status === "miss") && (
        <FeedbackBanner status="wrong" message={log} />
      )}
      </>
      )}
    </div>
  );
}
