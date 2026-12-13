"use client";

import { MotorPreset, RobotCategory, SensorPreset, WheelPreset } from "@/lib/mebRobotSim";

export function MotorIllustration({ motor }: { motor: MotorPreset }) {
  if (motor.visualType === "tt") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        {/* Yellow TT Gearbox */}
        <rect x="6" y="10" width="38" height="28" rx="4" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
        <rect x="44" y="14" width="22" height="20" rx="3" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
        <circle cx="20" cy="24" r="6" fill="#ffffff" stroke="#854d0e" strokeWidth="2" />
        <rect x="66" y="21" width="10" height="6" rx="1" fill="#e2e8f0" />
      </svg>
    );
  }
  if (motor.visualType === "n20") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        {/* Brass Gearbox + Silver Motor Body */}
        <rect x="8" y="14" width="22" height="20" rx="2" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
        <line x1="14" y1="14" x2="14" y2="34" stroke="#92400e" strokeWidth="1.5" />
        <line x1="22" y1="14" x2="22" y2="34" stroke="#92400e" strokeWidth="1.5" />
        <rect x="30" y="15" width="32" height="18" rx="3" fill={motor.color} stroke="#e2e8f0" strokeWidth="1.2" />
        <rect x="62" y="21" width="14" height="6" rx="1" fill="#f8fafc" />
      </svg>
    );
  }
  if (motor.visualType === "25d") {
    return (
      <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
        {/* Heavy Cylindrical 25D Sumo Motor */}
        <rect x="8" y="10" width="46" height="28" rx="6" fill="#334155" stroke="#f97316" strokeWidth="1.8" />
        <rect x="54" y="13" width="10" height="22" rx="2" fill="#94a3b8" />
        <rect x="64" y="20" width="13" height="8" rx="1.5" fill="#f8fafc" />
        <circle cx="22" cy="24" r="5" fill="#f97316" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 48" className="h-10 w-16 shrink-0">
      {/* Coreless Racing Motor */}
      <rect x="10" y="12" width="48" height="24" rx="10" fill="#581c87" stroke="#c084fc" strokeWidth="1.5" />
      <rect x="58" y="21" width="16" height="6" rx="1" fill="#f8fafc" />
      <line x1="22" y1="12" x2="22" y2="36" stroke="#c084fc" strokeWidth="1.5" />
    </svg>
  );
}

export function WheelIllustration({ wheel }: { wheel: WheelPreset }) {
  // Scale radius visually from 32mm..65mm
  const r = Math.round(13 + ((wheel.diameterMm - 32) / (65 - 32)) * 9);
  return (
    <svg viewBox="0 0 56 56" className="h-12 w-12 shrink-0">
      <circle cx="28" cy="28" r={r} fill="#0f172a" stroke={wheel.color} strokeWidth="4.5" strokeDasharray={wheel.visualType === "sumo" ? "4 2" : "none"} />
      <circle cx="28" cy="28" r={Math.max(5, r - 8)} fill="#334155" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="28" cy="28" r="3" fill="#f8fafc" />
    </svg>
  );
}

export function SensorIllustration({ sensor }: { sensor: SensorPreset }) {
  if (sensor.visualType === "qtr3" || sensor.visualType === "qtr8" || sensor.visualType === "qtr16") {
    const count = sensor.visualType === "qtr3" ? 3 : sensor.visualType === "qtr8" ? 6 : 10;
    return (
      <svg viewBox="0 0 84 36" className="h-9 w-16 shrink-0">
        <rect x="4" y="8" width="76" height="20" rx="3" fill="#0f172a" stroke="#ef4444" strokeWidth="1.5" />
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
        <rect x="6" y="6" width="72" height="28" rx="4" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.5" />
        <circle cx="25" cy="20" r="10" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <circle cx="59" cy="20" r="10" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
        <circle cx="25" cy="20" r="5" fill="#334155" />
        <circle cx="59" cy="20" r="5" fill="#334155" />
      </svg>
    );
  }
  if (sensor.visualType === "mz80") {
    return (
      <svg viewBox="0 0 84 40" className="h-9 w-16 shrink-0">
        <rect x="12" y="11" width="52" height="18" rx="4" fill="#ea580c" stroke="#fdba74" strokeWidth="1.5" />
        <rect x="64" y="13" width="12" height="14" rx="2" fill="#0f172a" />
        <circle cx="20" cy="20" r="3" fill="#ef4444" />
      </svg>
    );
  }
  // VL53L0X ToF Laser
  return (
    <svg viewBox="0 0 84 40" className="h-9 w-16 shrink-0">
      <rect x="14" y="8" width="44" height="24" rx="4" fill="#6d28d9" stroke="#c4b5fd" strokeWidth="1.5" />
      <rect x="30" y="15" width="12" height="10" rx="2" fill="#0f172a" stroke="#a78bfa" />
      <line x1="42" y1="20" x2="78" y2="20" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 2" />
    </svg>
  );
}

export function AnimatedRobotArena({
  category,
  passed,
  isRunning,
  speedMs,
}: {
  category: RobotCategory;
  passed: boolean | null;
  isRunning: boolean;
  speedMs: number;
}) {
  if (category === "sumo") {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-center">
        <svg viewBox="0 0 420 180" className="w-full max-w-md h-44">
          {/* Dohyo Ring */}
          <ellipse cx="210" cy="90" rx="150" ry="74" fill="#0f172a" stroke="#f8fafc" strokeWidth="5" />
          <line x1="190" y1="75" x2="190" y2="105" stroke="#94a3b8" strokeWidth="2" />
          <line x1="230" y1="75" x2="230" y2="105" stroke="#94a3b8" strokeWidth="2" />

          {/* Student Sumo Robot */}
          <g
            style={{
              transform: isRunning
                ? "translateX(20px)"
                : passed === true
                ? "translateX(55px)"
                : passed === false
                ? "translateX(-65px)"
                : "translateX(0px)",
              transition: "transform 600ms ease-out",
            }}
          >
            <rect x="135" y="70" width="42" height="40" rx="6" fill="#f97316" stroke="#ffedd5" strokeWidth="2" />
            <polygon points="177,70 187,76 187,104 177,110" fill="#cbd5e1" />
            <text x="156" y="94" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">SEN</text>
          </g>

          {/* Opponent Robot */}
          <g
            style={{
              transform: isRunning
                ? "translateX(15px)"
                : passed === true
                ? "translateX(115px)"
                : passed === false
                ? "translateX(-30px)"
                : "translateX(0px)",
              transition: "transform 600ms ease-out",
            }}
          >
            <rect x="235" y="70" width="42" height="40" rx="6" fill="#475569" stroke="#94a3b8" strokeWidth="2" />
            <text x="256" y="94" textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="bold">RAKİP</text>
          </g>
        </svg>
      </div>
    );
  }

  // Line Follower / Maze / Obstacle Track
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3 flex items-center justify-center">
      <svg viewBox="0 0 600 160" className="w-full h-40">
        <rect width="600" height="160" rx="12" fill="#f8fafc" />
        {/* Black Line Track */}
        <path
          d="M 35 120 L 160 120 Q 210 120 220 75 T 340 50 L 420 50 Q 460 50 470 95 L 560 95"
          fill="none"
          stroke="#0f172a"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Start & Finish */}
        <circle cx="35" cy="120" r="8" fill="#10b981" />
        <rect x="545" y="75" width="12" height="40" fill="#f59e0b" />

        {/* Animated Line Robot */}
        <g
          style={{
            transform: isRunning
              ? "translate(230px, 60px)"
              : passed === true
              ? "translate(525px, 95px)"
              : passed === false
              ? "translate(245px, 28px) rotate(-25deg)"
              : "translate(50px, 120px)",
            transition: `transform ${Math.max(400, 900 - speedMs * 180)}ms ease-in-out`,
          }}
        >
          <rect x="-18" y="-13" width="36" height="26" rx="5" fill="#0284c7" stroke="#0f172a" strokeWidth="2" />
          {/* Sensor bar in front */}
          <rect x="14" y="-11" width="5" height="22" rx="1" fill="#ef4444" />
        </g>
      </svg>
    </div>
  );
}
