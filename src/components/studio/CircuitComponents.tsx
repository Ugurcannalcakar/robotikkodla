"use client";

import { ARDUINO_PINS, COMP_PINS, CanvasComponent } from "./types";

interface ArduinoProps {
  x: number;
  y: number;
  isSimulating: boolean;
  builtinLedOn: boolean;
  pendingPin: { compId: string; pinId: string } | null;
  onMouseDown?: (e: React.MouseEvent) => void;
  onPinClick: (compId: string, pinId: string) => void;
}

export function ArduinoUnoBoard({
  x,
  y,
  isSimulating,
  builtinLedOn,
  pendingPin,
  onMouseDown,
  onPinClick,
}: ArduinoProps) {
  return (
    <div
      style={{ left: x, top: y }}
      onMouseDown={onMouseDown}
      className="absolute w-[310px] h-[200px] cursor-grab active:cursor-grabbing"
    >
      {/* Animated USB Cable */}
      <div
        className={`pointer-events-none absolute -left-[78px] top-[28px] flex items-center transition-all duration-500 ${
          isSimulating ? "translate-x-[16px]" : "-translate-x-[6px] opacity-80"
        }`}
      >
        <div className="h-2.5 w-8 bg-slate-800 rounded-l-full" />
        <div className="h-8 w-12 rounded-sm bg-slate-700 border border-slate-900 shadow flex items-center justify-center">
          <div className="h-4 w-6 border border-slate-500 rounded-[2px]" />
        </div>
        <div className="h-5 w-4 bg-slate-300 border border-slate-400" />
      </div>

      {/* Realistic SVG Arduino Uno R3 */}
      <svg width="310" height="200" viewBox="0 0 310 200" className="drop-shadow-xl">
        {/* Main Teal PCB */}
        <path
          d="M 10 4 L 296 4 L 306 14 L 306 186 L 296 196 L 10 196 L 4 190 L 4 10 Z"
          fill="#00878F"
          stroke="#005F66"
          strokeWidth="2.5"
        />
        {/* White silkscreen border */}
        <rect x="12" y="22" width="286" height="156" rx="4" fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />

        {/* USB-B Metallic Port */}
        <rect x="-2" y="26" width="44" height="36" rx="2" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
        <rect x="4" y="32" width="32" height="24" rx="1" fill="#94A3B8" />

        {/* DC Barrel Jack */}
        <rect x="-2" y="140" width="46" height="32" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />

        {/* Reset Button */}
        <rect x="24" y="8" width="16" height="14" rx="2" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
        <circle cx="32" cy="15" r="4" fill="#EF4444" />

        {/* Arduino Logo & Text */}
        <text x="115" y="72" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="sans-serif" letterSpacing="1">
          ARDUINO
        </text>
        <text x="206" y="72" fill="#E0F2FE" fontSize="12" fontWeight="700" fontFamily="sans-serif">
          UNO
        </text>
        <text x="115" y="85" fill="rgba(255,255,255,0.75)" fontSize="8" fontFamily="monospace">
          robotikkodla.com R3
        </text>

        {/* ATmega328P DIP Chip */}
        <rect x="135" y="116" width="128" height="30" rx="2" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="143" cy="131" r="3" fill="#475569" />
        <text x="155" y="134" fill="#94A3B8" fontSize="8" fontFamily="monospace">
          ATMEGA328P-PU
        </text>

        {/* Status LEDs: ON & L (Pin 13) */}
        <text x="242" y="54" fill="#FFFFFF" fontSize="7" fontWeight="700">ON</text>
        <circle
          cx="260"
          cy="51"
          r="3.5"
          fill={isSimulating ? "#22C55E" : "#14532D"}
          className={isSimulating ? "drop-shadow-[0_0_6px_#22C55E]" : ""}
        />

        <text x="98" y="42" fill="#FFFFFF" fontSize="7" fontWeight="700">L</text>
        <circle
          cx="110"
          cy="39"
          r="3.8"
          fill={isSimulating && builtinLedOn ? "#FACC15" : "#422006"}
          className={isSimulating && builtinLedOn ? "drop-shadow-[0_0_8px_#FACC15]" : ""}
        />

        {/* Top & Bottom Black Header Strips */}
        <rect x="108" y="4" width="188" height="16" rx="2" fill="#0F172A" />
        <rect x="138" y="180" width="124" height="16" rx="2" fill="#0F172A" />
      </svg>

      {/* Interactive Pin Buttons */}
      {ARDUINO_PINS.map((p) => {
        const isPending = pendingPin?.compId === "arduino" && pendingPin?.pinId === p.id;
        return (
          <button
            key={p.id}
            onClick={(e) => {
              e.stopPropagation();
              onPinClick("arduino", p.id);
            }}
            style={{ left: p.x - 7, top: p.y - 7 }}
            title={`Arduino Pin ${p.id}`}
            className={`absolute h-[14px] w-[14px] rounded-[2px] border text-[7px] font-bold flex items-center justify-center transition hover:scale-125 ${
              isPending
                ? "bg-amber-400 border-white text-slate-950 ring-2 ring-amber-300 scale-125"
                : "bg-slate-800 border-amber-400/70 text-white hover:bg-indigo-600"
            }`}
          >
            {p.label.length <= 2 ? p.label : ""}
          </button>
        );
      })}
    </div>
  );
}

interface CompRenderProps {
  comp: CanvasComponent;
  isSelected: boolean;
  isPowered: boolean;
  overcurrent?: boolean;
  isSimulating: boolean;
  servoAngle: number;
  buzzerOn: boolean;
  rgbColor?: string;
  pendingPin: { compId: string; pinId: string } | null;
  onMouseDown: (e: React.MouseEvent) => void;
  onPinClick: (compId: string, pinId: string) => void;
}

export function ElectronicComponent({
  comp,
  isSelected,
  isPowered,
  overcurrent,
  isSimulating,
  servoAngle,
  buzzerOn,
  rgbColor,
  pendingPin,
  onMouseDown,
  onPinClick,
}: CompRenderProps) {
  const pins = COMP_PINS[comp.type];
  const ledColor = comp.color || "#EF4444";

  return (
    <div
      style={{
        left: comp.x,
        top: comp.y,
        transform: `rotate(${comp.rotation}deg)`,
      }}
      onMouseDown={onMouseDown}
      className={`absolute cursor-grab active:cursor-grabbing rounded-lg transition-shadow ${
        isSelected ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-100" : ""
      }`}
    >
      {comp.type === "led" && (
        <svg width="60" height="76" viewBox="0 0 60 76">
          {/* Glow */}
          {isPowered && !overcurrent && (
            <circle cx="30" cy="24" r="24" fill={ledColor} opacity="0.38" />
          )}
          {/* Metal Legs */}
          <line x1="20" y1="42" x2="20" y2="68" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <path d="M 40 42 L 40 50 L 44 54 L 40 58 L 40 68" fill="none" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          {/* LED Dome */}
          <path
            d="M 16 40 L 16 22 A 14 14 0 0 1 44 22 L 44 40 Z"
            fill={overcurrent ? "#334155" : ledColor}
            opacity={overcurrent ? 0.95 : isPowered ? 1 : 0.6}
            stroke={overcurrent ? "#F59E0B" : "#7F1D1D"}
            strokeWidth={overcurrent ? "2" : "1.5"}
          />
          <rect x="13" y="38" width="34" height="5" rx="2" fill={overcurrent ? "#1E293B" : ledColor} stroke="#7F1D1D" strokeWidth="1" />
          {/* Specular highlight */}
          {!overcurrent && <ellipse cx="24" cy="20" rx="3" ry="6" fill="white" opacity="0.45" />}
          {overcurrent && (
            <g>
              <circle cx="30" cy="22" r="10" fill="#F59E0B" />
              <text x="30" y="26" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">!</text>
            </g>
          )}
        </svg>
      )}

      {comp.type === "resistor" && (
        <svg width="80" height="48" viewBox="0 0 80 48">
          <line x1="8" y1="24" x2="72" y2="24" stroke="#94A3B8" strokeWidth="3" />
          <rect x="20" y="14" width="40" height="20" rx="6" fill="#E7D3B0" stroke="#A68A64" strokeWidth="1.5" />
          <rect x="27" y="14" width="4" height="20" fill="#DC2626" />
          <rect x="35" y="14" width="4" height="20" fill="#DC2626" />
          <rect x="43" y="14" width="4" height="20" fill="#78350F" />
          <rect x="51" y="14" width="3" height="20" fill="#D97706" />
          <text x="40" y="44" textAnchor="middle" fill="#334155" fontSize="9" fontWeight="bold" fontFamily="monospace">
            {comp.resistance && comp.resistance >= 1000
              ? `${(comp.resistance / 1000).toFixed(comp.resistance % 1000 === 0 ? 0 : 1)}kΩ`
              : `${comp.resistance ?? 220}Ω`}
          </text>
        </svg>
      )}

      {comp.type === "button" && (
        <svg width="64" height="62" viewBox="0 0 64 62">
          <line x1="16" y1="42" x2="16" y2="54" stroke="#94A3B8" strokeWidth="3" />
          <line x1="48" y1="42" x2="48" y2="54" stroke="#94A3B8" strokeWidth="3" />
          <rect x="10" y="8" width="44" height="36" rx="5" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="32" cy="26" r="12" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
        </svg>
      )}

      {comp.type === "buzzer" && (
        <svg width="68" height="74" viewBox="0 0 68 74">
          <line x1="20" y1="54" x2="20" y2="66" stroke="#94A3B8" strokeWidth="3" />
          <line x1="48" y1="54" x2="48" y2="66" stroke="#94A3B8" strokeWidth="3" />
          <circle cx="34" cy="32" r="24" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="34" cy="32" r="7" fill="#475569" />
          <text x="44" y="24" fill="#E2E8F0" fontSize="10" fontWeight="bold">+</text>
          {isSimulating && buzzerOn && (
            <circle cx="34" cy="32" r="28" fill="none" stroke="#F43F5E" strokeWidth="2" strokeDasharray="4 4" className="animate-spin" />
          )}
        </svg>
      )}

      {comp.type === "servo" && (
        <svg width="72" height="84" viewBox="0 0 72 84">
          <line x1="16" y1="62" x2="16" y2="76" stroke="#78350F" strokeWidth="3" />
          <line x1="36" y1="62" x2="36" y2="76" stroke="#EF4444" strokeWidth="3" />
          <line x1="56" y1="62" x2="56" y2="76" stroke="#F59E0B" strokeWidth="3" />
          <rect x="12" y="18" width="48" height="46" rx="4" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2" />
          <g transform={`translate(36, 30) rotate(${servoAngle - 90})`}>
            <rect x="-5" y="-22" width="10" height="28" rx="5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
            <circle cx="0" cy="0" r="4" fill="#CBD5E1" />
          </g>
        </svg>
      )}

      {comp.type === "ultrasonic" && (
        <svg width="92" height="66" viewBox="0 0 92 66">
          <rect x="4" y="6" width="84" height="42" rx="4" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
          <circle cx="24" cy="27" r="13" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="68" cy="27" r="13" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <line x1="16" y1="48" x2="16" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="36" y1="48" x2="36" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="56" y1="48" x2="56" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="76" y1="48" x2="76" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      )}

      {comp.type === "rgb_led" && (
        <svg width="70" height="76" viewBox="0 0 70 76">
          {isSimulating && rgbColor && (
            <circle cx="35" cy="24" r="24" fill={rgbColor} opacity="0.4" />
          )}
          <line x1="14" y1="42" x2="14" y2="68" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="28" y1="42" x2="28" y2="68" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="42" y1="42" x2="42" y2="68" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="56" y1="42" x2="56" y2="68" stroke="#94A3B8" strokeWidth="2.5" />
          <path
            d="M 20 40 L 20 22 A 15 15 0 0 1 50 22 L 50 40 Z"
            fill={isSimulating && rgbColor ? rgbColor : isPowered ? "#A855F7" : "#E2E8F0"}
            stroke="#475569"
            strokeWidth="1.5"
          />
        </svg>
      )}

      {comp.type === "potentiometer" && (
        <svg width="68" height="66" viewBox="0 0 68 66">
          <line x1="16" y1="46" x2="16" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="34" y1="46" x2="34" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="52" y1="46" x2="52" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="34" cy="26" r="20" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <circle cx="34" cy="26" r="12" fill="#3B82F6" />
          <line x1="34" y1="26" x2="34" y2="15" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )}

      {comp.type === "temp_sensor" && (
        <svg width="68" height="66" viewBox="0 0 68 66">
          <line x1="16" y1="42" x2="16" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="34" y1="42" x2="34" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="52" y1="42" x2="52" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <rect x="16" y="14" width="36" height="28" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="1.5" />
          <text x="21" y="31" fill="#94A3B8" fontSize="8" fontFamily="monospace">TMP36</text>
        </svg>
      )}

      {comp.type === "ldr" && (
        <svg width="64" height="62" viewBox="0 0 64 62">
          <line x1="16" y1="40" x2="16" y2="54" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="48" y1="40" x2="48" y2="54" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="32" cy="24" r="16" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <path d="M 22 24 Q 27 18 32 24 T 42 24" fill="none" stroke="#B45309" strokeWidth="2" />
        </svg>
      )}

      {comp.type === "breadboard" && (
        <svg width="180" height="86" viewBox="0 0 180 86">
          <rect x="2" y="2" width="176" height="82" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <line x1="10" y1="12" x2="170" y2="12" stroke="#EF4444" strokeWidth="2" />
          <line x1="10" y1="24" x2="170" y2="24" stroke="#3B82F6" strokeWidth="2" />
          <rect x="10" y="34" width="160" height="38" rx="2" fill="#E2E8F0" />
          <text x="58" y="56" fill="#475569" fontSize="10" fontWeight="bold">BREADBOARD</text>
        </svg>
      )}

      {comp.type === "lcd16x2" && (
        <svg width="130" height="72" viewBox="0 0 130 72">
          <rect x="2" y="4" width="126" height="54" rx="4" fill="#15803D" stroke="#14532D" strokeWidth="2" />
          <rect x="12" y="12" width="106" height="34" rx="2" fill={isSimulating ? "#84CC16" : "#365314"} />
          <text x="18" y="28" fill="#0F172A" fontSize="9" fontFamily="monospace" fontWeight="bold">
            {isSimulating ? "robotikkodla.com" : "16x2 LCD I2C"}
          </text>
          <line x1="16" y1="58" x2="16" y2="66" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="34" y1="58" x2="34" y2="66" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="52" y1="58" x2="52" y2="66" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="70" y1="58" x2="70" y2="66" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      )}

      {comp.type === "dc_motor" && (
        <svg width="68" height="68" viewBox="0 0 68 68">
          <line x1="16" y1="46" x2="16" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <line x1="52" y1="46" x2="52" y2="58" stroke="#94A3B8" strokeWidth="2.5" />
          <circle cx="34" cy="28" r="20" fill="#CBD5E1" stroke="#475569" strokeWidth="2" />
          <circle cx="34" cy="28" r="6" fill="#334155" />
          {isSimulating && isPowered && (
            <circle cx="34" cy="28" r="14" fill="none" stroke="#22C55E" strokeWidth="2" strokeDasharray="4 4" className="animate-spin" />
          )}
        </svg>
      )}

      {comp.type === "battery_9v" && (
        <svg width="60" height="76" viewBox="0 0 60 76">
          <rect x="10" y="14" width="40" height="58" rx="4" fill="#1E293B" stroke="#0F172A" strokeWidth="2" />
          <rect x="10" y="14" width="40" height="16" rx="2" fill="#D97706" />
          <text x="20" y="52" fill="#F8FAFC" fontSize="12" fontWeight="bold">9V</text>
        </svg>
      )}

      {/* Clickable Pins */}
      {pins.map((p) => {
        const isPending = pendingPin?.compId === comp.id && pendingPin?.pinId === p.id;
        return (
          <button
            key={p.id}
            onClick={(e) => {
              e.stopPropagation();
              onPinClick(comp.id, p.id);
            }}
            style={{ left: p.x - 6, top: p.y - 6 }}
            title={`${comp.name} — ${p.label}`}
            className={`absolute h-3 w-3 rounded-full border transition hover:scale-150 ${
              isPending
                ? "bg-amber-400 border-slate-900 scale-150"
                : "bg-white/90 border-slate-700 hover:bg-blue-500"
            }`}
          />
        );
      })}
    </div>
  );
}
