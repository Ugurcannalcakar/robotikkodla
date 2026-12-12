"use client";

import {
  BB_COLS,
  BB_ROWS,
  LED_COLORS,
  PART_DEFS,
  Part,
  bbColX,
  formatOhms,
} from "@/lib/sim/parts";
import type { PartVisual } from "@/lib/sim/circuit";

interface PartSvgProps {
  part: Part;
  visual?: PartVisual;
  isSimulating: boolean;
  onButtonPress?: (pressed: boolean) => void;
  onToggleSwitch?: () => void;
}

const BAND_COLORS = [
  "#111827", // 0 black
  "#78350f", // 1 brown
  "#dc2626", // 2 red
  "#f97316", // 3 orange
  "#eab308", // 4 yellow
  "#16a34a", // 5 green
  "#2563eb", // 6 blue
  "#7c3aed", // 7 violet
  "#6b7280", // 8 grey
  "#f8fafc", // 9 white
];

function resistorBands(ohms: number): [string, string, string] {
  const safe = Math.max(1, Math.round(ohms));
  const exp = Math.max(0, Math.floor(Math.log10(safe)) - 1);
  const sig = Math.round(safe / Math.pow(10, exp));
  const d1 = Math.min(9, Math.floor(sig / 10));
  const d2 = Math.min(9, sig % 10);
  const m = Math.min(9, exp);
  return [BAND_COLORS[d1], BAND_COLORS[d2], BAND_COLORS[m]];
}

export function PartSvg({ part, visual, isSimulating, onButtonPress, onToggleSwitch }: PartSvgProps) {
  const def = PART_DEFS[part.type];

  switch (part.type) {
    case "arduino":
      return (
        <g>
          {/* Animated USB Cable when simulating */}
          <g
            style={{
              transform: `translateX(${isSimulating ? 0 : -14}px)`,
              transition: "transform 0.35s ease",
              opacity: isSimulating ? 1 : 0.65,
            }}
          >
            <rect x={-48} y={32} width={22} height={18} rx={2} fill="#334155" stroke="#0f172a" />
            <rect x={-26} y={34} width={14} height={14} fill="#94a3b8" stroke="#475569" />
            <rect x={-64} y={38} width={16} height={6} rx={3} fill="#1e293b" />
          </g>
          {/* Teal PCB */}
          <path
            d="M 4 4 L 288 4 L 296 14 L 296 196 L 288 206 L 4 206 L -2 200 L -2 10 Z"
            fill="#00878F"
            stroke="#005B61"
            strokeWidth={2}
          />
          {/* Top & bottom header strips */}
          <rect x={104} y={4} width={162} height={12} rx={1} fill="#0f172a" />
          <rect x={114} y={194} width={122} height={12} rx={1} fill="#0f172a" />
          {/* USB port */}
          <rect x={-12} y={24} width={38} height={34} rx={2} fill="#cbd5e1" stroke="#64748b" strokeWidth={1.5} />
          {/* DC jack */}
          <rect x={-10} y={144} width={44} height={30} rx={2} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          {/* Reset button */}
          <rect x={18} y={10} width={16} height={14} rx={2} fill="#e2e8f0" stroke="#64748b" />
          <circle cx={26} cy={17} r={4} fill="#ef4444" />
          {/* ATmega328P chip */}
          <rect x={118} y={128} width={132} height={28} rx={2} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          <circle cx={126} cy={142} r={3} fill="#475569" />
          <text x={140} y={145} fill="#94a3b8" fontSize={8} fontFamily="monospace">
            ATMEGA328P-PU
          </text>
          {/* Silkscreen */}
          <text x={92} y={76} fill="#ffffff" fontSize={16} fontWeight={800} letterSpacing={1}>
            ARDUINO
          </text>
          <text x={190} y={76} fill="#cffafe" fontSize={13} fontWeight={700}>
            UNO
          </text>
          <text x={92} y={90} fill="rgba(255,255,255,0.75)" fontSize={8} fontFamily="monospace">
            robotikkodla.com R3
          </text>
          {/* Power ON LED */}
          <text x={242} y={54} fill="#ffffff" fontSize={7} fontWeight={700}>ON</text>
          <circle cx={258} cy={51} r={3.5} fill={visual?.on ? "#22c55e" : "#14532d"} />
          {/* Built-in L (Pin 13) LED */}
          <text x={82} y={40} fill="#ffffff" fontSize={7} fontWeight={700}>L</text>
          <circle cx={93} cy={37} r={3.8} fill={visual?.l13 ? "#facc15" : "#422006"} />
          {/* Pin numbers */}
          {def.pins.map((p) => (
            <text
              key={p.id}
              x={p.x}
              y={p.y < 100 ? 25 : 190}
              textAnchor="middle"
              fill="rgba(255,255,255,0.85)"
              fontSize={5.5}
              fontFamily="monospace"
            >
              {p.label.replace("A4/SDA", "A4").replace("A5/SCL", "A5")}
            </text>
          ))}
        </g>
      );

    case "breadboard":
      return (
        <g>
          <rect x={0} y={0} width={330} height={210} rx={6} fill="#f8fafc" stroke="#cbd5e1" strokeWidth={2} />
          {/* Center trench */}
          <rect x={8} y={100} width={314} height={10} rx={2} fill="#e2e8f0" />
          {/* Power rail stripes */}
          <line x1={16} y1={5} x2={314} y2={5} stroke="#ef4444" strokeWidth={2} />
          <line x1={16} y1={25} x2={314} y2={25} stroke="#3b82f6" strokeWidth={2} />
          <line x1={16} y1={185} x2={314} y2={185} stroke="#3b82f6" strokeWidth={2} />
          <line x1={16} y1={205} x2={314} y2={205} stroke="#ef4444" strokeWidth={2} />
          {/* Holes */}
          {Object.entries(BB_ROWS).map(([row, y]) =>
            Array.from({ length: BB_COLS }, (_, i) => (
              <rect key={`${row}${i}`} x={bbColX(i + 1) - 2} y={y - 2} width={4} height={4} rx={0.8} fill="#475569" opacity={0.75} />
            ))
          )}
          {/* Column numbers every 5 */}
          {[1, 5, 10, 15, 20, 25, 30].map((c) => (
            <text key={c} x={bbColX(c)} y={41} textAnchor="middle" fill="#64748b" fontSize={6.5} fontFamily="monospace">
              {c}
            </text>
          ))}
        </g>
      );

    case "resistor": {
      const ohms = Number(part.props.ohms) || 220;
      const [b1, b2, b3] = resistorBands(ohms);
      return (
        <g>
          <line x1={0} y1={0} x2={40} y2={0} stroke="#94a3b8" strokeWidth={2.5} strokeLinecap="round" />
          <rect x={8} y={-6} width={24} height={12} rx={4} fill="#e7d3b0" stroke="#a68a64" strokeWidth={1} />
          <rect x={12} y={-6} width={3} height={12} fill={b1} />
          <rect x={17} y={-6} width={3} height={12} fill={b2} />
          <rect x={22} y={-6} width={3} height={12} fill={b3} />
          <rect x={27} y={-6} width={2.5} height={12} fill="#d97706" />
          <text x={20} y={14} textAnchor="middle" fill="#334155" fontSize={6.5} fontWeight={700} fontFamily="monospace">
            {formatOhms(ohms)}
          </text>
        </g>
      );
    }

    case "led": {
      const color = LED_COLORS[String(part.props.color)]?.hex ?? "#ef4444";
      const b = visual?.b ?? 0;
      const burned = !!visual?.burned;
      return (
        <g>
          {!burned && b > 0.02 && (
            <circle cx={5} cy={14} r={18} fill={color} opacity={0.45 * b} />
          )}
          <line x1={0} y1={24} x2={0} y2={40} stroke="#94a3b8" strokeWidth={2.2} />
          <path d="M 10 24 L 10 30 L 13 33 L 10 36 L 10 40" fill="none" stroke="#94a3b8" strokeWidth={2.2} />
          <path
            d="M -4 24 L -4 14 A 9 9 0 0 1 14 14 L 14 24 Z"
            fill={burned ? "#334155" : color}
            opacity={burned ? 0.95 : 0.4 + 0.6 * b}
            stroke={burned ? "#f59e0b" : "#475569"}
            strokeWidth={burned ? 1.8 : 1}
          />
          <rect x={-6} y={22} width={22} height={4} rx={1.5} fill={burned ? "#1e293b" : color} />
          {burned && (
            <g>
              <circle cx={5} cy={14} r={7} fill="#f59e0b" />
              <text x={5} y={17.5} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={900}>!</text>
            </g>
          )}
        </g>
      );
    }

    case "rgb_led": {
      const [r, g, b] = visual?.rgb ?? [0, 0, 0];
      const lit = Math.max(r, g, b) > 0.02;
      const fill = lit
        ? `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`
        : "#e2e8f0";
      return (
        <g>
          {lit && !visual?.burned && <circle cx={15} cy={14} r={20} fill={fill} opacity={0.42} />}
          <line x1={0} y1={24} x2={0} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={24} x2={10} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={24} x2={20} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={30} y1={24} x2={30} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <path d="M 3 24 L 3 13 A 12 12 0 0 1 27 13 L 27 24 Z" fill={visual?.burned ? "#334155" : fill} stroke="#475569" strokeWidth={1.2} />
          {visual?.burned && (
            <g>
              <circle cx={15} cy={13} r={7} fill="#f59e0b" />
              <text x={15} y={16.5} textAnchor="middle" fill="#0f172a" fontSize={10} fontWeight={900}>!</text>
            </g>
          )}
        </g>
      );
    }

    case "button": {
      const pressed = !!part.props.pressed;
      return (
        <g
          onMouseDown={(e) => {
            if (!isSimulating) return;
            e.stopPropagation();
            onButtonPress?.(true);
          }}
          onMouseUp={(e) => {
            if (!isSimulating) return;
            e.stopPropagation();
            onButtonPress?.(false);
          }}
          onMouseLeave={() => isSimulating && pressed && onButtonPress?.(false)}
          style={{ cursor: isSimulating ? "pointer" : "grab" }}
        >
          <rect x={-2} y={-2} width={24} height={34} rx={4} fill="#cbd5e1" stroke="#475569" strokeWidth={1.2} />
          <circle cx={10} cy={15} r={8} fill={pressed ? "#2563eb" : "#1e293b"} stroke="#0f172a" strokeWidth={1.2} />
          <circle cx={0} cy={0} r={2} fill="#64748b" />
          <circle cx={20} cy={0} r={2} fill="#64748b" />
          <circle cx={0} cy={30} r={2} fill="#64748b" />
          <circle cx={20} cy={30} r={2} fill="#64748b" />
        </g>
      );
    }

    case "slide_switch": {
      const pos = Number(part.props.pos) === 1;
      return (
        <g
          onClick={(e) => {
            if (!isSimulating) return;
            e.stopPropagation();
            onToggleSwitch?.();
          }}
          style={{ cursor: isSimulating ? "pointer" : "grab" }}
        >
          <line x1={0} y1={18} x2={0} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={18} x2={10} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={18} x2={20} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <rect x={-6} y={6} width={32} height={14} rx={3} fill="#334155" stroke="#0f172a" />
          <rect x={pos ? 10 : -2} y={8} width={12} height={10} rx={2} fill="#f8fafc" />
        </g>
      );
    }

    case "potentiometer": {
      const pos = Math.min(1, Math.max(0, Number(part.props.pos) || 0));
      const deg = -135 + pos * 270;
      return (
        <g>
          <line x1={0} y1={18} x2={0} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={18} x2={10} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={18} x2={20} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={10} cy={10} r={14} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          <circle cx={10} cy={10} r={8} fill="#3b82f6" />
          <g transform={`translate(10,10) rotate(${deg})`}>
            <line x1={0} y1={0} x2={0} y2={-7} stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" />
          </g>
        </g>
      );
    }

    case "battery_9v":
      return (
        <g>
          <rect x={-8} y={6} width={36} height={60} rx={4} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          <rect x={-8} y={6} width={36} height={14} rx={2} fill="#d97706" />
          <rect x={-2} y={0} width={5} height={6} fill="#94a3b8" />
          <rect x={17} y={0} width={5} height={6} fill="#facc15" />
          <text x={10} y={42} textAnchor="middle" fill="#f8fafc" fontSize={11} fontWeight={800}>9V</text>
        </g>
      );

    case "ldr":
      return (
        <g>
          <line x1={0} y1={16} x2={0} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={16} x2={10} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={5} cy={10} r={11} fill="#fde68a" stroke="#b45309" strokeWidth={1.5} />
          <path d="M -2 10 Q 1.5 5 5 10 T 12 10" fill="none" stroke="#b45309" strokeWidth={1.5} />
        </g>
      );

    case "temp_sensor":
      return (
        <g>
          <line x1={0} y1={18} x2={0} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={18} x2={10} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={18} x2={20} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <rect x={-4} y={2} width={28} height={18} rx={3} fill="#1e293b" stroke="#0f172a" />
          <text x={10} y={13.5} textAnchor="middle" fill="#cbd5e1" fontSize={6.5} fontFamily="monospace">TMP36</text>
        </g>
      );

    case "ultrasonic":
      return (
        <g>
          <rect x={-23} y={2} width={76} height={32} rx={4} fill="#1d4ed8" stroke="#1e3a8a" strokeWidth={1.5} />
          <circle cx={-3} cy={18} r={11} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
          <circle cx={33} cy={18} r={11} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
          <line x1={0} y1={34} x2={0} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={34} x2={10} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={34} x2={20} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={30} y1={34} x2={30} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <text x={15} y={10} textAnchor="middle" fill="#dbeafe" fontSize={5.5} fontFamily="monospace">
            {part.props.cm ?? 100} cm
          </text>
        </g>
      );

    case "buzzer": {
      const active = (visual?.freq ?? 0) > 0;
      return (
        <g>
          <line x1={0} y1={18} x2={0} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <line x1={10} y1={18} x2={10} y2={30} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={5} cy={7} r={14} fill="#1e293b" stroke="#0f172a" strokeWidth={1.5} />
          <circle cx={5} cy={7} r={4} fill="#475569" />
          <text x={13} y={2} fill="#e2e8f0" fontSize={7} fontWeight={800}>+</text>
          {active && <circle cx={5} cy={7} r={18} fill="none" stroke="#f43f5e" strokeWidth={1.5} strokeDasharray="3 3" />}
        </g>
      );
    }

    case "servo": {
      const angle = visual?.angle ?? 90;
      return (
        <g>
          <line x1={0} y1={42} x2={0} y2={60} stroke="#78350f" strokeWidth={2.5} />
          <line x1={10} y1={42} x2={10} y2={60} stroke="#ef4444" strokeWidth={2.5} />
          <line x1={20} y1={42} x2={20} y2={60} stroke="#f59e0b" strokeWidth={2.5} />
          <rect x={-14} y={6} width={48} height={38} rx={4} fill="#2563eb" stroke="#1d4ed8" strokeWidth={1.5} />
          <g transform={`translate(10, 18) rotate(${angle - 90})`}>
            <rect x={-4} y={-20} width={8} height={25} rx={4} fill="#f8fafc" stroke="#94a3b8" strokeWidth={1} />
            <circle cx={0} cy={0} r={3.5} fill="#cbd5e1" />
          </g>
        </g>
      );
    }

    case "dc_motor": {
      const spinning = Math.abs(visual?.speed ?? 0) > 0.05;
      return (
        <g>
          <line x1={0} y1={30} x2={0} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <line x1={20} y1={30} x2={20} y2={40} stroke="#94a3b8" strokeWidth={2} />
          <circle cx={10} cy={16} r={16} fill="#cbd5e1" stroke="#475569" strokeWidth={1.5} />
          <circle cx={10} cy={16} r={5} fill="#334155" />
          {spinning && <circle cx={10} cy={16} r={11} fill="none" stroke="#22c55e" strokeWidth={2} strokeDasharray="5 4" />}
        </g>
      );
    }

    case "lcd_i2c": {
      const lines = visual?.lcd ?? ["                ", "                "];
      return (
        <g>
          <rect x={-18} y={2} width={196} height={76} rx={5} fill="#15803d" stroke="#14532d" strokeWidth={2} />
          <rect x={-4} y={14} width={168} height={50} rx={3} fill={visual?.lcdOn ? "#84cc16" : "#365314"} stroke="#1a2e05" />
          <text x={4} y={34} fill="#0f172a" fontSize={12} fontFamily="monospace" fontWeight={700}>
            {lines[0]}
          </text>
          <text x={4} y={54} fill="#0f172a" fontSize={12} fontFamily="monospace" fontWeight={700}>
            {lines[1]}
          </text>
        </g>
      );
    }

    case "multimeter":
      return (
        <g>
          <rect x={-18} y={0} width={56} height={70} rx={6} fill="#f59e0b" stroke="#b45309" strokeWidth={1.5} />
          <rect x={-12} y={8} width={44} height={22} rx={2} fill="#dcfce7" stroke="#14532d" />
          <text x={10} y={23} textAnchor="middle" fill="#0f172a" fontSize={9.5} fontWeight={800} fontFamily="monospace">
            {visual?.meter ?? (part.props.mode === "A" ? "0.0 mA" : "0.00 V")}
          </text>
          <circle cx={10} cy={46} r={10} fill="#1e293b" />
          <text x={10} y={49.5} textAnchor="middle" fill="#f8fafc" fontSize={8} fontWeight={800}>
            {part.props.mode === "A" ? "A" : "V"}
          </text>
        </g>
      );
  }
}
