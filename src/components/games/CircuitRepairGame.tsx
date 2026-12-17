"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Wrench } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";

interface CircuitMission {
  id: number;
  title: string;
  symptom: string;
  codeSnippet: string;
  faultPart: "led" | "resistor" | "gnd" | "pin";
  hint: string;
  fixLabel: string;
}

const MISSIONS: CircuitMission[] = [
  {
    id: 1,
    title: "Görev 1",
    symptom: "Arduino'ya güç verildi ve kod çalışıyor, ancak LED hiç yanmıyor. Şemayı incele ve hatalı parçaya tıkla!",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "led",
    hint: "LED'in kutuplarına (+/-) dikkatlice bak: 5V akım + (Anot) bacağından girmeli.",
    fixLabel: "Ters bağlı LED düzeltildi (+ Anot 5V hattına bağlandı)",
  },
  {
    id: 2,
    title: "Görev 2",
    symptom: "Devreye 5V veriliyor ama LED'e akım ulaşmıyor. Üst sinyal hattındaki bileşenleri kontrol et!",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "resistor",
    hint: "Pin 9 ile LED arasındaki koruma bileşeni eksik kalmış olabilir.",
    fixLabel: "Eksik 220Ω koruma direnci takıldı, akım güvenle aktı",
  },
  {
    id: 3,
    title: "Görev 3",
    symptom: "Pin 9'da 5V var, direnç ve LED sağlam ama devre yine de çalışmıyor! Dönüş hattını kontrol et.",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "gnd",
    hint: "Elektriğin devreyi tamamlaması için alt toprak (GND) hattı kapalı olmalı.",
    fixLabel: "Kopuk GND (toprak) hattı Arduino'ya bağlandı",
  },
  {
    id: 4,
    title: "Görev 4",
    symptom: "Donanımda kopukluk yok ama LED yanmıyor. Aşağıdaki Arduino kodu ile kablo bağlantısını karşılaştır!",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "pin",
    hint: "Kod Pin 9'u açıyor; kırmızı kablonun hangi pine takılı olduğuna bak!",
    fixLabel: "Sinyal kablosu Pin 5'ten Pin 9'a taşındı",
  },
  {
    id: 5,
    title: "Görev 5",
    symptom: "Yeni LED takıldıktan sonra devre tekrar sustu! Bacak yönlerini ve diyot okunu kontrol et.",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "led",
    hint: "Diyot oku akım yönüne (+'dan −'ye) bakmalı.",
    fixLabel: "Ters takılan yeni LED düzeltildi",
  },
  {
    id: 6,
    title: "Görev 6",
    symptom: "Devre masada taşınırken bir hat yerinden çıkmış. Alt dönüş hattını kontrol et!",
    codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);",
    faultPart: "gnd",
    hint: "Topraklama (GND) kablosu Arduino'ya bağlı değil.",
    fixLabel: "GND dönüş kablosu tekrar takıldı",
  },
];

const ALL_MISSIONS: CircuitMission[] = [
  ...MISSIONS,
  ...Array.from({ length: 19 }, (_, i) => {
    const base = MISSIONS[i % MISSIONS.length];
    return {
      ...base,
      id: 7 + i,
      title: `Görev ${7 + i}`,
    };
  }),
];

interface CircuitRepairGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function CircuitRepairGame({ solvedIds = [], onSolve }: CircuitRepairGameProps = {}) {
  const arena = useGameArena({
    gameKey: "middle_circuit",
    returnPath: "/ortaokul?game=circuit&arena=1",
    allItems: ALL_MISSIONS,
    solvedIds,
    onSolve,
  });
  const [fixed, setFixed] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wrongMsg, setWrongMsg] = useState("");
  const mission = arena.currentItem;

  useEffect(() => {
    setFixed(false);
    setWrongCount(0);
    setShowHint(false);
    setWrongMsg("");
  }, [mission.id, arena.mode, arena.tier, arena.infSeed]);

  const load = (nextIdx: number) => {
    if (arena.selectBasicIdx(nextIdx)) {
      setFixed(false);
      setWrongCount(0);
      setShowHint(false);
      setWrongMsg("");
    }
  };

  const inspectPart = (part: CircuitMission["faultPart"]) => {
    if (fixed) return;
    if (part === mission.faultPart) {
      setFixed(true);
      setWrongMsg("");
      arena.handleWin();
    } else {
      setWrongCount((c) => c + 1);
      setWrongMsg("Bu parça sağlam görünüyor! Devreyi ve kodu tekrar incele.");
    }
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
            onSelect={load}
            getLabel={(m) => m.title}
            accent="emerald"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {mission.title}</span>
        )}
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
          <Wrench className="h-3.5 w-3.5 text-emerald-600" />
          Arızalı Parçayı Bul &amp; Tıkla
        </span>
      </div>

      {/* Symptom-only report + Arduino code */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs sm:text-sm font-bold text-amber-950">
          Belirti: {mission.symptom}
        </div>
        <div className="md:col-span-5 rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 font-mono text-xs text-cyan-300 flex items-center">
          <code>{mission.codeSnippet}</code>
        </div>
      </div>

      {/* Interactive SVG Arduino Breadboard (No Spoiler Labels!) */}
      <div className="overflow-hidden rounded-3xl border-2 border-slate-800 bg-slate-950 p-4">
        <svg viewBox="0 0 640 240" className="w-full h-auto">
          {/* Arduino UNO */}
          <rect x="24" y="42" width="168" height="156" rx="12" fill="#0369a1" stroke="#38bdf8" strokeWidth="2.5" />
          <rect x="42" y="96" width="84" height="28" rx="4" fill="#0f172a" />
          <text x="84" y="114" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7dd3fc" fontFamily="monospace">
            ARDUINO UNO
          </text>
          <text x="152" y="72" fontSize="10" fontWeight="bold" fill="#fef08a" fontFamily="monospace">
            PIN 9
          </text>
          <text x="152" y="96" fontSize="10" fontWeight="bold" fill="#cbd5e1" fontFamily="monospace">
            PIN 5
          </text>
          <text x="152" y="176" fontSize="10" fontWeight="bold" fill="#94a3b8" fontFamily="monospace">
            GND
          </text>

          {/* Clickable Pin Wire */}
          <g onClick={() => inspectPart("pin")} className="cursor-pointer hover:opacity-90">
            <path
              d={
                mission.faultPart === "pin" && !fixed
                  ? "M 188 92 L 255 92 L 255 68 L 300 68"
                  : "M 188 68 L 300 68"
              }
              fill="none"
              stroke={fixed ? "#22c55e" : "#ef4444"}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="192" cy={mission.faultPart === "pin" && !fixed ? 92 : 68} r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          </g>

          {/* Clickable 220 Ohm Resistor */}
          <g onClick={() => inspectPart("resistor")} className="cursor-pointer hover:opacity-90">
            {mission.faultPart === "resistor" && !fixed ? (
              <rect
                x="300"
                y="56"
                width="92"
                height="24"
                rx="6"
                fill="#0f172a"
                stroke="#64748b"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
            ) : (
              <>
                <line x1="300" y1="68" x2="318" y2="68" stroke="#cbd5e1" strokeWidth="4" />
                <rect x="318" y="56" width="54" height="24" rx="6" fill="#fde68a" stroke="#b45309" strokeWidth="2" />
                <rect x="328" y="56" width="5" height="24" fill="#dc2626" />
                <rect x="340" y="56" width="5" height="24" fill="#dc2626" />
                <rect x="352" y="56" width="5" height="24" fill="#78350f" />
                <line x1="372" y1="68" x2="395" y2="68" stroke="#cbd5e1" strokeWidth="4" />
              </>
            )}
            <text x="345" y="100" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#94a3b8">
              R1 (220Ω)
            </text>
          </g>

          {/* Wire to LED */}
          <path d="M 395 68 L 480 68 L 480 96" fill="none" stroke={fixed ? "#22c55e" : "#ef4444"} strokeWidth="4" />

          {/* Clickable LED with Clear Polarity Badges (+/-) and Diode Symbol */}
          <g onClick={() => inspectPart("led")} className="cursor-pointer hover:opacity-90">
            {fixed && <circle cx="480" cy="116" r="34" fill="#22c55e" opacity="0.28" />}
            <circle
              cx="480"
              cy="116"
              r="21"
              fill={fixed ? "#22c55e" : "#334155"}
              stroke={fixed ? "#86efac" : "#94a3b8"}
              strokeWidth="3"
            />
            {/* LED Diode Arrow inside circle (points down when normal, up when reversed) */}
            {mission.faultPart === "led" && !fixed ? (
              <g fill="#f8fafc" stroke="#f8fafc" strokeWidth="2">
                <line x1="471" y1="106" x2="489" y2="106" />
                <polygon points="480,108 472,124 488,124" />
              </g>
            ) : (
              <g fill="#f8fafc" stroke="#f8fafc" strokeWidth="2">
                <polygon points="480,124 472,108 488,108" />
                <line x1="471" y1="126" x2="489" y2="126" />
              </g>
            )}
            {/* Top leg polarity badge (clearly offset left of the wire) */}
            <circle
              cx="452"
              cy="86"
              r="11"
              fill={mission.faultPart === "led" && !fixed ? "#475569" : "#ef4444"}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text x="452" y="90" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ffffff">
              {mission.faultPart === "led" && !fixed ? "−" : "+"}
            </text>
            {/* Bottom leg polarity badge */}
            <circle
              cx="452"
              cy="148"
              r="11"
              fill={mission.faultPart === "led" && !fixed ? "#ef4444" : "#475569"}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text x="452" y="152" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ffffff">
              {mission.faultPart === "led" && !fixed ? "+" : "−"}
            </text>
            <text x="514" y="120" fontSize="11" fontWeight="bold" fill={fixed ? "#4ade80" : "#e2e8f0"}>
              {fixed ? "LED YANDI ✓" : "LED SÖNÜK"}
            </text>
          </g>

          {/* Clickable GND Wire */}
          <g onClick={() => inspectPart("gnd")} className="cursor-pointer hover:opacity-90">
            <path
              d={
                mission.faultPart === "gnd" && !fixed
                  ? "M 480 136 L 480 172 L 245 172 L 232 198"
                  : "M 480 136 L 480 172 L 188 172"
              }
              fill="none"
              stroke={fixed ? "#38bdf8" : "#64748b"}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <text x="330" y="196" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#94a3b8">
              GND Hattı
            </text>
          </g>
        </svg>
      </div>

      {/* Optional Multimeter Hint after wrong attempt */}
      {!fixed && wrongCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setShowHint(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-sky-800 hover:bg-sky-100"
          >
            <Lightbulb className="h-4 w-4 text-amber-500" />
            Multimetre İpucu Al
          </button>
          {showHint && (
            <span className="text-xs font-bold text-sky-900 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2">
              İpucu: {mission.hint}
            </span>
          )}
        </div>
      )}

      {fixed && (
        <FeedbackBanner
          status="right"
          message={`Arıza giderildi! ${mission.fixLabel}.`}
          onNext={() =>
            arena.handleNext(() => {
              setFixed(false);
              setWrongCount(0);
              setShowHint(false);
              setWrongMsg("");
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {wrongMsg && <FeedbackBanner status="wrong" message={wrongMsg} />}
      </>
      )}
    </div>
  );
}
