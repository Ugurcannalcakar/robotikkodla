"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  CalendarDays,
  CheckCircle2,
  Code2,
  Cpu,
  Gauge,
  Lock,
  Sparkles,
  Sun,
  Thermometer,
  Zap,
} from "lucide-react";
import {
  GateType,
  ORTAOKUL_TOTAL_WEEKS,
  generateOrtaokulWeek,
  getOrtaokulTier,
} from "@/lib/ortaokulEngine";

type LabModule = "sensor" | "logic" | "debug";

function evalGate(gate: GateType, a: boolean, b: boolean): boolean {
  const x = a ? 1 : 0;
  const y = b ? 1 : 0;
  if (gate === "AND") return (x & y) === 1;
  if (gate === "OR") return (x | y) === 1;
  if (gate === "XOR") return (x ^ y) === 1;
  if (gate === "NAND") return (x & y) === 0;
  return (x | y) === 0;
}

function LogicGateSymbol({ gate }: { gate: GateType }) {
  return (
    <svg viewBox="0 0 110 70" className="h-16 w-24 sm:h-20 sm:w-28" aria-hidden="true">
      {(gate === "AND" || gate === "NAND") && (
        <path
          d="M16 12 H52 A23 23 0 0 1 52 58 H16 Z"
          fill="#1E1B4B"
          stroke="#818CF8"
          strokeWidth="3.5"
        />
      )}
      {(gate === "OR" || gate === "NOR") && (
        <path
          d="M14 12 Q30 35 14 58 H44 Q74 58 90 35 Q74 12 44 12 Z"
          fill="#1E1B4B"
          stroke="#818CF8"
          strokeWidth="3.5"
        />
      )}
      {gate === "XOR" && (
        <>
          <path
            d="M8 12 Q24 35 8 58"
            fill="none"
            stroke="#818CF8"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M18 12 Q34 35 18 58 H46 Q74 58 90 35 Q74 12 46 12 Z"
            fill="#1E1B4B"
            stroke="#818CF8"
            strokeWidth="3.5"
          />
        </>
      )}
      {(gate === "NAND" || gate === "NOR") && (
        <circle
          cx={gate === "NAND" ? 83 : 97}
          cy="35"
          r="6"
          fill="#0F172A"
          stroke="#38BDF8"
          strokeWidth="3"
        />
      )}
      <text
        x="48"
        y="40"
        textAnchor="middle"
        fill="#E0E7FF"
        fontSize="14"
        fontWeight="800"
        fontFamily="monospace"
      >
        {gate}
      </text>
    </svg>
  );
}

export function OrtaokulLabHub() {
  const [week, setWeek] = useState(1);
  const [mod, setMod] = useState<LabModule>("sensor");
  const [points, setPoints] = useState(0);
  const [doneIds, setDoneIds] = useState<string[]>([]);

  const weekData = useMemo(() => generateOrtaokulWeek(week), [week]);
  const tierMeta = getOrtaokulTier(week);

  // Sensor state
  const [sensorIdx, setSensorIdx] = useState(0);
  const [sensorVal, setSensorVal] = useState(50);
  const [showCodeLang, setShowCodeLang] = useState<"cpp" | "py">("cpp");
  const [sensorFeedback, setSensorFeedback] = useState<string | null>(null);

  // Logic state
  const [logicIdx, setLogicIdx] = useState(0);
  const [inA, setInA] = useState(false);
  const [inB, setInB] = useState(false);
  const [gate, setGate] = useState<GateType>("AND");
  const [logicFeedback, setLogicFeedback] = useState<string | null>(null);

  // Debug state
  const [debugIdx, setDebugIdx] = useState(0);
  const [pickedLine, setPickedLine] = useState<number | null>(null);

  const sMission = weekData.sensors[sensorIdx] || weekData.sensors[0];
  const sActive =
    sMission.compare === "lte"
      ? sensorVal <= sMission.threshold
      : sensorVal >= sMission.threshold;

  const lMission = weekData.logics[logicIdx] || weekData.logics[0];
  const logicOut = evalGate(gate, inA, inB);

  const dTask = weekData.debugs[debugIdx] || weekData.debugs[0];

  const selectWeek = (w: number) => {
    setWeek(w);
    const next = generateOrtaokulWeek(w);
    setSensorIdx(0);
    setSensorVal(next.sensors[0].initialVal);
    setSensorFeedback(null);
    setLogicIdx(0);
    setLogicFeedback(null);
    setDebugIdx(0);
    setPickedLine(null);
  };

  const completeMission = (key: string, reward = 100) => {
    if (doneIds.includes(key)) return;
    setDoneIds((d) => [...d, key]);
    setPoints((p) => p + reward);
  };

  const sensorUnit =
    sMission.sensor === "distance" ? "cm" : sMission.sensor === "light" ? "lux" : "°C";
  const sensorRange =
    sMission.sensor === "distance"
      ? { min: 5, max: 100 }
      : sMission.sensor === "light"
        ? { min: 0, max: 1000 }
        : { min: 10, max: 50 };

  const codePreview =
    showCodeLang === "cpp"
      ? `int olcum = ${sensorVal}; // ${sensorUnit}\nif (olcum ${sMission.compare === "lte" ? "<=" : ">="} ${sMission.threshold}) {\n  digitalWrite(CIKIS_PIN, HIGH);\n} else {\n  digitalWrite(CIKIS_PIN, LOW);\n}`
      : `olcum = ${sensorVal}  # ${sensorUnit}\nif olcum ${sMission.compare === "lte" ? "<=" : ">="} ${sMission.threshold}:\n    cikis.on()\nelse:\n    cikis.off()`;

  const weekDoneCount = doneIds.filter((id) => id.includes(`-${week}-`)).length;

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 space-y-5">
      {/* Zone 1: Top Header */}
      <div className="flex flex-col gap-4 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-5 sm:p-6 text-white sm:flex-row sm:items-center sm:justify-between shadow-lg">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              Özel Önizleme • Gizli Link
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${tierMeta.color}`}>
              {tierMeta.label}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ortaokul Dijital Laboratuvarı
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            MEB 37 haftalık planla uyumlu canlı sensör, mantık devresi ve hata avcısı simülasyonları.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">{week}. Hafta</p>
            <p className="text-lg font-extrabold text-emerald-400">{weekDoneCount} / 9</p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Lab Puanı</p>
            <p className="text-lg font-extrabold text-amber-400">{points}</p>
          </div>
        </div>
      </div>

      {/* 37-Week Selector */}
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="h-4 w-4 text-indigo-600" />
          <select
            value={week}
            onChange={(e) => selectWeek(Number(e.target.value))}
            className="flex-1 sm:max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-900"
          >
            {Array.from({ length: ORTAOKUL_TOTAL_WEEKS }, (_, i) => i + 1).map((w) => {
              const t = getOrtaokulTier(w);
              const done = doneIds.filter((id) => id.includes(`-${w}-`)).length;
              return (
                <option key={w} value={w}>
                  {done >= 9 ? "✓ " : ""}
                  {w}. Hafta — {t.label} ({done}/9 görev)
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: ORTAOKUL_TOTAL_WEEKS }, (_, i) => i + 1).map((w) => {
            const done = doneIds.filter((id) => id.includes(`-${w}-`)).length;
            const active = w === week;
            return (
              <button
                key={w}
                onClick={() => selectWeek(w)}
                className={`flex shrink-0 flex-col items-center rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : done >= 9
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{w}</span>
                <span className={`text-[9px] ${active ? "text-indigo-200" : "text-slate-400"}`}>
                  {done}/9
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5-Zone Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Module Rail */}
        <aside className="lg:col-span-3 space-y-2.5">
          {[
            { id: "sensor" as LabModule, title: "Sensör Akademisi", sub: "3 Canlı Deney", icon: Gauge, color: "from-cyan-500 to-sky-600" },
            { id: "logic" as LabModule, title: "Mantık Devreleri", sub: "3 Devre Görevi", icon: Zap, color: "from-indigo-500 to-violet-600" },
            { id: "debug" as LabModule, title: "Hata Avcısı", sub: "3 Kod/Devre Hatası", icon: Bug, color: "from-rose-500 to-orange-500" },
          ].map((item) => {
            const Icon = item.icon;
            const active = mod === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMod(item.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white shadow-md"
                    : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300"
                }`}
              >
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">{item.title}</p>
                  <p className={`text-[11px] ${active ? "text-slate-300" : "text-slate-500"}`}>{item.sub}</p>
                </div>
              </button>
            );
          })}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1.5">
            <p className="font-extrabold text-slate-900 flex items-center gap-1.5">
              <Cpu className="h-4 w-4 text-indigo-600" /> Haftalık Toplam
            </p>
            <p>37 hafta × 9 etkileşimli deney = <strong>333 Ortaokul görevi</strong></p>
          </div>
        </aside>

        {/* Center Visual Simulation Canvas */}
        <main className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-5">
          {mod === "sensor" && (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    {sMission.sensor === "distance" && <Gauge className="h-5 w-5 text-cyan-600" />}
                    {sMission.sensor === "light" && <Sun className="h-5 w-5 text-amber-500" />}
                    {sMission.sensor === "temp" && <Thermometer className="h-5 w-5 text-rose-500" />}
                    {sMission.title}
                  </h2>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${sActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {sActive ? "ÇIKIŞ: AKTİF (1)" : "ÇIKIŞ: KAPALI (0)"}
                  </span>
                </div>

                {/* Rich Visual SVG Scene per Sensor */}
                {sMission.sensor === "distance" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-36 sm:h-44">
                      {/* Road */}
                      <rect x="0" y="112" width="360" height="38" fill="#1E293B" />
                      <line x1="0" y1="130" x2="360" y2="130" stroke="#475569" strokeWidth="3" strokeDasharray="16 14" />
                      {/* Robot car */}
                      <g transform="translate(24, 58)">
                        <rect x="0" y="12" width="76" height="36" rx="10" fill="#0EA5E9" />
                        <rect x="14" y="0" width="42" height="18" rx="6" fill="#38BDF8" />
                        <circle cx="18" cy="52" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                        <circle cx="58" cy="52" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                        {/* Alarm beacon */}
                        <circle cx="35" cy="-4" r="6" fill={sActive ? "#EF4444" : "#334155"} />
                        {sActive && <circle cx="35" cy="-4" r="14" fill="#EF4444" opacity="0.35" />}
                      </g>
                      {/* Radar waves */}
                      {[1, 2, 3].map((r) => (
                        <path
                          key={r}
                          d={`M ${108 + r * 14} ${68 - r * 10} Q ${118 + r * 14} 88 ${108 + r * 14} ${108 + r * 10}`}
                          fill="none"
                          stroke={sActive ? "#F87171" : "#38BDF8"}
                          strokeWidth="3"
                          strokeLinecap="round"
                          opacity={0.9 - r * 0.2}
                        />
                      ))}
                      {/* Moving obstacle wall */}
                      <g transform={`translate(${125 + (sensorVal / 100) * 185}, 24)`}>
                        <rect x="0" y="0" width="26" height="88" rx="4" fill={sActive ? "#EF4444" : "#64748B"} />
                        <rect x="4" y="12" width="18" height="10" fill="#FEF08A" />
                        <rect x="4" y="38" width="18" height="10" fill="#FEF08A" />
                        <rect x="4" y="64" width="18" height="10" fill="#FEF08A" />
                      </g>
                      <text x="180" y="24" textAnchor="middle" fill={sActive ? "#FCA5A5" : "#7DD3FC"} fontSize="16" fontWeight="800" fontFamily="monospace">
                        {sensorVal} cm (Eşik: ≤ {sMission.threshold} cm)
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "light" && (
                  <div className="rounded-2xl border-2 border-slate-200 overflow-hidden">
                    <svg viewBox="0 0 360 150" className="w-full h-36 sm:h-44">
                      {/* Sky changing with lux */}
                      <rect
                        x="0"
                        y="0"
                        width="360"
                        height="150"
                        fill={sensorVal <= sMission.threshold ? "#0F172A" : sensorVal < 600 ? "#38BDF8" : "#0284C7"}
                      />
                      {/* Ground */}
                      <rect x="0" y="118" width="360" height="32" fill={sensorVal <= sMission.threshold ? "#1E293B" : "#15803D"} />
                      {/* Sun or Moon */}
                      <circle
                        cx="75"
                        cy="46"
                        r={sensorVal <= sMission.threshold ? 18 : 24}
                        fill={sensorVal <= sMission.threshold ? "#E2E8F0" : "#FACC15"}
                      />
                      {/* Street lamp */}
                      <rect x="260" y="42" width="8" height="78" fill="#475569" />
                      <rect x="232" y="38" width="36" height="8" rx="4" fill="#64748B" />
                      {sActive && (
                        <polygon points="246,48 186,120 306,120" fill="#FEF08A" opacity="0.28" />
                      )}
                      <circle cx="246" cy="48" r="10" fill={sActive ? "#FACC15" : "#334155"} />
                      <text x="160" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="monospace">
                        {sensorVal} lux (Eşik: ≤ {sMission.threshold} lux)
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "temp" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-36 sm:h-44">
                      {/* Thermometer */}
                      <rect x="74" y="22" width="22" height="86" rx="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
                      <rect
                        x="79"
                        y={28 + (1 - (sensorVal - 10) / 40) * 74}
                        width="12"
                        height={Math.max(8, ((sensorVal - 10) / 40) * 74)}
                        rx="6"
                        fill={sActive ? "#EF4444" : "#38BDF8"}
                      />
                      <circle cx="85" cy="112" r="16" fill={sActive ? "#EF4444" : "#38BDF8"} />
                      {/* Cooling fan */}
                      <g transform="translate(245, 76)">
                        <circle cx="0" cy="0" r="42" fill="#1E293B" stroke={sActive ? "#38BDF8" : "#475569"} strokeWidth="4" />
                        <g>
                          {sActive && (
                            <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="0.7s" repeatCount="indefinite" />
                          )}
                          <ellipse cx="0" cy="-18" rx="9" ry="18" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="0" cy="18" rx="9" ry="18" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="-18" cy="0" rx="18" ry="9" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="18" cy="0" rx="18" ry="9" fill={sActive ? "#38BDF8" : "#64748B"} />
                        </g>
                        <circle cx="0" cy="0" r="7" fill="#0F172A" />
                      </g>
                      <text x="165" y="34" textAnchor="middle" fill={sActive ? "#FCA5A5" : "#7DD3FC"} fontSize="16" fontWeight="800" fontFamily="monospace">
                        {sensorVal} °C (Eşik: ≥ {sMission.threshold} °C)
                      </text>
                      <text x="245" y="138" textAnchor="middle" fill={sActive ? "#34D399" : "#94A3B8"} fontSize="12" fontWeight="700">
                        {sActive ? "FAN: ÇALIŞIYOR" : "FAN: BEKLEMEDE"}
                      </text>
                    </svg>
                  </div>
                )}

                {/* Slider */}
                <div className="space-y-1.5">
                  <label className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Sensör Değerini Kaydır</span>
                    <span className="font-mono text-indigo-700">{sensorVal} {sensorUnit}</span>
                  </label>
                  <input
                    type="range"
                    min={sensorRange.min}
                    max={sensorRange.max}
                    value={sensorVal}
                    onChange={(e) => {
                      setSensorVal(Number(e.target.value));
                      setSensorFeedback(null);
                    }}
                    className="w-full accent-indigo-600"
                  />
                </div>

                {/* Code preview */}
                <div className="rounded-2xl bg-slate-900 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                      <Code2 className="h-3.5 w-3.5" /> Canlı Kod Karşılığı
                    </span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setShowCodeLang("cpp")}
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${showCodeLang === "cpp" ? "bg-cyan-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}
                      >
                        Arduino C++
                      </button>
                      <button
                        onClick={() => setShowCodeLang("py")}
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${showCodeLang === "py" ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}
                      >
                        MicroPython
                      </button>
                    </div>
                  </div>
                  <pre className="overflow-x-auto text-xs font-mono text-emerald-300 leading-relaxed">
                    {codePreview}
                  </pre>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    const prev = Math.max(0, sensorIdx - 1);
                    setSensorIdx(prev);
                    setSensorVal(weekData.sensors[prev].initialVal);
                    setSensorFeedback(null);
                  }}
                  disabled={sensorIdx === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Önceki
                </button>
                <button
                  onClick={() => {
                    if (sActive) {
                      completeMission(sMission.id);
                      setSensorFeedback("Harika! Sensör eşiği başarıyla tetiklendi (+100 Puan).");
                    } else {
                      setSensorFeedback("Çıkış henüz aktif değil. Kaydırıcıyı eşik değere getir!");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Ölçümü Doğrula
                </button>
                <button
                  onClick={() => {
                    const next = Math.min(weekData.sensors.length - 1, sensorIdx + 1);
                    setSensorIdx(next);
                    setSensorVal(weekData.sensors[next].initialVal);
                    setSensorFeedback(null);
                  }}
                  disabled={sensorIdx === weekData.sensors.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  Sonraki <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}

          {mod === "logic" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{lMission.title}</h2>
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                    Görev {logicIdx + 1}/{weekData.logics.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(["AND", "OR", "XOR", "NAND", "NOR"] as GateType[]).map((g) => (
                    <button
                      key={g}
                      onClick={() => { setGate(g); setLogicFeedback(null); }}
                      className={`rounded-xl border-2 px-3.5 py-2 text-xs font-extrabold transition ${
                        gate === g
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>

                {/* Live Glowing SVG Circuit */}
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-950 p-4 sm:p-6 text-white">
                  <div className="space-y-3 shrink-0">
                    <button
                      onClick={() => setInA((v) => !v)}
                      className={`flex w-16 sm:w-20 items-center justify-center rounded-xl border-2 py-2.5 text-xs sm:text-sm font-extrabold transition ${inA ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-700 bg-slate-800 text-slate-400"}`}
                    >
                      A={inA ? 1 : 0}
                    </button>
                    <button
                      onClick={() => setInB((v) => !v)}
                      className={`flex w-16 sm:w-20 items-center justify-center rounded-xl border-2 py-2.5 text-xs sm:text-sm font-extrabold transition ${inB ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-700 bg-slate-800 text-slate-400"}`}
                    >
                      B={inB ? 1 : 0}
                    </button>
                  </div>

                  {/* Connecting wires + Gate symbol */}
                  <div className="relative flex flex-1 items-center justify-center">
                    <svg viewBox="0 0 60 70" className="h-16 w-8 sm:w-12 shrink-0">
                      <line x1="0" y1="20" x2="60" y2="20" stroke={inA ? "#34D399" : "#475569"} strokeWidth="4" />
                      <line x1="0" y1="50" x2="60" y2="50" stroke={inB ? "#34D399" : "#475569"} strokeWidth="4" />
                    </svg>
                    <LogicGateSymbol gate={gate} />
                    <svg viewBox="0 0 50 70" className="h-16 w-7 sm:w-10 shrink-0">
                      <line x1="0" y1="35" x2="50" y2="35" stroke={logicOut ? "#FACC15" : "#475569"} strokeWidth="4" />
                    </svg>
                  </div>

                  {/* Output LED */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-4 transition-all ${logicOut ? "border-amber-200 bg-amber-400 text-slate-900 shadow-[0_0_32px_rgba(251,191,36,0.9)]" : "border-slate-700 bg-slate-800 text-slate-500"}`}>
                      <Zap className="h-7 w-7" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-slate-300">ÇIKIŞ={logicOut ? 1 : 0}</span>
                  </div>
                </div>

                {/* Live Truth Table */}
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-center text-xs">
                    <thead className="bg-slate-50 font-bold text-slate-600">
                      <tr><th className="py-2">A</th><th className="py-2">B</th><th className="py-2">{gate} Çıkışı</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {([[false, false], [false, true], [true, false], [true, true]] as [boolean, boolean][]).map(([a, b]) => {
                        const out = evalGate(gate, a, b);
                        const current = a === inA && b === inB;
                        return (
                          <tr key={`${a}-${b}`} className={current ? "bg-indigo-50 font-extrabold text-indigo-800" : ""}>
                            <td className="py-1.5">{a ? 1 : 0}</td>
                            <td className="py-1.5">{b ? 1 : 0}</td>
                            <td className="py-1.5">{out ? 1 : 0}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => { setLogicIdx((i) => Math.max(0, i - 1)); setLogicFeedback(null); }}
                  disabled={logicIdx === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Önceki
                </button>
                <button
                  onClick={() => {
                    if (gate === lMission.targetGate) {
                      completeMission(lMission.id);
                      setLogicFeedback(`Doğru kapı: ${gate}! Görev tamamlandı (+100 Puan).`);
                    } else {
                      setLogicFeedback(`${gate} kapısı bu görevi sağlamıyor. Doğruluk tablosunu incele!`);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Devreyi Kontrol Et
                </button>
                <button
                  onClick={() => { setLogicIdx((i) => Math.min(weekData.logics.length - 1, i + 1)); setLogicFeedback(null); }}
                  disabled={logicIdx === weekData.logics.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  Sonraki <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}

          {mod === "debug" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 mb-1">
                      {dTask.lang}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">{dTask.title}</h2>
                  </div>
                  <span className="text-xs font-bold text-slate-500">
                    {debugIdx + 1}/{weekData.debugs.length}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-600">{dTask.prompt}</p>

                {/* IDE-style code window */}
                <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{dTask.lang}</span>
                  </div>
                  <div className="space-y-1 p-3 font-mono text-xs sm:text-sm">
                    {dTask.lines.map((line, i) => {
                      const isPicked = pickedLine === i;
                      const isCorrect = isPicked && i === dTask.bugLine;
                      const isWrong = isPicked && i !== dTask.bugLine;
                      return (
                        <button
                          key={line}
                          type="button"
                          onClick={() => {
                            setPickedLine(i);
                            if (i === dTask.bugLine) completeMission(dTask.id);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                            isCorrect
                              ? "bg-emerald-600 text-white"
                              : isWrong
                                ? "bg-rose-600 text-white"
                                : "text-slate-200 hover:bg-slate-800"
                          }`}
                        >
                          <span className="w-5 text-slate-500 select-none">{i + 1}</span>
                          <span className="flex-1">{line}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {pickedLine === dTask.bugLine && (
                  <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-900 space-y-1">
                    <p className="font-extrabold">✓ Hatayı buldun! (+100 Puan)</p>
                    <p>Doğrusu: <code className="rounded bg-white px-1.5 py-0.5 font-bold">{dTask.fix}</code></p>
                    <p>{dTask.explain}</p>
                  </div>
                )}
                {pickedLine !== null && pickedLine !== dTask.bugLine && (
                  <div className="rounded-2xl border border-rose-300 bg-rose-50 p-3 text-xs sm:text-sm font-bold text-rose-800">
                    ✗ Bu satır doğru görünüyor. Başka bir satıra dokun!
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => { setDebugIdx((i) => Math.max(0, i - 1)); setPickedLine(null); }}
                  disabled={debugIdx === 0}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Önceki
                </button>
                <button
                  onClick={() => { setDebugIdx((i) => Math.min(weekData.debugs.length - 1, i + 1)); setPickedLine(null); }}
                  disabled={debugIdx === weekData.debugs.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  Sonraki Görev <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </main>

        {/* Right Task & Hint Panel */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" /> Aktif Görev ({week}. Hafta)
            </div>
            <h3 className="text-base font-extrabold text-slate-900">
              {mod === "sensor" ? sMission.title : mod === "logic" ? lMission.title : dTask.title}
            </h3>
            <p className="text-sm text-slate-600">
              {mod === "sensor" ? sMission.goal : mod === "logic" ? lMission.goal : dTask.prompt}
            </p>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              <strong>İpucu:</strong>{" "}
              {mod === "sensor"
                ? sMission.hint
                : mod === "logic"
                  ? lMission.hint
                  : "Koddaki karşılaştırma operatörüne, noktalı virgüle veya pin moduna dikkat et."}
            </div>

            {mod === "sensor" && sensorFeedback && (
              <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">
                {sensorFeedback}
              </p>
            )}
            {mod === "logic" && logicFeedback && (
              <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">
                {logicFeedback}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
