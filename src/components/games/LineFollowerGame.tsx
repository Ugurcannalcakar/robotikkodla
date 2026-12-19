"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type Action = "FWD" | "LEFT" | "RIGHT" | "STOP";
type TrackPoint = { x: number; y: number; curve: "straight" | "left" | "right" | "gap" };
interface LineTrack {
  id: number;
  title: string;
  desc: string;
  inverted?: boolean;
  hasGap?: boolean;
  gapGoal?: Action;
  speedMs?: number;
  points: TrackPoint[];
}

const TRACKS: LineTrack[] = [
  {
    id: 1,
    title: "1. İlk Viraj",
    desc: "Düz git ve sola dönerek bitiş çizgisine ulaş.",
    points: [
      { x: 70, y: 165, curve: "straight" },
      { x: 150, y: 165, curve: "straight" },
      { x: 240, y: 160, curve: "left" },
      { x: 310, y: 120, curve: "left" },
      { x: 380, y: 80, curve: "straight" },
      { x: 470, y: 75, curve: "straight" },
      { x: 540, y: 75, curve: "straight" },
    ],
  },
  {
    id: 2,
    title: "2. S-Viraj Pisti",
    desc: "Hem sola hem sağa kıvrılan pistte sensörleri doğru yönet.",
    points: [
      { x: 60, y: 170, curve: "straight" },
      { x: 130, y: 170, curve: "straight" },
      { x: 190, y: 155, curve: "left" },
      { x: 235, y: 105, curve: "left" },
      { x: 280, y: 65, curve: "right" },
      { x: 350, y: 65, curve: "right" },
      { x: 410, y: 115, curve: "straight" },
      { x: 470, y: 155, curve: "left" },
      { x: 540, y: 155, curve: "straight" },
    ],
  },
  {
    id: 3,
    title: "3. MEB Yarışma Pisti",
    desc: "Keskin dönüşlü yarışma parkurunu sıfır hatayla tamamla!",
    points: [
      { x: 55, y: 175, curve: "straight" },
      { x: 115, y: 175, curve: "left" },
      { x: 165, y: 120, curve: "left" },
      { x: 215, y: 60, curve: "right" },
      { x: 285, y: 60, curve: "right" },
      { x: 335, y: 125, curve: "right" },
      { x: 390, y: 175, curve: "left" },
      { x: 455, y: 150, curve: "left" },
      { x: 505, y: 90, curve: "straight" },
      { x: 550, y: 80, curve: "straight" },
    ],
  },
  {
    id: 4,
    title: "4. Hızlı U-Dönüş",
    desc: "Üst koridordan aşağıya inen geniş virajı takip et.",
    points: [
      { x: 65, y: 60, curve: "straight" },
      { x: 160, y: 60, curve: "right" },
      { x: 250, y: 90, curve: "right" },
      { x: 310, y: 155, curve: "left" },
      { x: 410, y: 165, curve: "straight" },
      { x: 530, y: 165, curve: "straight" },
    ],
  },
  {
    id: 5,
    title: "5. Dalga Parkuru",
    desc: "Peş peşe gelen sağ-sol dalgalarında sensör hızını test et.",
    points: [
      { x: 55, y: 115, curve: "left" },
      { x: 120, y: 65, curve: "right" },
      { x: 200, y: 155, curve: "left" },
      { x: 290, y: 65, curve: "right" },
      { x: 380, y: 155, curve: "left" },
      { x: 470, y: 85, curve: "straight" },
      { x: 545, y: 85, curve: "straight" },
    ],
  },
  {
    id: 6,
    title: "6. Dar Köprü",
    desc: "Yüksek köprüye çıkıp kontrollü biçimde iniş yap.",
    points: [
      { x: 60, y: 175, curve: "left" },
      { x: 135, y: 120, curve: "left" },
      { x: 205, y: 55, curve: "straight" },
      { x: 350, y: 55, curve: "right" },
      { x: 430, y: 120, curve: "right" },
      { x: 500, y: 175, curve: "straight" },
      { x: 550, y: 175, curve: "straight" },
    ],
  },
  {
    id: 7,
    title: "7. Slalom Testi",
    desc: "Kısa mesafeli keskin slalom virajlarını hatasız geç.",
    points: [
      { x: 55, y: 165, curve: "left" },
      { x: 110, y: 95, curve: "right" },
      { x: 175, y: 165, curve: "left" },
      { x: 245, y: 85, curve: "right" },
      { x: 325, y: 165, curve: "left" },
      { x: 405, y: 80, curve: "right" },
      { x: 485, y: 140, curve: "straight" },
      { x: 550, y: 140, curve: "straight" },
    ],
  },
  {
    id: 8,
    title: "8. Final Şampiyonası",
    desc: "Tüm sensör kurallarını sınayan büyük final pisti!",
    points: [
      { x: 50, y: 170, curve: "straight" },
      { x: 110, y: 170, curve: "left" },
      { x: 155, y: 105, curve: "left" },
      { x: 205, y: 55, curve: "right" },
      { x: 270, y: 105, curve: "right" },
      { x: 325, y: 170, curve: "left" },
      { x: 395, y: 115, curve: "left" },
      { x: 450, y: 60, curve: "right" },
      { x: 515, y: 110, curve: "straight" },
      { x: 555, y: 110, curve: "straight" },
    ],
  },
];

const EXTRA_TRACK_NAMES = [
  "9. Kanyon Virajı",
  "10. Kuzey Rüzgârı",
  "11. Hız Tüneli",
  "12. Çift Köprü",
  "13. Zikzak Arena",
  "14. Turbo Kıvrım",
  "15. Akıllı Kavşak",
  "16. Yıldız Pisti",
  "17. Gece Yarışı",
  "18. Robot Rallisi",
  "19. Keskin U-Viraj",
  "20. Mühendis Parkuru",
  "21. Sensör Maratonu",
  "22. Süper Slalom",
  "23. Altın Etap",
  "24. Yarı Final Pisti",
  "25. Büyük MEB Finali",
];

const ALL_TRACKS: LineTrack[] = [
  ...TRACKS,
  ...EXTRA_TRACK_NAMES.map((title, i) => {
    const base = TRACKS[(i + 1) % TRACKS.length];
    const inverted = i % 3 === 1;
    const hasGap = i >= 2 && i % 2 === 0;
    const pts: TrackPoint[] = base.points.map((p, idx) => ({
      x: p.x,
      y: Math.max(45, Math.min(180, p.y + ((i + idx) % 2 === 0 ? -10 : 10))),
      curve: hasGap && idx === Math.floor(base.points.length / 2) ? "gap" : p.curve,
    }));
    return {
      id: 9 + i,
      title,
      desc: inverted
        ? "Ters kontrast pist! Siyah zemin üzerindeki BEYAZ çizgiyi takip et."
        : hasGap
        ? "Kesik çizgi parkuru! İki sensör de boşlukta kalınca ileri devam et."
        : base.desc,
      inverted,
      hasGap,
      gapGoal: hasGap ? ("FWD" as Action) : undefined,
      points: pts,
    };
  }),
];

function generateArenaTrack(tier: ArenaTier, seed: number): LineTrack {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const ptCount = tier === "kolay" ? 7 : tier === "orta" ? 9 : tier === "zor" ? 10 : 12;
  const inverted = tier === "orta" ? rnd() % 2 === 1 : tier === "zor" ? rnd() % 2 === 0 : tier === "ultra";
  const hasGap = tier === "zor" || tier === "ultra";
  const gapGoal: Action | undefined = hasGap ? (tier === "ultra" && rnd() % 2 === 0 ? "STOP" : "FWD") : undefined;
  const speedMs = tier === "kolay" ? 360 : tier === "orta" ? 300 : tier === "zor" ? 260 : 220;

  const points: TrackPoint[] = [];
  let y = 70 + (rnd() % 90);
  const gapIdx = hasGap ? 2 + (rnd() % (ptCount - 4)) : -1;
  for (let i = 0; i < ptCount; i++) {
    const x = Math.round(55 + (i * 495) / (ptCount - 1));
    if (i === 0 || i === ptCount - 1) {
      points.push({ x, y, curve: "straight" });
    } else if (i === gapIdx) {
      points.push({ x, y, curve: "gap" });
    } else {
      const prevY = y;
      const step = (25 + (rnd() % 45)) * (rnd() % 2 === 0 ? -1 : 1);
      y = Math.max(50, Math.min(175, y + step));
      const diff = y - prevY;
      const curve: TrackPoint["curve"] = Math.abs(diff) < 12 ? "straight" : diff < 0 ? "left" : "right";
      points.push({ x, y, curve });
    }
  }

  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  const desc = inverted
    ? `Ters Kontrast (${tName}): Siyah pistte BEYAZ çizgiyi izle!${gapGoal === "STOP" ? " Kesik çizgide acil DUR!" : hasGap ? " Kesik çizgide İLERİ geç!" : ""}`
    : hasGap
    ? `Kesik Çizgi Pisti (${tName}): Virajları dön ve çizgi kesildiğinde ${gapGoal === "STOP" ? "DUR" : "İLERİ GİT"}!`
    : `${tName} Yarış Pisti: ${ptCount} noktalı virajlı parkuru hatasız tamamla!`;

  return {
    id: 10000 + seed,
    title: `Seviye Arenası • ${tName} #${seed}`,
    desc,
    inverted,
    hasGap,
    gapGoal,
    speedMs,
    points,
  };
}

function MiniSensorDiagram({ mode, inverted = false }: { mode: "both" | "left" | "right" | "none"; inverted?: boolean }) {
  const bg = inverted ? "#0f172a" : "#ffffff";
  const line = inverted ? "#f8fafc" : "#0f172a";
  return (
    <svg viewBox="0 0 80 40" className="h-9 w-16 shrink-0 rounded-lg border border-slate-300" style={{ background: bg }}>
      {mode === "both" && <rect x="33" y="0" width="14" height="40" fill={line} />}
      {mode === "left" && <rect x="16" y="0" width="14" height="40" fill={line} />}
      {mode === "right" && <rect x="50" y="0" width="14" height="40" fill={line} />}
      <circle cx="24" cy="20" r="6" fill={mode === "both" || mode === "left" ? "#ef4444" : "#cbd5e1"} stroke="#fff" strokeWidth="2" />
      <circle cx="56" cy="20" r="6" fill={mode === "both" || mode === "right" ? "#ef4444" : "#cbd5e1"} stroke="#fff" strokeWidth="2" />
    </svg>
  );
}

interface LineFollowerGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function LineFollowerGame({ solvedIds = [], onSolve }: LineFollowerGameProps = {}) {
  const arena = useGameArena({
    gameKey: "primary_line",
    returnPath: "/ilkokul?game=line&arena=1",
    allItems: ALL_TRACKS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaTrack(tier, seed),
  });
  const track = arena.currentItem;

  const [bothOnLine, setBothOnLine] = useState<Action>("LEFT");
  const [leftOnLine, setLeftOnLine] = useState<Action>("RIGHT");
  const [rightOnLine, setRightOnLine] = useState<Action>("LEFT");
  const [noneOnLine, setNoneOnLine] = useState<Action>("LEFT");

  const [stepIdx, setStepIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "offtrack">("idle");
  const [failReason, setFailReason] = useState("");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const reset = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setRunning(false);
    setStepIdx(0);
    setStatus("idle");
    setFailReason("");
  };

  // Scramble rules on every new level / arena round so student configures logic each time
  useEffect(() => {
    reset();
    const s = track.id + arena.infSeed;
    setBothOnLine(s % 2 === 0 ? "LEFT" : "RIGHT");
    setLeftOnLine(s % 3 === 0 ? "FWD" : "RIGHT");
    setRightOnLine(s % 2 === 0 ? "LEFT" : "FWD");
    setNoneOnLine(track.gapGoal === "STOP" ? "LEFT" : "STOP");
  }, [track.id, track.gapGoal, arena.mode, arena.tier, arena.infSeed]);

  const loadTrack = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      reset();
    }
  };

  const lineWord = track.inverted ? "BEYAZ" : "SİYAH";
  const floorWord = track.inverted ? "SİYAH" : "BEYAZ";

  const runTrack = () => {
    if (running) return;
    reset();
    setRunning(true);
    const delay = track.speedMs ?? 320;

    let i = 0;
    const tick = () => {
      const pt = track.points[i];
      setStepIdx(i);

      if (pt.curve === "straight" && bothOnLine !== "FWD") {
        setRunning(false);
        setStatus("offtrack");
        setFailReason(`İki sensör de ${lineWord.toLowerCase()} çizgideyken robot İleri Gitmeli!`);
        return;
      }
      if (pt.curve === "left" && leftOnLine !== "LEFT") {
        setRunning(false);
        setStatus("offtrack");
        setFailReason(`Çizgi sola kıvrıldı (Sol Sensör ${lineWord})! Sol sensör kuralını 'Sola Dön' yapmalısın.`);
        return;
      }
      if (pt.curve === "right" && rightOnLine !== "RIGHT") {
        setRunning(false);
        setStatus("offtrack");
        setFailReason(`Çizgi sağa kıvrıldı (Sağ Sensör ${lineWord})! Sağ sensör kuralını 'Sağa Dön' yapmalısın.`);
        return;
      }
      if (pt.curve === "gap" && track.gapGoal && noneOnLine !== track.gapGoal) {
        setRunning(false);
        setStatus("offtrack");
        setFailReason(
          track.gapGoal === "STOP"
            ? "Çizgi kesildi (İki sensör boşta)! Güvenlik kuralı gereği 'Dur' seçmelisin."
            : "Çizgi kısa süreliğine kesildi (İki sensör boşta)! Karşıya geçmek için 'İleri Git' seçmelisin."
        );
        return;
      }

      if (i >= track.points.length - 1) {
        setRunning(false);
        setStatus("won");
        arena.handleWin();
        return;
      }
      i += 1;
      timerRef.current = window.setTimeout(tick, delay);
    };

    timerRef.current = window.setTimeout(tick, 180);
  };

  const bot = track.points[stepIdx] ?? track.points[0];
  const nextPt = track.points[Math.min(stepIdx + 1, track.points.length - 1)];
  const prevPt = track.points[Math.max(stepIdx - 1, 0)];
  const headingRad =
    stepIdx < track.points.length - 1
      ? Math.atan2(nextPt.y - bot.y, nextPt.x - bot.x)
      : Math.atan2(bot.y - prevPt.y, bot.x - prevPt.x);
  const headingDeg = Math.round((headingRad * 180) / Math.PI);
  const leftSeesLine = bot.curve === "straight" || bot.curve === "left";
  const rightSeesLine = bot.curve === "straight" || bot.curve === "right";
  const pathD = track.points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm space-y-5">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={loadTrack}
            getLabel={(t) => t.title}
            accent="amber"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {track.title}</span>
        )}

        {/* Live Sensor Dashboard */}
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border ${
              leftSeesLine
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-100 text-slate-500 border-slate-200"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${leftSeesLine ? "bg-rose-400" : "bg-slate-400"}`} />
            Sol Sensör: {leftSeesLine ? lineWord : floorWord}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border ${
              rightSeesLine
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-slate-100 text-slate-500 border-slate-200"
            }`}
          >
            <span className={`h-2 w-2 rounded-full ${rightSeesLine ? "bg-rose-400" : "bg-slate-400"}`} />
            Sağ Sensör: {rightSeesLine ? lineWord : floorWord}
          </span>
        </div>
      </div>

      <p className="text-xs sm:text-sm font-semibold text-slate-600">
        {track.desc} Aşağıdaki sensör kurallarını ayarla:
      </p>

      {/* Live SVG Racetrack */}
      <div className={`overflow-hidden rounded-3xl border-2 p-3 ${track.inverted ? "border-slate-800 bg-slate-950" : "border-slate-200 bg-[#f8fafc]"}`}>
        <svg viewBox="0 0 600 220" className="w-full h-auto">
          <defs>
            <pattern id="trackGridV2" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke={track.inverted ? "#1e293b" : "#e2e8f0"} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="600" height="220" fill="url(#trackGridV2)" rx="16" />
          <path d={pathD} fill="none" stroke={track.inverted ? "#334155" : "#cbd5e1"} strokeWidth="36" strokeLinecap="round" strokeLinejoin="round" />
          <path
            d={pathD}
            fill="none"
            stroke={track.inverted ? "#f8fafc" : "#0f172a"}
            strokeWidth="14"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={track.hasGap ? "28 10" : undefined}
          />

          {/* Start & Finish */}
          <circle cx={track.points[0].x} cy={track.points[0].y} r="10" fill="#0ea5e9" stroke="#fff" strokeWidth="3" />
          <rect
            x={track.points[track.points.length - 1].x - 6}
            y={track.points[track.points.length - 1].y - 20}
            width="12"
            height="40"
            rx="4"
            fill="#10b981"
            stroke="#fff"
            strokeWidth="2"
          />

          {/* Live Robot with 2 IR Sensors mounted on the FRONT facing direction of travel */}
          <g
            className="transition-all duration-300"
            style={{ transform: `translate(${bot.x}px, ${bot.y}px) rotate(${headingDeg}deg)` }}
          >
            <circle cx="0" cy="0" r="20" fill="#0284c7" stroke="#ffffff" strokeWidth="3" />
            {/* Front sensor bar */}
            <rect x="10" y="-12" width="7" height="24" rx="3" fill="#0f172a" />
            {/* Left sensor (top when facing right) */}
            <circle cx="14" cy="-7" r="4.5" fill={leftSeesLine ? "#ef4444" : "#e2e8f0"} stroke="#ffffff" strokeWidth="1.2" />
            {/* Right sensor (bottom when facing right) */}
            <circle cx="14" cy="7" r="4.5" fill={rightSeesLine ? "#ef4444" : "#e2e8f0"} stroke="#ffffff" strokeWidth="1.2" />
            {/* Direction arrow inside body */}
            <polygon points="4,0 -5,-5 -5,5" fill="#bae6fd" />
          </g>
        </svg>
      </div>

      {/* 3 or 4 Visual Rule Cards with Mini Sensor Diagrams */}
      <div className={`grid grid-cols-1 ${track.hasGap ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-3"} gap-3`}>
        {[
          { mode: "both" as const, title: `İki Sensör ${lineWord}`, sub: "Çizgi tam ortada", val: bothOnLine, set: setBothOnLine },
          { mode: "left" as const, title: `Sol Sensör ${lineWord}`, sub: "Çizgi sola kıvrıldı", val: leftOnLine, set: setLeftOnLine },
          { mode: "right" as const, title: `Sağ Sensör ${lineWord}`, sub: "Çizgi sağa kıvrıldı", val: rightOnLine, set: setRightOnLine },
          ...(track.hasGap
            ? [{ mode: "none" as const, title: `İkisi de ${floorWord}`, sub: track.gapGoal === "STOP" ? "Kesik çizgi (Güvenlik)" : "Kesik çizgi (Geçiş)", val: noneOnLine, set: setNoneOnLine }]
            : []),
        ].map((rule) => (
          <div key={rule.mode} className="rounded-2xl border-2 border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <MiniSensorDiagram mode={rule.mode} inverted={Boolean(track.inverted)} />
              <div>
                <div className="text-xs font-extrabold text-slate-900">{rule.title}</div>
                <div className="text-[11px] font-semibold text-slate-500">{rule.sub}</div>
              </div>
            </div>
            <select
              disabled={running}
              value={rule.val}
              onChange={(e) => {
                rule.set(e.target.value as Action);
                setStatus("idle");
              }}
              className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-xs font-extrabold text-slate-900 focus:border-sky-500 focus:outline-none"
            >
              <option value="FWD">→ İleri Git</option>
              <option value="LEFT">↺ Sola Dön</option>
              <option value="RIGHT">↻ Sağa Dön</option>
              {track.hasGap && <option value="STOP">⏹ Dur</option>}
            </select>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={running}
          onClick={runTrack}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition"
        >
          <Play className="h-4 w-4 fill-white" />
          {running ? "Robot Pistte İlerliyor..." : "Pisti Başlat"}
        </button>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 border-b-4 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-4 w-4" /> Sıfırla
        </button>
      </div>

      {status === "won" && (
        <FeedbackBanner
          status="right"
          message="Harika! Robot tüm virajları sensörleriyle hatasız tamamladı!"
          onNext={() => arena.handleNext(reset)}
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "offtrack" && (
        <FeedbackBanner status="wrong" message={failReason} />
      )}
      </>
      )}
    </div>
  );
}
