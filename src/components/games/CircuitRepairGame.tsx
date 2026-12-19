"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Wrench } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

type FaultPart = "led" | "resistor" | "gnd" | "pin";

interface CircuitMission {
  id: number;
  title: string;
  symptom: string;
  codeSnippet: string;
  faultParts: FaultPart[];
  targetPin: number;
  wrongPin: number;
  resistorLabel: string;
  hint: string;
  fixLabel: string;
}

const ALL_MISSIONS: CircuitMission[] = [
  { id: 1, title: "1. Ters LED", symptom: "Arduino'ya güç verildi ve kod çalışıyor, ancak LED hiç yanmıyor. Kutupları incele!", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["led"], targetPin: 9, wrongPin: 5, resistorLabel: "R1 (220Ω)", hint: "5V akım LED'in + (Anot) bacağından girmeli.", fixLabel: "Ters bağlı LED düzeltildi" },
  { id: 2, title: "2. Eksik Direnç", symptom: "Devreye 5V veriliyor ama LED'e akım ulaşmıyor. Üst sinyal hattındaki bileşene bak!", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["resistor"], targetPin: 9, wrongPin: 5, resistorLabel: "R1 (220Ω)", hint: "Pin 9 ile LED arasındaki koruma direnci eksik.", fixLabel: "220Ω koruma direnci takıldı" },
  { id: 3, title: "3. Kopuk GND", symptom: "Pin 9'da 5V var, direnç ve LED sağlam ama devre çalışmıyor! Alt dönüş hattına bak.", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["gnd"], targetPin: 9, wrongPin: 5, resistorLabel: "R1 (220Ω)", hint: "Devrenin tamamlanması için GND hattı kapalı olmalı.", fixLabel: "Kopuk GND hattı bağlandı" },
  { id: 4, title: "4. Yanlış Pin", symptom: "Donanım sağlam görünüyor ama LED yanmıyor! Koddaki pin numarası ile kabloyu karşılaştır.", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["pin"], targetPin: 9, wrongPin: 5, resistorLabel: "R1 (220Ω)", hint: "Kod Pin 9'u açıyor; kablo Pin 5'e takılı!", fixLabel: "Sinyal kablosu Pin 9'a taşındı" },
  { id: 5, title: "5. Pin 11 Kontrolü", symptom: "Yeni projede Pin 11 tanımlandı ancak LED sönük. Kablo bağlantısını kontrol et!", codeSnippet: "pinMode(11, OUTPUT); digitalWrite(11, HIGH);", faultParts: ["pin"], targetPin: 11, wrongPin: 4, resistorLabel: "R1 (330Ω)", hint: "Kod Pin 11'i sürüyor; kablo Pin 4'te kalmış.", fixLabel: "Kablo Pin 4'ten Pin 11'e alındı" },
  { id: 6, title: "6. 330Ω Koruma", symptom: "Breadboard üzerinde sinyal hattı kesik görünüyor. Direnç yuvasını incele!", codeSnippet: "pinMode(10, OUTPUT); digitalWrite(10, HIGH);", faultParts: ["resistor"], targetPin: 10, wrongPin: 3, resistorLabel: "R1 (330Ω)", hint: "330Ω akım sınırlayıcı direnç yuvası boş.", fixLabel: "330Ω direnç yerleştirildi" },
  { id: 7, title: "7. Diyot Yönü", symptom: "LED değiştirildikten sonra devre çalışmadı. Diyot ok yönünü kontrol et!", codeSnippet: "pinMode(6, OUTPUT); digitalWrite(6, HIGH);", faultParts: ["led"], targetPin: 6, wrongPin: 2, resistorLabel: "R1 (220Ω)", hint: "Diyot oku akım yönüne (+ → −) bakmalı.", fixLabel: "LED kutup yönü düzeltildi" },
  { id: 8, title: "8. Topraklama Kopuk", symptom: "Devre masada hareket edince ışık söndü. Eksi dönüş hattını kontrol et!", codeSnippet: "pinMode(13, OUTPUT); digitalWrite(13, HIGH);", faultParts: ["gnd"], targetPin: 13, wrongPin: 7, resistorLabel: "R1 (220Ω)", hint: "GND kablosu Arduino'dan çıkmış.", fixLabel: "GND dönüş kablosu takıldı" },
  { id: 9, title: "9. Çift Arıza: Pin + LED", symptom: "Dikkat! Bu devrede 2 arıza birden var: Hem kablo pinini hem LED kutbunu kontrol et!", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["pin", "led"], targetPin: 9, wrongPin: 5, resistorLabel: "R1 (220Ω)", hint: "Önce kablo pinini, sonra LED yönünü düzelt.", fixLabel: "Pin bağlantısı ve LED yönü onarıldı" },
  { id: 10, title: "10. Çift Arıza: Direnç + GND", symptom: "Devrede 2 kopukluk var! Hem üst koruma direncini hem alt dönüş hattını onar.", codeSnippet: "pinMode(11, OUTPUT); digitalWrite(11, HIGH);", faultParts: ["resistor", "gnd"], targetPin: 11, wrongPin: 4, resistorLabel: "R1 (330Ω)", hint: "Direnç boş ve GND hattı kopuk!", fixLabel: "Direnç ve GND hattı tamamlandı" },
  { id: 11, title: "11. Çift Arıza: LED + GND", symptom: "LED ters takılmış olabilir, üstelik dönüş hattı da şüpheli! İki arızayı da bul.", codeSnippet: "pinMode(6, OUTPUT); digitalWrite(6, HIGH);", faultParts: ["led", "gnd"], targetPin: 6, wrongPin: 2, resistorLabel: "R1 (220Ω)", hint: "LED kutupları ters ve GND bağlantısı açık.", fixLabel: "LED yönü ve GND onarıldı" },
  { id: 12, title: "12. Çift Arıza: Pin + Direnç", symptom: "Kod Pin 10'u açıyor ama 2 donanım hatası ışığı engelliyor!", codeSnippet: "pinMode(10, OUTPUT); digitalWrite(10, HIGH);", faultParts: ["pin", "resistor"], targetPin: 10, wrongPin: 3, resistorLabel: "R1 (470Ω)", hint: "Sinyal pini yanlış ve 470Ω direnç eksik.", fixLabel: "Pin 10 bağlantısı ve 470Ω direnç takıldı" },
  { id: 13, title: "13. PWM Pin 3 Devresi", symptom: "analogWrite(3, 255) devresinde 2 arıza tespit edildi! Şemayı incele.", codeSnippet: "pinMode(3, OUTPUT); analogWrite(3, 255);", faultParts: ["pin", "gnd"], targetPin: 3, wrongPin: 8, resistorLabel: "R1 (220Ω)", hint: "Sinyal kablosu Pin 8'de ve GND kopuk!", fixLabel: "Pin 3 ve GND hattı onarıldı" },
  { id: 14, title: "14. Üçlü Arıza Testi", symptom: "Zor görev: Devrede tam 3 arıza var! Tüm hatalı parçaları sırayla onar.", codeSnippet: "pinMode(11, OUTPUT); digitalWrite(11, HIGH);", faultParts: ["pin", "resistor", "led"], targetPin: 11, wrongPin: 5, resistorLabel: "R1 (330Ω)", hint: "Pin, direnç ve LED kutup yönünün üçü de arızalı!", fixLabel: "Tüm 3 arıza başarıyla giderildi" },
  { id: 15, title: "15. Final Laboratuvarı", symptom: "15. Temel Bölüm Finali! Devredeki 3 arızayı da tespit edip LED'i yak.", codeSnippet: "pinMode(9, OUTPUT); digitalWrite(9, HIGH);", faultParts: ["resistor", "led", "gnd"], targetPin: 9, wrongPin: 4, resistorLabel: "R1 (220Ω)", hint: "Direnç, LED yönü ve GND hattını tek tek onar.", fixLabel: "Tüm devre tamamen onarıldı" },
];

const PART_LABELS: Record<FaultPart, string> = {
  pin: "Sinyal pini",
  resistor: "Koruma direnci",
  led: "LED kutup yönü",
  gnd: "GND toprak hattı",
};

function generateArenaCircuit(tier: ArenaTier, seed: number): CircuitMission {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const pinPairs: [number, number][] = [
    [9, 5], [11, 4], [10, 3], [6, 2], [13, 7], [3, 8],
  ];
  const [targetPin, wrongPin] = pinPairs[rnd() % pinPairs.length];
  const resistors = ["R1 (220Ω)", "R1 (330Ω)", "R1 (470Ω)"];
  const resistorLabel = resistors[rnd() % resistors.length];
  const allParts: FaultPart[] = ["pin", "resistor", "led", "gnd"];
  for (let i = allParts.length - 1; i > 0; i--) {
    const j = rnd() % (i + 1);
    [allParts[i], allParts[j]] = [allParts[j], allParts[i]];
  }
  const faultCount = tier === "kolay" ? 1 : tier === "orta" ? 1 : tier === "zor" ? 2 : 3;
  const faultParts = allParts.slice(0, faultCount);
  const usePwm = tier !== "kolay" && rnd() % 2 === 0;
  const codeSnippet = usePwm
    ? `pinMode(${targetPin}, OUTPUT); analogWrite(${targetPin}, 255);`
    : `pinMode(${targetPin}, OUTPUT); digitalWrite(${targetPin}, HIGH);`;
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  return {
    id: 10000 + seed,
    title: `${tName} • ${faultCount} Arızalı Devre #${seed}`,
    symptom:
      faultCount === 1
        ? `Arduino Pin ${targetPin} aktif ama LED yanmıyor! Şemadaki 1 arızalı parçayı bulup tıkla.`
        : `Dikkat! Pin ${targetPin} devresinde aynı anda ${faultCount} arıza var. Tüm arızalı parçaları bul ve tıkla!`,
    codeSnippet,
    faultParts,
    targetPin,
    wrongPin,
    resistorLabel,
    hint: `Kontrol et: ${faultParts.map((p) => PART_LABELS[p]).join(" + ")}.`,
    fixLabel: `${faultParts.map((p) => PART_LABELS[p]).join(", ")} onarıldı`,
  };
}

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
    generateArenaItem: (tier, seed) => generateArenaCircuit(tier, seed),
  });
  const [repairedParts, setRepairedParts] = useState<FaultPart[]>([]);
  const [wrongCount, setWrongCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wrongMsg, setWrongMsg] = useState("");
  const mission = arena.currentItem;

  const isPartBroken = (part: FaultPart) =>
    mission.faultParts.includes(part) && !repairedParts.includes(part);
  const fixed = mission.faultParts.every((p) => repairedParts.includes(p));

  useEffect(() => {
    setRepairedParts([]);
    setWrongCount(0);
    setShowHint(false);
    setWrongMsg("");
  }, [mission.id, arena.mode, arena.tier, arena.infSeed]);

  const load = (nextIdx: number) => {
    if (arena.selectBasicIdx(nextIdx)) {
      setRepairedParts([]);
      setWrongCount(0);
      setShowHint(false);
      setWrongMsg("");
    }
  };

  const inspectPart = (part: FaultPart) => {
    if (fixed) return;
    if (isPartBroken(part)) {
      const next = [...repairedParts, part];
      setRepairedParts(next);
      setWrongMsg("");
      if (mission.faultParts.every((p) => next.includes(p))) {
        arena.handleWin();
      }
    } else if (repairedParts.includes(part)) {
      setWrongMsg("Bu parçayı zaten onardın! Kalan arızalı parçayı bul.");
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
          Onarılan: {repairedParts.length} / {mission.faultParts.length} Arıza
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
          <text x="150" y="72" fontSize="10" fontWeight="bold" fill="#fef08a" fontFamily="monospace">
            PIN {mission.targetPin}
          </text>
          <text x="150" y="96" fontSize="10" fontWeight="bold" fill="#cbd5e1" fontFamily="monospace">
            PIN {mission.wrongPin}
          </text>
          <text x="152" y="176" fontSize="10" fontWeight="bold" fill="#94a3b8" fontFamily="monospace">
            GND
          </text>

          {/* Clickable Pin Wire */}
          <g onClick={() => inspectPart("pin")} className="cursor-pointer hover:opacity-90">
            <path
              d={
                isPartBroken("pin")
                  ? "M 188 92 L 255 92 L 255 68 L 300 68"
                  : "M 188 68 L 300 68"
              }
              fill="none"
              stroke={fixed ? "#22c55e" : "#ef4444"}
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="192" cy={isPartBroken("pin") ? 92 : 68} r="7" fill="#ef4444" stroke="#fff" strokeWidth="2" />
          </g>

          {/* Clickable Resistor */}
          <g onClick={() => inspectPart("resistor")} className="cursor-pointer hover:opacity-90">
            {isPartBroken("resistor") ? (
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
              {mission.resistorLabel}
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
            {isPartBroken("led") ? (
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
            <circle
              cx="452"
              cy="86"
              r="11"
              fill={isPartBroken("led") ? "#475569" : "#ef4444"}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text x="452" y="90" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ffffff">
              {isPartBroken("led") ? "−" : "+"}
            </text>
            <circle
              cx="452"
              cy="148"
              r="11"
              fill={isPartBroken("led") ? "#ef4444" : "#475569"}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            <text x="452" y="152" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#ffffff">
              {isPartBroken("led") ? "+" : "−"}
            </text>
            <text x="514" y="120" fontSize="11" fontWeight="bold" fill={fixed ? "#4ade80" : "#e2e8f0"}>
              {fixed ? "LED YANDI ✓" : "LED SÖNÜK"}
            </text>
          </g>

          {/* Clickable GND Wire */}
          <g onClick={() => inspectPart("gnd")} className="cursor-pointer hover:opacity-90">
            <path
              d={
                isPartBroken("gnd")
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
              setRepairedParts([]);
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
