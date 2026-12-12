"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bug,
  CheckCircle2,
  Code2,
  Cpu,
  Gauge,
  Lightbulb,
  Lock,
  Sparkles,
  Sun,
  Thermometer,
  Zap,
} from "lucide-react";

type LabModule = "sensor" | "logic" | "debug";
type SensorType = "distance" | "light" | "temp";
type GateType = "AND" | "OR" | "XOR" | "NAND" | "NOR";

const SENSOR_MISSIONS = [
  {
    id: 1,
    sensor: "distance" as SensorType,
    title: "Park Sensörü Uyarısı",
    goal: "Engeli 20 cm altına yaklaştırıp alarm LED'ini yak!",
    threshold: 20,
    hint: "Mesafe kaydırıcısını 20 cm'nin altına çekerek ultrasonik sinyali test et.",
    check: (val: number, thresh: number) => val <= thresh,
  },
  {
    id: 2,
    sensor: "light" as SensorType,
    title: "Otomatik Gece Lambası",
    goal: "Ortam ışığını 300 lux altına düşürerek sokak lambasını yak!",
    threshold: 300,
    hint: "LDR ışık sensörü karanlıkta (düşük lux) LED'i otomatik açar.",
    check: (val: number, thresh: number) => val <= thresh,
  },
  {
    id: 3,
    sensor: "temp" as SensorType,
    title: "Akıllı Sera Fanı",
    goal: "Sıcaklığı 30 °C üstüne çıkarıp soğutma fanını çalıştır!",
    threshold: 30,
    hint: "Sıcaklık kaydırıcısını 30 °C üzerine getirip fan tepkisini gözlemle.",
    check: (val: number, thresh: number) => val >= thresh,
  },
];

const LOGIC_MISSIONS: {
  id: number;
  title: string;
  goal: string;
  targetGate: GateType;
  hint: string;
}[] = [
  {
    id: 1,
    title: "İkili Güvenlik Kilidi",
    goal: "Kapı sadece A=1 VE B=1 olduğunda açılsın.",
    targetGate: "AND",
    hint: "İki girişin de 1 olmasını şart koşan kapı: AND (VE).",
  },
  {
    id: 2,
    title: "Çift Butonlu Zil",
    goal: "A veya B butonundan en az biri basılınca (1) zil çalsın.",
    targetGate: "OR",
    hint: "En az bir giriş 1 ise çıkış 1 veren kapı: OR (VEYA).",
  },
  {
    id: 3,
    title: "Merdiven Anahtarı (Farklıysa Yan)",
    goal: "İki anahtar birbirinden farklı konumdayken lamba yansın.",
    targetGate: "XOR",
    hint: "A ≠ B iken 1 üreten özel kapı: XOR.",
  },
  {
    id: 4,
    title: "Ters Güvenlik (Sadece İkisi de 1 İse Dur)",
    goal: "Her iki sensör de 1 olduğunda sistem dursun (0), diğer durumlarda çalışsın (1).",
    targetGate: "NAND",
    hint: "AND kapısının tam tersi: NAND.",
  },
];

const DEBUG_CHALLENGES = [
  {
    id: 1,
    lang: "Arduino C++",
    title: "LED Hiç Yanmıyor",
    prompt: "Hangi satırda pin çıkışı yanlış tanımlanmış?",
    lines: [
      "int ledPin = 13;",
      "void setup() {",
      "  pinMode(ledPin, INPUT);",
      "}",
      "void loop() {",
      "  digitalWrite(ledPin, HIGH);",
      "}",
    ],
    bugLine: 2,
    fix: "pinMode(ledPin, OUTPUT);",
    explain: "LED'e elektrik göndermek için pin `INPUT` değil **`OUTPUT`** olarak ayarlanmalıdır.",
  },
  {
    id: 2,
    lang: "MicroPython",
    title: "Sonsuz Döngüde Eksik Bekleme",
    prompt: "Mesafe 15 cm altındayken robotun DURMASI gerekiyor. Hatalı satırı seç!",
    lines: [
      "mesafe = sensor.oku()",
      "if mesafe > 15:",
      "    motor.dur()",
      "else:",
      "    motor.ileri()",
    ],
    bugLine: 1,
    fix: "if mesafe < 15:",
    explain: "Koşul operatörü ters yazılmış: `mesafe > 15` yerine **`mesafe < 15`** olmalıdır.",
  },
  {
    id: 3,
    lang: "Arduino C++",
    title: "Sıcaklık Alarmı Çalmıyor",
    prompt: "Eşik değeri 30 derece. Hangi satırda mantık hatası var?",
    lines: [
      "int sicaklik = 35;",
      "int esik = 30;",
      "if (sicaklik == esik) {",
      "  tone(8, 1000);",
      "}",
    ],
    bugLine: 2,
    fix: "if (sicaklik >= esik) {",
    explain: "`==` sadece tam 30'da çalışır; 35 derecede alarmın çalması için **`>=`** kullanılmalıdır.",
  },
  {
    id: 4,
    lang: "Elektronik Devre",
    title: "Buton Devresi Kararsız",
    prompt: "Aşağıdaki donanım adımlarından hangisi hatalıdır?",
    lines: [
      "1. LED uzun bacağı (anot) 220Ω dirençle Pin 9'a bağlandı.",
      "2. LED kısa bacağı (katot) GND hattına bağlandı.",
      "3. 9V pil doğrudan Arduino 3.3V pinine bağlandı.",
      "4. Kod yüklenmeden önce doğru kart ve port seçildi.",
    ],
    bugLine: 2,
    fix: "9V pil yalnızca VIN pinine veya güç girişine bağlanmalıdır.",
    explain: "3.3V pini regülesiz yüksek voltajı kaldırmaz; karta zarar verir! Doğru bağlantı **VIN / DC jak** olmalıdır.",
  },
];

function evalGate(gate: GateType, a: boolean, b: boolean): boolean {
  const x = a ? 1 : 0;
  const y = b ? 1 : 0;
  if (gate === "AND") return (x & y) === 1;
  if (gate === "OR") return (x | y) === 1;
  if (gate === "XOR") return (x ^ y) === 1;
  if (gate === "NAND") return (x & y) === 0;
  return (x | y) === 0;
}

export function OrtaokulLabHub() {
  const [mod, setMod] = useState<LabModule>("sensor");
  const [points, setPoints] = useState(0);
  const [doneIds, setDoneIds] = useState<string[]>([]);

  // Sensor Academy state
  const [sensorIdx, setSensorIdx] = useState(0);
  const [sensorVal, setSensorVal] = useState(45);
  const [showCodeLang, setShowCodeLang] = useState<"cpp" | "py">("cpp");
  const [sensorFeedback, setSensorFeedback] = useState<string | null>(null);

  // Logic Lab state
  const [logicIdx, setLogicIdx] = useState(0);
  const [inA, setInA] = useState(false);
  const [inB, setInB] = useState(false);
  const [gate, setGate] = useState<GateType>("AND");
  const [logicFeedback, setLogicFeedback] = useState<string | null>(null);

  // Debug state
  const [debugIdx, setDebugIdx] = useState(0);
  const [pickedLine, setPickedLine] = useState<number | null>(null);

  const completeMission = (key: string, reward = 100) => {
    if (doneIds.includes(key)) return;
    setDoneIds((d) => [...d, key]);
    setPoints((p) => p + reward);
  };

  const sMission = SENSOR_MISSIONS[sensorIdx];
  const sActive = sMission.check(sensorVal, sMission.threshold);

  const lMission = LOGIC_MISSIONS[logicIdx];
  const logicOut = evalGate(gate, inA, inB);

  const dTask = DEBUG_CHALLENGES[debugIdx];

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
      ? sMission.sensor === "distance"
        ? `int mesafe = ${sensorVal}; // cm\nif (mesafe <= ${sMission.threshold}) {\n  digitalWrite(ALARM_LED, HIGH);\n} else {\n  digitalWrite(ALARM_LED, LOW);\n}`
        : sMission.sensor === "light"
          ? `int isik = ${sensorVal}; // lux\nif (isik <= ${sMission.threshold}) {\n  digitalWrite(GECE_LAMBA, HIGH);\n} else {\n  digitalWrite(GECE_LAMBA, LOW);\n}`
          : `int sicaklik = ${sensorVal}; // °C\nif (sicaklik >= ${sMission.threshold}) {\n  digitalWrite(FAN_PIN, HIGH);\n} else {\n  digitalWrite(FAN_PIN, LOW);\n}`
      : sMission.sensor === "distance"
        ? `mesafe = ${sensorVal}  # cm\nif mesafe <= ${sMission.threshold}:\n    alarm_led.on()\nelse:\n    alarm_led.off()`
        : sMission.sensor === "light"
          ? `isik = ${sensorVal}  # lux\nif isik <= ${sMission.threshold}:\n    gece_lamba.on()\nelse:\n    gece_lamba.off()`
          : `sicaklik = ${sensorVal}  # °C\nif sicaklik >= ${sMission.threshold}:\n    fan.on()\nelse:\n    fan.off()`;

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8 space-y-5">
      {/* Top Bar (Zone 1) */}
      <div className="flex flex-col gap-4 rounded-3xl bg-slate-900 p-5 sm:p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold text-amber-300">
            <Lock className="h-3.5 w-3.5" />
            Özel Önizleme • Sitede Gizli (Ortaokul 10–14 Yaş)
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ortaokul Dijital Laboratuvarı
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-300">
            Keşfet → Uygula → Üret → Kodla → Gerçekleştir akışıyla 3 canlı simülasyon modülü.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Tamamlanan</p>
            <p className="text-lg font-extrabold text-emerald-400">{doneIds.length} / 11</p>
          </div>
          <div className="rounded-2xl border border-slate-700 bg-slate-800 px-4 py-2 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Lab Puanı</p>
            <p className="text-lg font-extrabold text-amber-400">{points}</p>
          </div>
        </div>
      </div>

      {/* 5-Zone Layout: Left Module Rail (Zone 2) + Center Canvas (Zone 3) + Right Task Panel (Zone 4) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Tools / Modules */}
        <aside className="lg:col-span-3 space-y-2.5">
          {[
            { id: "sensor" as LabModule, title: "Sensör Akademisi", sub: "Ultrasonik • LDR • Sıcaklık", icon: Gauge, color: "bg-cyan-600" },
            { id: "logic" as LabModule, title: "Mantık Devreleri", sub: "AND • OR • XOR • NAND • NOR", icon: Zap, color: "bg-indigo-600" },
            { id: "debug" as LabModule, title: "Hata Avcısı", sub: "C++ • Python • Devre", icon: Bug, color: "bg-rose-600" },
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
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold">{item.title}</p>
                  <p className={`text-[11px] ${active ? "text-slate-300" : "text-slate-500"}`}>{item.sub}</p>
                </div>
              </button>
            );
          })}

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-1">
            <p className="font-extrabold text-slate-800">Ortak 5 Bölgeli Tasarım</p>
            <p>• Üst: İlerleme &amp; Lab puanı</p>
            <p>• Sol: Modül / bileşenler</p>
            <p>• Orta: Canlı simülasyon tuvali</p>
            <p>• Sağ: Görev, ipucu &amp; kod</p>
            <p>• Alt: Önceki / sonraki görev</p>
          </div>
        </aside>

        {/* Center Simulation Canvas */}
        <main className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-5">
          {mod === "sensor" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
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

                {/* Live visual simulator */}
                <div className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-950 p-6 text-white min-h-[190px] overflow-hidden">
                  <div className={`mb-3 flex h-16 w-16 items-center justify-center rounded-full transition-all duration-300 ${sActive ? "bg-amber-400 text-slate-900 shadow-[0_0_40px_rgba(251,191,36,0.9)] scale-110" : "bg-slate-800 text-slate-500"}`}>
                    <Lightbulb className="h-8 w-8" />
                  </div>
                  <p className="text-4xl font-mono font-extrabold tracking-tight text-cyan-300">
                    {sensorVal} <span className="text-lg font-bold text-slate-400">{sensorUnit}</span>
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Eşik Değer: {sMission.sensor === "temp" ? `>= ${sMission.threshold}` : `<= ${sMission.threshold}`} {sensorUnit}
                  </p>
                </div>

                {/* Slider control */}
                <div className="space-y-1.5">
                  <label className="flex justify-between text-xs font-bold text-slate-700">
                    <span>Sensör Ölçüm Değerini Değiştir</span>
                    <span>{sensorVal} {sensorUnit}</span>
                  </label>
                  <input
                    type="range"
                    min={sensorRange.min}
                    max={sensorRange.max}
                    value={sensorVal}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setSensorVal(next);
                      setSensorFeedback(null);
                    }}
                    className="w-full accent-cyan-600"
                  />
                </div>

                {/* Code preview toggle */}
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

              {/* Bottom Nav (Zone 5) */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button
                  onClick={() => {
                    const prev = Math.max(0, sensorIdx - 1);
                    setSensorIdx(prev);
                    setSensorVal(SENSOR_MISSIONS[prev].sensor === "light" ? 700 : 40);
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
                      completeMission(`sensor-${sMission.id}`);
                      setSensorFeedback("Harika! Sensör tepkisini doğru tetikledin (+100 Puan).");
                    } else {
                      setSensorFeedback("Henüz çıkış aktif olmadı. Kaydırıcıyı eşik değere getir!");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Ölçümü Doğrula
                </button>
                <button
                  onClick={() => {
                    const next = Math.min(SENSOR_MISSIONS.length - 1, sensorIdx + 1);
                    setSensorIdx(next);
                    setSensorVal(SENSOR_MISSIONS[next].sensor === "light" ? 700 : SENSOR_MISSIONS[next].sensor === "temp" ? 18 : 55);
                    setSensorFeedback(null);
                  }}
                  disabled={sensorIdx === SENSOR_MISSIONS.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"
                >
                  Sonraki <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}

          {mod === "logic" && (
            <>
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{lMission.title}</h2>
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                    Görev {logicIdx + 1}/{LOGIC_MISSIONS.length}
                  </span>
                </div>

                {/* Gate selector */}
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

                {/* Interactive circuit */}
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-950 p-6 text-white">
                  <div className="space-y-3">
                    <button
                      onClick={() => setInA((v) => !v)}
                      className={`flex w-20 items-center justify-center rounded-xl border-2 py-2.5 text-sm font-extrabold transition ${inA ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-700 bg-slate-800 text-slate-400"}`}
                    >
                      A = {inA ? 1 : 0}
                    </button>
                    <button
                      onClick={() => setInB((v) => !v)}
                      className={`flex w-20 items-center justify-center rounded-xl border-2 py-2.5 text-sm font-extrabold transition ${inB ? "border-emerald-400 bg-emerald-500 text-white" : "border-slate-700 bg-slate-800 text-slate-400"}`}
                    >
                      B = {inB ? 1 : 0}
                    </button>
                  </div>

                  <div className="flex flex-col items-center">
                    <div className="flex h-16 w-24 items-center justify-center rounded-2xl border-2 border-indigo-400 bg-indigo-600/30 font-mono text-lg font-extrabold text-indigo-200">
                      {gate}
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-1">
                    <div className={`flex h-16 w-16 items-center justify-center rounded-full transition-all ${logicOut ? "bg-amber-400 text-slate-900 shadow-[0_0_32px_rgba(251,191,36,0.9)]" : "bg-slate-800 text-slate-500"}`}>
                      <Lightbulb className="h-8 w-8" />
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-300">Çıkış = {logicOut ? 1 : 0}</span>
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
                      completeMission(`logic-${lMission.id}`);
                      setLogicFeedback(`Doğru kapı: ${gate}! Görev tamamlandı (+100 Puan).`);
                    } else {
                      setLogicFeedback(`${gate} kapısı bu görevi sağlamıyor. Doğruluk tablosunu kontrol et!`);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-4 w-4" /> Devreyi Kontrol Et
                </button>
                <button
                  onClick={() => { setLogicIdx((i) => Math.min(LOGIC_MISSIONS.length - 1, i + 1)); setLogicFeedback(null); }}
                  disabled={logicIdx === LOGIC_MISSIONS.length - 1}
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
                    {debugIdx + 1}/{DEBUG_CHALLENGES.length}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-600">{dTask.prompt}</p>

                <div className="space-y-1.5 rounded-2xl bg-slate-950 p-4 font-mono text-xs sm:text-sm">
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
                          if (i === dTask.bugLine) completeMission(`debug-${dTask.id}`);
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                          isCorrect
                            ? "bg-emerald-600 text-white"
                            : isWrong
                              ? "bg-rose-600 text-white"
                              : "text-slate-200 hover:bg-slate-800"
                        }`}
                      >
                        <span className="w-5 text-slate-400 select-none">{i + 1}</span>
                        <span className="flex-1">{line}</span>
                      </button>
                    );
                  })}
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
                  onClick={() => { setDebugIdx((i) => Math.min(DEBUG_CHALLENGES.length - 1, i + 1)); setPickedLine(null); }}
                  disabled={debugIdx === DEBUG_CHALLENGES.length - 1}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  Sonraki Görev <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </>
          )}
        </main>

        {/* Right Task & Hint Panel (Zone 4) */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" /> Aktif Görev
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
                  : "Koddaki karşılaştırma operatörüne veya pin moduna dikkat et."}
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

          <div className="rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/60 p-4 text-xs text-indigo-900 space-y-1">
            <p className="font-extrabold flex items-center gap-1.5">
              <Cpu className="h-4 w-4" /> Sıradaki Ortaokul Modülü
            </p>
            <p>Bu onaylanırsa <strong>Elektronik Breadboard Laboratuvarı</strong> ve <strong>Robotik Simülatör</strong> aynı 5 bölgeli yapıya bağlanacak.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
