"use client";

import { useEffect, useRef } from "react";
import {
  BoardPreset,
  MotorPreset,
  RobotCategory,
  SensorPreset,
  WheelPreset,
} from "@/lib/mebRobotSim";

export function BoardIllustration({ board }: { board: BoardPreset }) {
  return (
    <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
      <rect
        x="8"
        y="8"
        width="64"
        height="32"
        rx="4"
        fill={board.color}
        stroke="#e2e8f0"
        strokeWidth="1.4"
      />
      {/* Main MCU chip */}
      <rect
        x="26"
        y="16"
        width="20"
        height="16"
        rx="2"
        fill="#0f172a"
        stroke="#94a3b8"
        strokeWidth="1"
      />
      {/* USB Port */}
      <rect x="4" y="18" width="8" height="12" rx="1.5" fill="#cbd5e1" />
      {/* Pin headers */}
      <line
        x1="16"
        y1="11"
        x2="64"
        y2="11"
        stroke="#fde047"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
      <line
        x1="16"
        y1="37"
        x2="64"
        y2="37"
        stroke="#fde047"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
      {/* Wi-Fi Antenna trace for ESP32 */}
      {board.hasWireless && (
        <path
          d="M 56 17 Q 63 14 66 24 Q 63 34 56 31"
          fill="none"
          stroke="#fef08a"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

export function MotorIllustration({ motor }: { motor: MotorPreset }) {
  if (motor.visualType === "tt") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        <rect
          x="6"
          y="10"
          width="38"
          height="28"
          rx="4"
          fill="#eab308"
          stroke="#fef08a"
          strokeWidth="1.5"
        />
        <rect
          x="44"
          y="14"
          width="22"
          height="20"
          rx="3"
          fill="#cbd5e1"
          stroke="#94a3b8"
          strokeWidth="1"
        />
        <circle
          cx="20"
          cy="24"
          r="6"
          fill="#ffffff"
          stroke="#854d0e"
          strokeWidth="2"
        />
        <rect x="66" y="21" width="10" height="6" rx="1" fill="#e2e8f0" />
      </svg>
    );
  }
  if (motor.visualType === "n20") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        <rect
          x="8"
          y="14"
          width="22"
          height="20"
          rx="2"
          fill="#d97706"
          stroke="#fde68a"
          strokeWidth="1.2"
        />
        <line
          x1="14"
          y1="14"
          x2="14"
          y2="34"
          stroke="#92400e"
          strokeWidth="1.5"
        />
        <line
          x1="22"
          y1="14"
          x2="22"
          y2="34"
          stroke="#92400e"
          strokeWidth="1.5"
        />
        <rect
          x="30"
          y="15"
          width="32"
          height="18"
          rx="3"
          fill={motor.color}
          stroke="#e2e8f0"
          strokeWidth="1.2"
        />
        <rect x="62" y="21" width="14" height="6" rx="1" fill="#f8fafc" />
      </svg>
    );
  }
  if (motor.visualType === "25d") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        <rect
          x="8"
          y="10"
          width="46"
          height="28"
          rx="6"
          fill="#334155"
          stroke="#f97316"
          strokeWidth="1.8"
        />
        <rect x="54" y="13" width="10" height="22" rx="2" fill="#94a3b8" />
        <rect x="64" y="20" width="13" height="8" rx="1.5" fill="#f8fafc" />
        <circle cx="22" cy="24" r="5" fill="#f97316" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
      <rect
        x="10"
        y="12"
        width="48"
        height="24"
        rx="10"
        fill="#581c87"
        stroke="#c084fc"
        strokeWidth="1.5"
      />
      <rect x="58" y="21" width="16" height="6" rx="1" fill="#f8fafc" />
      <line
        x1="22"
        y1="12"
        x2="22"
        y2="36"
        stroke="#c084fc"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function WheelIllustration({ wheel }: { wheel: WheelPreset }) {
  const r = Math.round(13 + ((wheel.diameterMm - 32) / (65 - 32)) * 9);
  return (
    <svg viewBox="0 0 56 56" className="h-12 w-12 shrink-0">
      <circle
        cx="28"
        cy="28"
        r={r}
        fill="#0f172a"
        stroke={wheel.color}
        strokeWidth="4.5"
        strokeDasharray={wheel.visualType === "sumo" ? "4 2" : "none"}
      />
      <circle
        cx="28"
        cy="28"
        r={Math.max(5, r - 8)}
        fill="#334155"
        stroke="#94a3b8"
        strokeWidth="1.5"
      />
      <circle cx="28" cy="28" r="3" fill="#f8fafc" />
    </svg>
  );
}

export function SensorIllustration({ sensor }: { sensor: SensorPreset }) {
  if (
    sensor.visualType === "qtr3" ||
    sensor.visualType === "qtr8" ||
    sensor.visualType === "qtr16"
  ) {
    const count =
      sensor.visualType === "qtr3"
        ? 3
        : sensor.visualType === "qtr8"
        ? 6
        : 10;
    return (
      <svg viewBox="0 0 84 36" className="h-9 w-16 shrink-0">
        <rect
          x="4"
          y="8"
          width="76"
          height="20"
          rx="3"
          fill="#0f172a"
          stroke="#ef4444"
          strokeWidth="1.5"
        />
        {Array.from({ length: count }).map((_, i) => {
          const x = 10 + i * (64 / Math.max(1, count - 1));
          return (
            <g key={i}>
              <rect x={x - 2} y="13" width="4" height="7" rx="1" fill="#e2e8f0" />
              <circle cx={x} cy="24" r="1.5" fill="#f43f5e" />
            </g>
          );
        })}
      </svg>
    );
  }
  if (sensor.visualType === "hcsr04") {
    return (
      <svg viewBox="0 0 84 40" className="h-9 w-16 shrink-0">
        <rect
          x="6"
          y="6"
          width="72"
          height="28"
          rx="4"
          fill="#1d4ed8"
          stroke="#60a5fa"
          strokeWidth="1.5"
        />
        <circle
          cx="25"
          cy="20"
          r="10"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="2"
        />
        <circle
          cx="59"
          cy="20"
          r="10"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="2"
        />
        <circle cx="25" cy="20" r="5" fill="#334155" />
        <circle cx="59" cy="20" r="5" fill="#334155" />
      </svg>
    );
  }
  if (sensor.visualType === "mz80") {
    return (
      <svg viewBox="0 0 84 40" className="h-9 w-16 shrink-0">
        <rect
          x="12"
          y="11"
          width="52"
          height="18"
          rx="4"
          fill="#ea580c"
          stroke="#fdba74"
          strokeWidth="1.5"
        />
        <rect x="64" y="13" width="12" height="14" rx="2" fill="#0f172a" />
        <circle cx="20" cy="20" r="3" fill="#ef4444" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 84 40" className="h-9 w-16 shrink-0">
      <rect
        x="14"
        y="8"
        width="44"
        height="24"
        rx="4"
        fill="#6d28d9"
        stroke="#c4b5fd"
        strokeWidth="1.5"
      />
      <rect
        x="30"
        y="15"
        width="12"
        height="10"
        rx="2"
        fill="#0f172a"
        stroke="#a78bfa"
      />
      <line
        x1="42"
        y1="20"
        x2="78"
        y2="20"
        stroke="#f43f5e"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
    </svg>
  );
}

/**
 * 60fps HTML5 Canvas Arena reflecting actual MEB / Kodelig Rulebook Tracks.
 */
export function AnimatedRobotArena({
  category,
  passed,
  isRunning,
  speedMs,
  violations,
}: {
  category: RobotCategory;
  passed: boolean | null;
  isRunning: boolean;
  speedMs: number;
  violations: string[];
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    if (isRunning) {
      progressRef.current = 0;
      startTimeRef.current = performance.now();
    } else {
      startTimeRef.current = null;
    }

    const drawFrame = (now: number) => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const targetEnd = passed === false ? 0.56 : 1.0;

      if (isRunning && startTimeRef.current !== null) {
        const elapsed = now - startTimeRef.current;
        const duration = 2100; // smooth 2.1s run
        const rawT = Math.min(1, elapsed / duration);
        // Smooth ease-in-out
        const eased =
          rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
        progressRef.current = eased * targetEnd;
      } else if (passed === true) {
        progressRef.current = 1;
      } else if (passed === false) {
        progressRef.current = 0.56;
      } else {
        progressRef.current = 0;
      }

      const t = progressRef.current;

      if (category === "line_basic" || category === "line_pro") {
        // White PVC arena
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, W, H);

        // If İleri/Hızlı Çizgi: Inverted black-background zone in center!
        if (category === "line_pro") {
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(250, 14, 180, H - 28);
          ctx.fillStyle = "#94a3b8";
          ctx.font = "bold 10px sans-serif";
          ctx.fillText("TERS RENK BÖLGESİ", 285, 32);
        }

        // Waypoints for official-style circuit
        const pts =
          category === "line_basic"
            ? [
                { x: 55, y: 175 },
                { x: 165, y: 175 },
                { x: 215, y: 70 },
                { x: 380, y: 70 },
                { x: 430, y: 175 },
                { x: 560, y: 175 },
                { x: 645, y: 105 },
              ]
            : [
                { x: 50, y: 180 },
                { x: 150, y: 180 },
                { x: 205, y: 65 },
                { x: 340, y: 145 },
                { x: 430, y: 60 },
                { x: 530, y: 175 },
                { x: 650, y: 95 },
              ];

        // Draw track segments
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = 11;

        for (let i = 0; i < pts.length - 1; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const inInverted = category === "line_pro" && i === 2;
          const isGap = category === "line_pro" && i === 4;

          ctx.strokeStyle = inInverted ? "#ffffff" : "#0f172a";
          if (isGap) {
            ctx.setLineDash([12, 16]);
          } else {
            ctx.setLineDash([]);
          }
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Start / Finish Gates
        ctx.fillStyle = "#10b981";
        ctx.fillRect(45, 152, 8, 46);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(638, 80, 10, 50);

        // Compute robot position along polyline
        const totalSegs = pts.length - 1;
        const scaled = t * totalSegs;
        const idx = Math.min(totalSegs - 1, Math.floor(scaled));
        const localT = scaled - idx;
        const pA = pts[idx];
        const pB = pts[idx + 1];

        let rx = pA.x + (pB.x - pA.x) * localT;
        let ry = pA.y + (pB.y - pA.y) * localT;
        let angle = Math.atan2(pB.y - pA.y, pB.x - pA.x);

        // Wobble/fly off if failed
        if (passed === false && !isRunning && violations.length === 0) {
          ry -= 26;
          angle -= 0.55;
        }

        // Draw Robot
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(angle);
        ctx.fillStyle = "#0284c7";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.fillRect(-16, -12, 32, 24);
        ctx.strokeRect(-16, -12, 32, 24);
        // QTR IR bar in front
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(13, -10, 5, 20);
        ctx.restore();
      } else if (category === "sumo") {
        // Dark arena floor
        ctx.fillStyle = "#020617";
        ctx.fillRect(0, 0, W, H);

        // Official 77cm Dohyo
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 92, 0, Math.PI * 2);
        ctx.fillStyle = "#0f172a";
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#f8fafc"; // White Tawara ring
        ctx.stroke();

        // Shikiri brown start lines
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 22, H / 2 - 18);
        ctx.lineTo(W / 2 - 22, H / 2 + 18);
        ctx.moveTo(W / 2 + 22, H / 2 - 18);
        ctx.lineTo(W / 2 + 22, H / 2 + 18);
        ctx.stroke();

        // Robot positions
        let senX = W / 2 - 48;
        let rakipX = W / 2 + 48;
        if (isRunning) {
          senX += t * 32;
          rakipX -= t * 18;
        } else if (passed === true) {
          senX = W / 2 + 34;
          rakipX = W / 2 + 118; // Pushed out!
        } else if (passed === false && violations.length === 0) {
          senX = W / 2 - 118; // Pushed out!
          rakipX = W / 2 - 34;
        }

        // SEN (Orange wedge)
        ctx.fillStyle = "#f97316";
        ctx.fillRect(senX - 18, H / 2 - 18, 36, 36);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px sans-serif";
        ctx.fillText("SEN", senX - 10, H / 2 + 4);

        // RAKİP
        ctx.fillStyle = "#475569";
        ctx.fillRect(rakipX - 18, H / 2 - 18, 36, 36);
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText("RAKİP", rakipX - 15, H / 2 + 4);
      } else {
        // Micromouse Maze (8x16 style grid)
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, W, H);

        // Grid cells
        ctx.strokeStyle = "#1e293b";
        ctx.lineWidth = 1;
        for (let x = 40; x < W - 40; x += 44) {
          ctx.beginPath();
          ctx.moveTo(x, 20);
          ctx.lineTo(x, H - 20);
          ctx.stroke();
        }

        // Maze walls
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(40, 20);
        ctx.lineTo(W - 40, 20);
        ctx.lineTo(W - 40, H - 20);
        ctx.lineTo(40, H - 20);
        ctx.closePath();
        // Inner walls
        ctx.moveTo(150, 20);
        ctx.lineTo(150, 145);
        ctx.moveTo(270, 80);
        ctx.lineTo(270, H - 20);
        ctx.moveTo(400, 20);
        ctx.lineTo(400, 150);
        ctx.moveTo(520, 75);
        ctx.lineTo(520, H - 20);
        ctx.stroke();

        // Goal cell
        ctx.fillStyle = "rgba(16, 185, 129, 0.25)";
        ctx.fillRect(W - 110, 30, 60, 50);
        ctx.fillStyle = "#10b981";
        ctx.font = "bold 11px sans-serif";
        ctx.fillText("HEDEF", W - 98, 59);

        // Path waypoints
        const mPts = [
          { x: 95, y: 175 },
          { x: 95, y: 170 },
          { x: 210, y: 170 },
          { x: 210, y: 55 },
          { x: 335, y: 55 },
          { x: 335, y: 170 },
          { x: 460, y: 170 },
          { x: 460, y: 55 },
          { x: 615, y: 55 },
        ];
        const total = mPts.length - 1;
        const sc = t * total;
        const idx = Math.min(total - 1, Math.floor(sc));
        const lt = sc - idx;
        const rx = mPts[idx].x + (mPts[idx + 1].x - mPts[idx].x) * lt;
        const ry = mPts[idx].y + (mPts[idx + 1].y - mPts[idx].y) * lt;

        // Laser scan cone
        ctx.strokeStyle = "rgba(56, 189, 248, 0.7)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 28, ry);
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx, ry - 26);
        ctx.stroke();

        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(rx, ry, 12, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isRunning && startTimeRef.current !== null && now - startTimeRef.current < 2150) {
        animId = requestAnimationFrame(drawFrame);
      }
    };

    animId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(animId);
  }, [category, passed, isRunning, speedMs, violations.length]);

  return (
    <div className="relative rounded-2xl border-2 border-slate-700 bg-slate-950 overflow-hidden">
      <canvas
        ref={canvasRef}
        width={700}
        height={220}
        className="w-full h-48 sm:h-56 block"
      />
      {violations.length > 0 && (
        <div className="absolute inset-0 bg-rose-950/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center">
          <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white mb-2">
            HAKEM KONTROLÜ: DİSKALİFİYE
          </span>
          <p className="text-sm font-bold text-rose-100 max-w-lg">
            {violations[0]}
          </p>
        </div>
      )}
    </div>
  );
}
