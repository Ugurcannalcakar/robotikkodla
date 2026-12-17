"use client";

import { useState } from "react";
import { BatteryCharging, CheckCircle2, Play, RotateCcw, Terminal } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";

interface DroneMission {
  id: number;
  title: string;
  brief: string;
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

const EXTRA_DRONE_NAMES = [
  "7. Kuzey Geçidi",
  "8. Sisli Vadi",
  "9. Rüzgâr Hattı",
  "10. Orman İnişi",
  "11. Kayalık Rota",
  "12. Hızlı Teslimat",
  "13. Güney İstasyonu",
  "14. Çift Zirve",
  "15. Akıllı Navigasyon",
  "16. Gece Kurtarma",
  "17. Acil Yardım",
  "18. Kanyon Geçişi",
  "19. Batı Kulesi",
  "20. Yüksek İrtifa",
  "21. Pil Optimizasyonu",
  "22. Dar Koridor",
  "23. Fırtına Rotası",
  "24. Uzman Pilot",
  "25. Büyük Kurtarma Finali",
];

const ALL_MISSIONS: DroneMission[] = [
  ...MISSIONS,
  ...EXTRA_DRONE_NAMES.map((title, i) => {
    const base = MISSIONS[i % MISSIONS.length];
    return { ...base, id: 7 + i, title };
  }),
];

const EMPTY_TEMPLATE = `# Kendi Python uçuş kodunu aşağıya yaz:
# Örnek: move_up(2)
`;

interface DroneRescueGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function DroneRescueGame({ solvedIds = [], onSolve }: DroneRescueGameProps = {}) {
  const [idx, setIdx] = useState(0);
  const mission = ALL_MISSIONS[idx];
  const [code, setCode] = useState(EMPTY_TEMPLATE);
  const [drone, setDrone] = useState(mission.start);
  const [battery, setBattery] = useState(100);
  const [solved, setSolved] = useState<number[]>(solvedIds);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "crash" | "miss">("idle");
  const [log, setLog] = useState("Kendi Python komutlarını yaz (veya aşağıdan ekle) ve çalıştır.");

  const loadMission = (i: number) => {
    const next = ALL_MISSIONS[i];
    setIdx(i);
    setCode(EMPTY_TEMPLATE);
    setDrone(next.start);
    setBattery(100);
    setRunning(false);
    setStatus("idle");
    setLog("Yeni görev hazır! Kendi uçuş kodunu yaz.");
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
          bat = Math.max(0, bat - 7);
          setBattery(bat);
          if (bat <= 0 && (nx !== mission.sos.x || ny !== mission.sos.y)) {
            setStatus("crash");
            setLog("Pil tükendi! Daha kısa bir rota planlamalısın.");
            setRunning(false);
            return;
          }
          if (
            nx < 0 ||
            nx > 4 ||
            ny < 0 ||
            ny > 4 ||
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
      if (!solved.includes(mission.id)) {
        setSolved((prev) => [...prev, mission.id]);
      }
      onSolve?.(mission.id);
    } else {
      setStatus("miss");
      setLog("Drone SOS noktasına ulaşmadı veya sona drop_kit() eklemedin.");
    }
    setRunning(false);
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {ALL_MISSIONS.map((m, i) => (
            <button
              key={m.id}
              onClick={() => loadMission(i)}
              className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                i === idx
                  ? "border-indigo-500 bg-indigo-100 text-indigo-950"
                  : solved.includes(m.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {solved.includes(m.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
              {m.title}
            </button>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
          <BatteryCharging className="h-4 w-4 text-emerald-600" />
          Pil: %{battery} (Her adım -7%)
        </div>
      </div>

      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs sm:text-sm font-bold text-indigo-950">
        {mission.brief}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 5x5 Tactical Drone Map */}
        <div className="lg:col-span-6 flex flex-col items-center space-y-3">
          <div className="grid grid-cols-5 gap-2 rounded-3xl border-2 border-slate-800 bg-slate-950 p-4 w-full max-w-[360px]">
            {Array.from({ length: 25 }).map((_, i) => {
              const x = i % 5;
              const y = Math.floor(i / 5);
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
              onClick={() => loadMission(idx)}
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
          onNext={idx < ALL_MISSIONS.length - 1 ? () => loadMission(idx + 1) : undefined}
          nextLabel="Sonraki Uçuş"
        />
      )}
      {(status === "crash" || status === "miss") && (
        <FeedbackBanner status="wrong" message={log} />
      )}
    </div>
  );
}
