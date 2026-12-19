"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { GoldStarSprite, RobotSprite, WallSprite } from "@/components/GameSprites";
import { CircuitRepairGame } from "@/components/games/CircuitRepairGame";
import {
  ArrowLeft,
  ArrowRight,
  Binary,
  BookOpen,
  Bot,
  Bug,
  CalendarDays,
  CheckCircle2,
  Code2,
  Cpu,
  Film,
  Gamepad2,
  Gauge,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Star,
  Sun,
  Terminal,
  Thermometer,
  Volume2,
  Wrench,
  X,
  Zap,
} from "lucide-react";
import { GradeMismatchBanner } from "@/components/GradeMismatchBanner";
import { GradeVideoPlayer } from "@/components/GradeVideoPlayer";
import { InfiniteModeBar, isArenaPermanentlyUnlocked, markArenaUnlocked, recordArenaWin, type InfiniteTier } from "@/components/InfiniteModeBar";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import {
  canEarnForGrade,
  playLevelUpFanfare,
  playSuccessChime,
  playWrongSoft,
  recordGamificationWin,
} from "@/lib/gamification";
import { speakTr, unlockMobileAudio } from "@/lib/preschoolAudio";
import {
  StudentAccount,
  calculateKahootPoints,
  getActiveStudent,
  saveBestWeeklyAttempt,
} from "@/lib/platformStore";
import {
  GateType,
  ORTAOKUL_TOTAL_WEEKS,
  generateOrtaokulWeek,
  getOrtaokulTier,
} from "@/lib/ortaokulEngine";

type LabModule = "sensor" | "logic" | "debug" | "robot" | "electronics" | "algo" | "binary" | "servo" | "iot";
type Cmd = "F" | "L" | "R";

const MODULE_ORDER: { id: LabModule; title: string; sub: string; color: string; icon: typeof Gauge }[] = [
  { id: "sensor", title: "Sensör Akademisi", sub: "3 Canlı Deney", color: "from-cyan-500 to-sky-600", icon: Gauge },
  { id: "logic", title: "Mantık Devreleri", sub: "3 Devre Görevi", color: "from-indigo-500 to-violet-600", icon: Zap },
  { id: "debug", title: "Hata Avcısı", sub: "3 Kod/Devre Hatası", color: "from-rose-500 to-orange-500", icon: Bug },
  { id: "robot", title: "Robotik Simülatör", sub: "2 Adım Adım Rota", color: "from-emerald-500 to-teal-600", icon: Bot },
  { id: "electronics", title: "Elektronik Lab", sub: "Ohm • Güç • Seri/Par.", color: "from-amber-500 to-orange-600", icon: Cpu },
  { id: "algo", title: "Algoritma Arenası", sub: "2 Çıktı Bulmacası", color: "from-purple-500 to-fuchsia-600", icon: Terminal },
  { id: "binary", title: "İkili Kod (0/1)", sub: "Bit Dönüşümü", color: "from-blue-500 to-cyan-600", icon: Binary },
  { id: "servo", title: "Servo & PWM Lab", sub: "Canlı Açı Kontrolü", color: "from-teal-500 to-emerald-600", icon: Sliders },
  { id: "iot", title: "Ağ & IoT Güvenlik", sub: "2 Siber Görev", color: "from-slate-600 to-indigo-700", icon: Shield },
];

const RESISTORS = [47, 100, 220, 330, 470, 1000, 4700];

const GATE_TURKISH: Record<GateType, { label: string; analogy: string }> = {
  AND: { label: "AND (VE)", analogy: "İkisi de AÇIK olmalı: Hem şifre hem kart doğruysa kapı açılır." },
  OR: { label: "OR (VEYA)", analogy: "En az biri AÇIK olsa yeter: İki zilden birine basılınca çalar." },
  XOR: { label: "XOR (Farklı)", analogy: "Girişler birbirinden FARKLIYSA lamba yanar (A ≠ B)." },
  NAND: { label: "NAND (VE Değil)", analogy: "AND'in tam tersi: Sadece ikisi de 1 olursa DURUR (0)." },
  NOR: { label: "NOR (VEYA Değil)", analogy: "OR'un tam tersi: Sadece ikisi de 0 olursa ÇALIŞIR (1)." },
};

function cleanMissionTitle(title: string): string {
  return title.replace(/^\d+\.\s*Hafta\s*[•·-]\s*/i, "");
}

const ORTAOKUL_LESSONS: Record<
  LabModule,
  { title: string; visual: string; summary: string; code?: string[]; bullets: string[]; tip: string }
> = {
  sensor: {
    title: "Sensörler Nasıl Çalışır?",
    visual: "📡 → 🧠 → 💡",
    summary: "Sensörler ortamdaki mesafe, ışık veya sıcaklığı ölçüp sayısal veriye çevirir. Kodumuz bu değeri eşikle karşılaştırıp çıkış üretir.",
    code: ["if (olcum <= esik) { cikis = HIGH; }", "else { cikis = LOW; }"],
    bullets: [
      "Ultrasonik: Ses dalgası gönderip yansıma süresinden cm ölçer.",
      "LDR: Karanlıkta değer düşer, gece lambasını yakmak için kullanılır.",
      "Sıcaklık: Eşik aşılınca soğutma fanını devreye sokar.",
    ],
    tip: "Önce kaydırıcıyı oynatıp çıkışın hangi değerde değiştiğini gözlemle.",
  },
  logic: {
    title: "Dijital Mantık Kapıları",
    visual: "A, B → [GATE] → Q",
    summary: "Tüm bilgisayar işlemcileri sadece 0 ve 1 sinyallerini işleyen mantık kapılarından oluşur.",
    code: ["AND:  İkisi de 1 → 1", "OR:   En az biri 1 → 1", "XOR:  Farklıysa 1", "NAND: AND tersi  |  NOR: OR tersi"],
    bullets: [
      "A ve B anahtarlarına tıklayıp doğruluk tablosunu canlı takip et.",
      "Görevdeki şartı sağlayan tek kapıyı bulup 'Kontrol Et' butonuna bas.",
    ],
    tip: "Tablodaki vurgulanan satır o anki anahtar durumunu gösterir.",
  },
  debug: {
    title: "Kod & Devre Hata Avı",
    visual: "🐛 → 🔍 → ✅",
    summary: "Mühendislerin en önemli becerisi, çalışan sistemdeki tek bir hatalı satırı hızlıca bulup düzeltmektir.",
    bullets: [
      "C++: `pinMode(..., OUTPUT)`, noktalı virgül (`;`), `>=` operatörlerini kontrol et.",
      "Python: `==` eşitlik kontrolü ve `range(n)` tekrar sayısına dikkat et.",
      "Devre: 9V pil 3.3V pinine bağlanmaz, LED dirençsiz bağlanmaz!",
    ],
    tip: "Şüphelendiğin satırın üzerine dokun; doğrusu hemen açıklanacaktır.",
  },
  robot: {
    title: "Robotik Rota Planlama",
    visual: "🤖 → 🧱 → ⭐",
    summary: "Sanal robot başlangıçta sağa bakar. Engellere çarpmadan hedef yıldıza ulaşacak komut dizisini oluştur.",
    bullets: [
      "+ İleri Git: Baktığı yönde 1 kare ilerler.",
      "↺ Sola Dön / ↻ Sağa Dön: Olduğu yerde yön değiştirir.",
    ],
    tip: "Hata yaparsan geri alma (↺) ikonuyla komutları temizleyip yeniden dene.",
  },
  electronics: {
    title: "Ohm Kanunu & LED Koruma",
    visual: "I = (V - 2V) / R",
    summary: "LED'ler doğrudan yüksek gerilime bağlanırsa aşırı akımdan yanar. Seri direnç akımı güvenli aralığa (5–25 mA) düşürür.",
    code: ["3.3V → küçük direnç (100Ω–220Ω)", "5V   → orta direnç (220Ω–330Ω)", "9V   → büyük direnç (330Ω–1kΩ)"],
    bullets: [
      "25 mA üstü: LED yanar / patlar!",
      "5 mA altı: Işık çok sönük kalır.",
    ],
    tip: "Kaynak voltajı arttıkça daha yüksek Ω direnç seçmelisin.",
  },
  algo: {
    title: "Algoritma & Çıktı Takibi",
    visual: "for / while / array",
    summary: "Kodu çalıştırmadan kâğıt üzerinde satır satır izleyerek (trace) çıktısını tahmin etme becerisidir.",
    bullets: [
      "Dizilerde (array) ilk eleman her zaman `[0]` indeksindedir.",
      "`%` (mod) operatörü bölme işleminden kalanı verir.",
    ],
    tip: "Her döngü turunda değişkenin yeni değerini aklında tut.",
  },
  binary: {
    title: "İkili (Binary) Sayı Sistemi",
    visual: "32 • 16 • 8 • 4 • 2 • 1",
    summary: "Bilgisayarlar tüm sayıları 1 (açık) ve 0 (kapalı) sinyalleriyle saklar. Her basamak sağdakinin 2 katıdır.",
    bullets: ["En büyük sayıdan başla.", "Hedefi aşmıyorsa biti 1 yap ve kalanı hesapla."],
    tip: "Örnek: 13 = 8 + 4 + 1 → 1101.",
  },
  servo: {
    title: "Servo Motor & PWM Açı Kontrolü",
    visual: "servo.write(0° – 180°)",
    summary: "Standart SG90 servo motorlar verilen açı komutuna göre 0° ile 180° arasında hassas konum alır.",
    bullets: ["Bariyer kolları, robot kıskaçları ve kamera yönlendirmede kullanılır.", "PWM (~) pinleri üzerinden sürülür."],
    tip: "Kaydırıcıyı hedef açıya getirip 'Doğrula' butonuna bas.",
  },
  iot: {
    title: "Ağ Teknolojileri & Siber Güvenlik",
    visual: "🌐 IP • HTTPS • MQTT",
    summary: "Akıllı cihazların internette güvenli haberleşmesi için doğru protokol ve güçlü şifreler kullanılır.",
    bullets: ["HTTPS verileri şifreler.", "Uzun ve karmaşık şifreler güvenlidir.", "Şüpheli linklere tıklanmaz."],
    tip: "Günlük hayattaki akıllı ev örneklerini düşün.",
  },
};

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
        <path d="M16 12 H52 A23 23 0 0 1 52 58 H16 Z" fill="#1E1B4B" stroke="#818CF8" strokeWidth="3.5" />
      )}
      {(gate === "OR" || gate === "NOR") && (
        <path d="M14 12 Q30 35 14 58 H44 Q74 58 90 35 Q74 12 44 12 Z" fill="#1E1B4B" stroke="#818CF8" strokeWidth="3.5" />
      )}
      {gate === "XOR" && (
        <>
          <path d="M8 12 Q24 35 8 58" fill="none" stroke="#818CF8" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M18 12 Q34 35 18 58 H46 Q74 58 90 35 Q74 12 46 12 Z" fill="#1E1B4B" stroke="#818CF8" strokeWidth="3.5" />
        </>
      )}
      {(gate === "NAND" || gate === "NOR") && (
        <circle cx={gate === "NAND" ? 83 : 97} cy="35" r="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="3" />
      )}
      <text x="48" y="40" textAnchor="middle" fill="#E0E7FF" fontSize="14" fontWeight="800" fontFamily="monospace">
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
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [hubView, setHubView] = useState<"cards" | "videos" | "lab" | "circuit">("cards");
  const [circuitSolved, setCircuitSolved] = useState<number[]>([]);
  const [labSolved, setLabSolved] = useState<number[]>([]);
  const [labMode, setLabMode] = useState<"basic" | "infinite">("basic");
  const [labTier, setLabTier] = useState<InfiniteTier>("kolay");
  const [labInfSolved, setLabInfSolved] = useState(0);
  const [seedOffset, setSeedOffset] = useState(0);
  const [startedMods, setStartedMods] = useState<Partial<Record<LabModule, boolean>>>({});

  // Kahoot-style ranking integration
  const [activeStudent, setActiveStudentState] = useState<StudentAccount | null>(null);
  const taskStartRef = useRef<number>(0);
  const robotRunIdRef = useRef<number>(0);
  const [streak, setStreak] = useState(0);
  const [weekPoints, setWeekPoints] = useState(0);
  const [attemptTimeMs, setAttemptTimeMs] = useState(0);
  const [lastEarnText, setLastEarnText] = useState<string | null>(null);
  const [scoreRefresh, setScoreRefresh] = useState(0);

  const persistMiddleProgress = (nextCircuit: number[], nextLab: number[]) => {
    try {
      localStorage.setItem(
        "rk_middle_progress_v1",
        JSON.stringify({ circuit: nextCircuit, lab: nextLab })
      );
    } catch {
      // ignore
    }
  };

  const pickArenaWeekForTier = (t: InfiniteTier, avoidWeek?: number) => {
    const [min, max] =
      t === "kolay" ? [1, 9] : t === "orta" ? [10, 19] : t === "zor" ? [20, 28] : [29, ORTAOKUL_TOTAL_WEEKS];
    let picked = min + Math.floor(Math.random() * (max - min + 1));
    if (avoidWeek !== undefined && max > min && picked === avoidWeek) {
      picked = min + ((picked - min + 1) % (max - min + 1));
    }
    return picked;
  };

  useEffect(() => {
    const syncAuth = () => setActiveStudentState(getActiveStudent());
    const st = getActiveStudent();
    setActiveStudentState(st);
    setSeedOffset(Math.floor(Math.random() * 10000));
    taskStartRef.current = Date.now();
    try {
      const raw = localStorage.getItem("rk_middle_progress_v1");
      if (raw) {
        const p = JSON.parse(raw) as { circuit?: number[]; lab?: number[] };
        if (Array.isArray(p.circuit)) setCircuitSolved(p.circuit);
        if (Array.isArray(p.lab)) setLabSolved(p.lab);
      }
      const params = new URLSearchParams(window.location.search);
      const g = params.get("game");
      if (g === "circuit") setHubView("circuit");
      else if (g === "lab") setHubView("lab");
      if (st && (params.get("arena") === "1" || isArenaPermanentlyUnlocked("middle_lab"))) {
        if (g !== "circuit") {
          setLabMode("infinite");
          setWeek(pickArenaWeekForTier("kolay"));
        }
      }
    } catch {
      // ignore
    }
    window.addEventListener("rk-auth-changed", syncAuth);
    return () => {
      robotRunIdRef.current += 1;
      window.removeEventListener("rk-auth-changed", syncAuth);
    };
  }, []);

  const weekData = useMemo(() => generateOrtaokulWeek(week, seedOffset), [week, seedOffset]);
  const tierMeta = getOrtaokulTier(week);

  // Sensor state
  const [sensorIdx, setSensorIdx] = useState(0);
  const [sensorVal, setSensorVal] = useState(50);
  const [sensorSwitch, setSensorSwitch] = useState(false);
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

  // Robot simulator state (dir: 0=right, 1=down, 2=left, 3=up)
  const [robotIdx, setRobotIdx] = useState(0);
  const [cmds, setCmds] = useState<Cmd[]>([]);
  const [robotFeedback, setRobotFeedback] = useState<string | null>(null);
  const [robotPos, setRobotPos] = useState<{ x: number; y: number; dir: number } | null>(null);
  const [robotRunning, setRobotRunning] = useState(false);
  const [activeCmdIdx, setActiveCmdIdx] = useState<number | null>(null);

  // Electronics Lab state
  const [elecIdx, setElecIdx] = useState(0);
  const [resistor, setResistor] = useState(47);
  const [elecQuizPick, setElecQuizPick] = useState<string | null>(null);
  const [elecFeedback, setElecFeedback] = useState<string | null>(null);

  // Algo arena state
  const [algoIdx, setAlgoIdx] = useState(0);
  const [algoPick, setAlgoPick] = useState<string | null>(null);

  // New modules state (Binary, Servo, IoT)
  const [binState, setBinState] = useState<boolean[]>([]);
  const [servoAngle, setServoAngle] = useState(0);
  const [servoFeedback, setServoFeedback] = useState<string | null>(null);
  const [iotIdx, setIotIdx] = useState(0);
  const [iotPick, setIotPick] = useState<string | null>(null);

  const sMission = weekData.sensors[sensorIdx] || weekData.sensors[0];

  useEffect(() => {
    taskStartRef.current = Date.now();
  }, [week, mod, sensorIdx, logicIdx, debugIdx, robotIdx, elecIdx, algoIdx, iotIdx]);

  useEffect(() => {
    setSensorVal(sMission.initialVal);
    setSensorSwitch(false);
    setSensorFeedback(null);
  }, [sMission.id, sMission.initialVal, seedOffset]);

  useEffect(() => {
    robotRunIdRef.current += 1;
    setRobotRunning(false);
    setActiveCmdIdx(null);
  }, [mod, robotIdx, week, seedOffset]);
  const sConditionMet =
    sMission.compare === "band"
      ? sensorVal >= sMission.threshold && sensorVal <= (sMission.thresholdMax ?? sMission.threshold)
      : sMission.compare === "lte"
        ? sensorVal <= sMission.threshold
        : sensorVal >= sMission.threshold;
  const sActive = sConditionMet && (!sMission.requireSwitch || sensorSwitch);
  const lMission = weekData.logics[logicIdx] || weekData.logics[0];
  const logicOut = evalGate(gate, inA, inB);
  const dTask = weekData.debugs[debugIdx] || weekData.debugs[0];
  const rTask = weekData.robots[robotIdx] || weekData.robots[0];
  const eTask = weekData.electronics[elecIdx] || weekData.electronics[0];
  const aTask = weekData.algos[algoIdx] || weekData.algos[0];
  const bTask = weekData.binaries[0];
  const svTask = weekData.servos[0];
  const iTask = weekData.iots[iotIdx] || weekData.iots[0];

  const binSum = bTask.bits.reduce((acc, b, idx) => acc + (binState[idx] ? b : 0), 0);
  const servoOk = Math.abs(servoAngle - svTask.targetAngle) <= svTask.tolerance;

  const currentMa = Number((((eTask.voltage - eTask.ledForwardV) / resistor) * 1000).toFixed(1));
  const ledStatus =
    currentMa > eTask.maxMa ? "burned" : currentMa >= eTask.minMa ? "safe" : "dim";

  const selectWeek = (w: number, clearArenaDone = false) => {
    robotRunIdRef.current += 1;
    setWeek(w);
    const nextSeed = seedOffset + 1 + Math.floor(Math.random() * 1000);
    setSeedOffset(nextSeed);
    setWeekPoints(0);
    setAttemptTimeMs(0);
    setStreak(0);
    if (clearArenaDone) {
      setDoneIds([]);
    }
    const next = generateOrtaokulWeek(w, nextSeed);
    setSensorIdx(0);
    setSensorVal(next.sensors[0].initialVal);
    setSensorSwitch(false);
    setSensorFeedback(null);
    setLogicIdx(0);
    setLogicFeedback(null);
    setDebugIdx(0);
    setPickedLine(null);
    setRobotIdx(0);
    setCmds([]);
    setRobotPos(null);
    setRobotFeedback(null);
    setElecIdx(0);
    setResistor(47);
    setElecQuizPick(null);
    setElecFeedback(null);
    setAlgoIdx(0);
    setAlgoPick(null);
    setBinState([]);
    setServoAngle(0);
    setServoFeedback(null);
    setIotIdx(0);
    setIotPick(null);
    setRobotRunning(false);
    setActiveCmdIdx(null);
  };

  const missionDoneKey = (key: string) =>
    labMode === "infinite" ? `${key}@${seedOffset}` : key;

  const isMissionDone = (key: string) => doneIds.includes(missionDoneKey(key));

  const completeMission = (key: string) => {
    const scopedKey = missionDoneKey(key);
    if (doneIds.includes(scopedKey)) return;
    const elapsedMs = Math.max(500, Date.now() - taskStartRef.current);
    const nextStreak = streak + 1;
    const earned = calculateKahootPoints(elapsedMs, 0, nextStreak);
    const nextPoints = points + earned.points;
    const nextWeekPoints = weekPoints + earned.points;
    const nextTime = attemptTimeMs + elapsedMs;
    const nextDone = [...doneIds, scopedKey];
    const weekDone = nextDone.filter((id) => id.includes(`-${week}-`)).length;

    setStreak(nextStreak);
    setDoneIds(nextDone);
    setPoints(nextPoints);
    setWeekPoints(nextWeekPoints);
    setAttemptTimeMs(nextTime);
    setLastEarnText(
      `+${earned.points} Puan (${earned.seconds} sn${earned.streakBonus > 0 ? `, Seri +${earned.streakBonus}` : ""})`
    );

    const gradeAllowed = canEarnForGrade("Ortaokul").allowed;
    if (labMode === "infinite") {
      setLabInfSolved((c) => c + 1);
      recordArenaWin("middle_lab", labTier);
      playSuccessChime();
    } else {
      if (week <= 15 && !labSolved.includes(week)) {
        const nextLab = [...labSolved, week];
        setLabSolved(nextLab);
        persistMiddleProgress(circuitSolved, nextLab);
        if (nextLab.filter((id) => id <= 15).length >= 15) {
          markArenaUnlocked("middle_lab");
        }
      }
      const g = recordGamificationWin({
        points: earned.points,
        streak: nextStreak,
        difficulty: "basic",
        category: "Ortaokul",
      });
      if (g.leveledUp || g.newBadges.length > 0) {
        playLevelUpFanfare();
      } else {
        playSuccessChime();
      }
    }

    if (activeStudent && gradeAllowed) {
      saveBestWeeklyAttempt({
        student: activeStudent,
        week,
        attemptPoints: nextWeekPoints,
        completedCount: weekDone,
        totalTimeMs: nextTime,
      });
      setScoreRefresh((r) => r + 1);
    }
  };

  const runRobot = async () => {
    if (robotRunning || cmds.length === 0) return;
    const runId = ++robotRunIdRef.current;
    setRobotRunning(true);
    setRobotFeedback(null);
    let x = rTask.start.x;
    let y = rTask.start.y;
    let dir = 0; // right
    const dx = [1, 0, -1, 0];
    const dy = [0, 1, 0, -1];
    setRobotPos({ x, y, dir });

    for (let i = 0; i < cmds.length; i++) {
      if (robotRunIdRef.current !== runId) return;
      setActiveCmdIdx(i);
      await new Promise((res) => setTimeout(res, 420));
      if (robotRunIdRef.current !== runId) return;
      const c = cmds[i];
      if (c === "L") dir = (dir + 3) % 4;
      else if (c === "R") dir = (dir + 1) % 4;
      else {
        const nx = x + dx[dir];
        const ny = y + dy[dir];
        if (nx < 0 || ny < 0 || nx >= rTask.gridSize || ny >= rTask.gridSize) {
          setRobotPos({ x, y, dir });
          setRobotFeedback(`✗ ${i + 1}. komutta saha dışına çıktı! Yön okunu kontrol edip düzelt.`);
          setActiveCmdIdx(null);
          setRobotRunning(false);
          setStreak(0);
          playWrongSoft();
          return;
        }
        if (rTask.obstacles.some((o) => o.x === nx && o.y === ny)) {
          setRobotPos({ x: nx, y: ny, dir });
          setRobotFeedback(`✗ ${i + 1}. komutta engele çarptı! Önce yönünü değiştir.`);
          setActiveCmdIdx(null);
          setRobotRunning(false);
          setStreak(0);
          playWrongSoft();
          return;
        }
        x = nx;
        y = ny;
      }
      setRobotPos({ x, y, dir });
    }

    if (robotRunIdRef.current !== runId) return;
    setActiveCmdIdx(null);
    setRobotRunning(false);
    if (x === rTask.goal.x && y === rTask.goal.y) {
      completeMission(rTask.id);
      setRobotFeedback("✓ Tebrikler! Robot adım adım hedefe ulaştı.");
    } else {
      setStreak(0);
      playWrongSoft();
      setRobotFeedback("Henüz hedef yıldıza ulaşmadı. Eksik komut ekle veya yönü kontrol et!");
    }
  };

  const svgLabel = (valText: string, singleOp: "≤" | "≥") => {
    if (sMission.stage === 1) return `${valText} (Eşik: ${singleOp} ${sMission.threshold})`;
    if (sMission.stage === 2) return `${valText} (${sMission.threshold}–${sMission.thresholdMax})`;
    return `${valText} • Kodu oku & çöz!`;
  };

  const sensorUnit =
    sMission.sensor === "distance"
      ? "cm"
      : sMission.sensor === "light"
        ? "lux"
        : sMission.sensor === "temp"
          ? "°C"
          : sMission.sensor === "soil"
            ? "%"
            : sMission.sensor === "gas"
              ? "ppm"
              : "dB";
  const sensorRange =
    sMission.sensor === "distance"
      ? { min: 5, max: 100 }
      : sMission.sensor === "light"
        ? { min: 0, max: 1000 }
        : sMission.sensor === "temp"
          ? { min: 10, max: 50 }
          : sMission.sensor === "soil"
            ? { min: 0, max: 100 }
            : sMission.sensor === "gas"
              ? { min: 50, max: 800 }
              : { min: 20, max: 110 };

  const condCpp =
    (sMission.compare === "band"
      ? `olcum >= ${sMission.threshold} && olcum <= ${sMission.thresholdMax}`
      : `olcum ${sMission.compare === "lte" ? "<=" : ">="} ${sMission.threshold}`) +
    (sMission.requireSwitch ? " && anahtar == HIGH" : "");
  const condPy =
    (sMission.compare === "band"
      ? `${sMission.threshold} <= olcum <= ${sMission.thresholdMax}`
      : `olcum ${sMission.compare === "lte" ? "<=" : ">="} ${sMission.threshold}`) +
    (sMission.requireSwitch ? " and anahtar == 1" : "");

  const codePreview =
    showCodeLang === "cpp"
      ? `int olcum = ${sensorVal}; // ${sensorUnit}\nif (${condCpp}) {\n  digitalWrite(CIKIS_PIN, HIGH);\n} else {\n  digitalWrite(CIKIS_PIN, LOW);\n}`
      : `olcum = ${sensorVal}  # ${sensorUnit}\nif ${condPy}:\n    cikis.on()\nelse:\n    cikis.off()`;

  const weekDoneCount = doneIds.filter((id) => id.includes(`-${week}-`)).length;

  const renderNextButton = (
    _currentMod: LabModule,
    isLastInMod: boolean,
    isCurrentDone: boolean,
    onNextInMod: () => void
  ) => {
    if (!isCurrentDone) {
      return (
        <span className="inline-flex items-center gap-1 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-800">
          <Lock className="h-3.5 w-3.5" />
          Önce bu görevi tamamla
        </span>
      );
    }
    if (!isLastInMod) {
      return (
        <button
          type="button"
          onClick={onNextInMod}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-sky-700"
        >
          Sonraki Görev <ArrowRight className="h-3.5 w-3.5" />
        </button>
      );
    }
    if (labMode === "infinite") {
      return (
        <button
          type="button"
          onClick={() => selectWeek(pickArenaWeekForTier(labTier, week), true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-violet-700"
        >
          Yeni Oyun <ArrowRight className="h-3.5 w-3.5" />
        </button>
      );
    }
    if (week < 15) {
      return (
        <button
          type="button"
          onClick={() => selectWeek(week + 1)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-700"
        >
          {week + 1}. Aşamaya Geç <ArrowRight className="h-3.5 w-3.5" />
        </button>
      );
    }
    return (
      <button
        type="button"
        onClick={() => {
          markArenaUnlocked("middle_lab");
          setLabMode("infinite");
          selectWeek(pickArenaWeekForTier(labTier, week), true);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-indigo-700"
      >
        Seviye Arenası&apos;na Geç <ArrowRight className="h-3.5 w-3.5" />
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 space-y-5">
      <GradeMismatchBanner pageGrade="Ortaokul" />
      {/* Open Borderless 2-Column Hero matching Homepage & Weekly Plan */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
              <Cpu className="h-3.5 w-3.5 text-emerald-600" />
              10–14 Yaş • Ortaokul • 9 İnteraktif Modül
            </span>
            <span className="inline-flex items-center rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-emerald-300">
              {tierMeta.label}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            Ortaokul <span className="text-emerald-600">Dijital Laboratuvarı</span>
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-600">
            Her modülde 15 aşamalı <strong className="text-slate-900">Temel Parkur</strong> ve 4 zorluklu <strong className="text-slate-900">Seviye Arenası</strong> ile sensör, mantık devresi, Arduino/Python ve robotik deneyleri.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 10 Modül &amp; Oyun
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" /> 15 Temel + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" /> Video Dersler &amp; Lab
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_30px_rgba(15,41,66,0.1)]">
            <img
              src="/images/level-middle.jpg"
              alt="Ortaokul Dijital Laboratuvarı"
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Unified K-12 Standard 3-Tab Navigation Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,41,66,0.05)] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHubView("cards")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "cards" || hubView === "circuit"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Oyunlar &amp; Modüller (10)
          </button>
          <button
            type="button"
            onClick={() => setHubView("videos")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "videos"
                ? "bg-rose-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Film className="h-4 w-4" />
            Video Dersler
          </button>
          <button
            type="button"
            onClick={() => setHubView("lab")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              hubView === "lab"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Laboratuvar Parkuru
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
          <Star className="h-4 w-4 fill-emerald-500 text-emerald-600" />
          {points} Lab Puanı
        </div>
      </div>

      {/* View 1: Standard K-12 Card Grid */}
      {hubView === "cards" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => setHubView("circuit")}
            className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                  <Wrench className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                  {Math.min(15, circuitSolved.filter((id) => id <= 15).length)} / 15
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-emerald-700">
                Devre Tamircisi
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Arduino UNO devresindeki ters LED, eksik direnç ve kopuk kablo arızalarını bul!
              </p>
            </div>
            <div className="mt-4 space-y-2.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${Math.round((Math.min(15, circuitSolved.filter((id) => id <= 15).length) / 15) * 100)}%` }}
                />
              </div>
              <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-emerald-600 transition">
                <Play className="h-3.5 w-3.5 fill-white" />
                Oyunu Başlat
              </div>
            </div>
          </button>

          {MODULE_ORDER.map((m) => {
            const MIcon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMod(m.id);
                  setHubView("lab");
                }}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-700">
                      <MIcon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                      15 Temel + Arena
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-emerald-700">
                    {m.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {m.sub} — Seviyeli canlı deney ve uygulamalar.
                  </p>
                </div>
                <div className="mt-4">
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-emerald-600 transition">
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Modülü Başlat
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* View 2: Video Lessons */}
      {hubView === "videos" && (
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <GradeVideoPlayer grade="ortaokul" />
        </div>
      )}

      {/* View 3: Devre Tamircisi (with Back Button) */}
      {hubView === "circuit" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <button
              type="button"
              onClick={() => setHubView("cards")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              Tüm Modüllere Dön
            </button>
            <span className="text-sm font-extrabold text-slate-900">
              Devre Tamircisi ({Math.min(15, circuitSolved.filter((id) => id <= 15).length)} / 15)
            </span>
          </div>
          <CircuitRepairGame
            solvedIds={circuitSolved}
            onSolve={(id) =>
              setCircuitSolved((prev) => {
                if (prev.includes(id)) return prev;
                const next = [...prev, id];
                persistMiddleProgress(next, labSolved);
                recordGamificationWin({ points: 0, streak: 1, difficulty: "basic", category: "Ortaokul" });
                return next;
              })
            }
          />
        </div>
      )}

      {/* View 4: Temel Parkur + Seviye Arenası Lab Workspace */}
      {hubView === "lab" && (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
        <button
          type="button"
          onClick={() => setHubView("cards")}
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Tüm Modüllere Dön
        </button>
        <span className="text-xs font-extrabold text-emerald-700">
          {labMode === "infinite"
            ? `Seviye Arenası • ${labTier === "kolay" ? "Kolay" : labTier === "orta" ? "Orta" : labTier === "zor" ? "Zor" : "Ultra Zor"}`
            : `Temel Parkur • ${week}. Aşama`}
        </span>
      </div>

      {/* Temel Parkur (15 Aşama) + Seviye Arenası */}
      <InfiniteModeBar
        gameKey="middle_lab"
        returnPath="/ortaokul?game=lab&arena=1"
        mode={labMode}
        onModeChange={(m) => {
          setLabMode(m);
          if (m === "infinite") {
            selectWeek(pickArenaWeekForTier(labTier, week), true);
          } else {
            const firstUnsolved = Array.from({ length: 15 }, (_, i) => i + 1).find((w) => !labSolved.includes(w)) ?? 15;
            selectWeek(firstUnsolved);
          }
        }}
        tier={labTier}
        onTierChange={(t) => {
          setLabTier(t);
          selectWeek(pickArenaWeekForTier(t, week), true);
        }}
        basicDoneCount={labSolved.filter((id) => id <= 15).length}
        basicTotal={15}
        infiniteSolvedCount={labInfSolved}
      />

      {labMode === "basic" ? (
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: 15 }, (_, i) => i + 1).map((w) => {
            const maxUnlockedWeek = Math.min(15, labSolved.filter((id) => id <= 15).length + 1);
            const locked = w > maxUnlockedWeek;
            const done = labSolved.includes(w);
            const active = w === week;
            return (
              <button
                key={w}
                disabled={locked}
                onClick={() => !locked && selectWeek(w)}
                className={`flex shrink-0 flex-col items-center rounded-xl border px-3 py-1.5 text-[11px] font-bold transition ${
                  locked
                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-60"
                    : active
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : done
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{locked ? "🔒" : done ? "✓" : ""} {w}. Aşama</span>
              </button>
            );
          })}
        </div>
      </div>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50/70 px-4 py-2.5 text-xs font-extrabold text-violet-900">
          <span>⚔️ Seviye Arenası • {labTier.toUpperCase()} Görev Seti (Modül #{week})</span>
          <button
            type="button"
            onClick={() => selectWeek(pickArenaWeekForTier(labTier, week), true)}
            className="rounded-xl bg-violet-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-violet-700"
          >
            Yeni Oyun
          </button>
        </div>
      )}

      {/* 5-Zone Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Module Rail (6 modules) */}
        <aside className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-2">
          {MODULE_ORDER.map((item) => {
            const Icon = item.icon;
            const active = mod === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setMod(item.id)}
                className={`flex w-full items-center gap-2.5 rounded-2xl border-2 p-3 text-left transition ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white shadow-md"
                    : "border-slate-200 bg-white text-slate-800 hover:border-indigo-300"
                }`}
              >
                <div className={`flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${item.color}`}>
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-extrabold">{item.title}</p>
                  <p className={`truncate text-[10px] sm:text-[11px] ${active ? "text-slate-300" : "text-slate-500"}`}>{item.sub}</p>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Center Interactive Canvas (Lesson Gate FIRST, then Activity!) */}
        <main className="lg:col-span-6 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm flex flex-col justify-between space-y-5">
          {!startedMods[mod] ? (() => {
            const ml = ORTAOKUL_LESSONS[mod];
            return (
              <div className="space-y-5 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-700">
                    <BookOpen className="h-3.5 w-3.5" />
                    Önce Öğren • {labMode === "infinite" ? "Seviye Arenası" : `${week}. Aşama`}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      unlockMobileAudio();
                      speakTr(`${ml.title}. ${ml.summary}`);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100"
                  >
                    <Volume2 className="h-3.5 w-3.5" /> Sesli Dinle
                  </button>
                </div>

                <div className="flex items-center justify-center rounded-2xl bg-slate-950 p-5 text-2xl sm:text-3xl font-mono font-extrabold text-cyan-300">
                  {ml.visual}
                </div>

                <div className="space-y-2">
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{ml.title}</h2>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{ml.summary}</p>
                </div>

                {ml.code && (
                  <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-4 text-xs sm:text-sm font-mono text-emerald-300">
                    {ml.code.join("\n")}
                  </pre>
                )}

                <ul className="space-y-2 text-sm text-slate-700">
                  {ml.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-800">
                  İpucu: {ml.tip}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setStartedMods((prev) => ({ ...prev, [mod]: true }));
                    taskStartRef.current = Date.now();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 py-4 text-base font-extrabold text-white shadow-lg shadow-emerald-500/25 hover:brightness-105 active:scale-95 transition"
                >
                  <Sparkles className="h-5 w-5" />
                  Anladım, Etkinliğe Başla
                  <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            );
          })() : (<>
          {/* 1. SENSOR ACADEMY */}
          {mod === "sensor" && (
            <>
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      {sMission.sensor === "distance" && <Gauge className="h-5 w-5 text-cyan-600" />}
                      {sMission.sensor === "light" && <Sun className="h-5 w-5 text-amber-500" />}
                      {sMission.sensor === "temp" && <Thermometer className="h-5 w-5 text-rose-500" />}
                      {sMission.sensor === "soil" && <span className="text-lg">🌱</span>}
                      {sMission.sensor === "gas" && <span className="text-lg">🚨</span>}
                      {sMission.sensor === "sound" && <span className="text-lg">🎤</span>}
                      {cleanMissionTitle(sMission.title)}
                    </h2>
                    <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-[10px] font-extrabold text-indigo-700">
                      {sensorIdx + 1}/{weekData.sensors.length} • {sMission.stage === 1 ? "Tek Eşik" : sMission.stage === 2 ? "Aralık" : "Çift Koşul"}
                    </span>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${sActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    {sActive ? "ÇIKIŞ: AKTİF (1)" : "ÇIKIŞ: KAPALI (0)"}
                  </span>
                </div>

                {sMission.sensor === "distance" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      <rect x="0" y="112" width="360" height="38" fill="#1E293B" />
                      <line x1="0" y1="130" x2="360" y2="130" stroke="#475569" strokeWidth="3" strokeDasharray="16 14" />
                      <g transform="translate(24, 58)">
                        <rect x="0" y="12" width="76" height="36" rx="10" fill="#0EA5E9" />
                        <rect x="14" y="0" width="42" height="18" rx="6" fill="#38BDF8" />
                        <circle cx="18" cy="52" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                        <circle cx="58" cy="52" r="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                        <circle cx="35" cy="-4" r="6" fill={sActive ? "#EF4444" : "#334155"} />
                        {sActive && <circle cx="35" cy="-4" r="14" fill="#EF4444" opacity="0.35" />}
                      </g>
                      {[1, 2, 3].map((r) => (
                        <path key={r} d={`M ${108 + r * 14} ${68 - r * 10} Q ${118 + r * 14} 88 ${108 + r * 14} ${108 + r * 10}`} fill="none" stroke={sActive ? "#F87171" : "#38BDF8"} strokeWidth="3" strokeLinecap="round" opacity={0.9 - r * 0.2} />
                      ))}
                      <g transform={`translate(${125 + (sensorVal / 100) * 185}, 24)`}>
                        <rect x="0" y="0" width="26" height="88" rx="4" fill={sActive ? "#EF4444" : "#64748B"} />
                        <rect x="4" y="12" width="18" height="10" fill="#FEF08A" />
                        <rect x="4" y="38" width="18" height="10" fill="#FEF08A" />
                        <rect x="4" y="64" width="18" height="10" fill="#FEF08A" />
                      </g>
                      <text x="180" y="24" textAnchor="middle" fill={sActive ? "#FCA5A5" : "#7DD3FC"} fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`${sensorVal} cm`, "≤")}
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "light" && (
                  <div className="rounded-2xl border-2 border-slate-200 overflow-hidden">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      <rect x="0" y="0" width="360" height="150" fill={sensorVal <= sMission.threshold ? "#0F172A" : sensorVal < 600 ? "#38BDF8" : "#0284C7"} />
                      <rect x="0" y="118" width="360" height="32" fill={sensorVal <= sMission.threshold ? "#1E293B" : "#15803D"} />
                      <circle cx="75" cy="46" r={sensorVal <= sMission.threshold ? 18 : 24} fill={sensorVal <= sMission.threshold ? "#E2E8F0" : "#FACC15"} />
                      <rect x="260" y="42" width="8" height="78" fill="#475569" />
                      <rect x="232" y="38" width="36" height="8" rx="4" fill="#64748B" />
                      {sActive && <polygon points="246,48 186,120 306,120" fill="#FEF08A" opacity="0.28" />}
                      <circle cx="246" cy="48" r="10" fill={sActive ? "#FACC15" : "#334155"} />
                      <text x="180" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`${sensorVal} lux`, "≤")}
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "temp" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      <rect x="74" y="22" width="22" height="86" rx="11" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
                      <rect x="79" y={28 + (1 - (sensorVal - 10) / 40) * 74} width="12" height={Math.max(8, ((sensorVal - 10) / 40) * 74)} rx="6" fill={sActive ? "#EF4444" : "#38BDF8"} />
                      <circle cx="85" cy="112" r="16" fill={sActive ? "#EF4444" : "#38BDF8"} />
                      <g transform="translate(245, 76)">
                        <circle cx="0" cy="0" r="42" fill="#1E293B" stroke={sActive ? "#38BDF8" : "#475569"} strokeWidth="4" />
                        <g>
                          {sActive && <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="0.7s" repeatCount="indefinite" />}
                          <ellipse cx="0" cy="-18" rx="9" ry="18" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="0" cy="18" rx="9" ry="18" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="-18" cy="0" rx="18" ry="9" fill={sActive ? "#38BDF8" : "#64748B"} />
                          <ellipse cx="18" cy="0" rx="18" ry="9" fill={sActive ? "#38BDF8" : "#64748B"} />
                        </g>
                        <circle cx="0" cy="0" r="7" fill="#0F172A" />
                      </g>
                      <text x="165" y="34" textAnchor="middle" fill={sActive ? "#FCA5A5" : "#7DD3FC"} fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`${sensorVal} °C`, "≥")}
                      </text>
                      <text x="245" y="138" textAnchor="middle" fill={sActive ? "#34D399" : "#94A3B8"} fontSize="12" fontWeight="700">
                        {sActive ? "FAN: ÇALIŞIYOR" : "FAN: BEKLEMEDE"}
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "soil" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      {/* Plant & pot */}
                      <rect x="132" y="88" width="96" height="46" rx="8" fill="#B45309" stroke="#F59E0B" strokeWidth="3" />
                      <rect x="122" y="80" width="116" height="14" rx="6" fill="#D97706" />
                      <line x1="180" y1="80" x2="180" y2="42" stroke="#22C55E" strokeWidth="6" strokeLinecap="round" />
                      <ellipse cx="160" cy="54" rx="20" ry="10" transform="rotate(-24 160 54)" fill={sActive ? "#4ADE80" : "#16A34A"} />
                      <ellipse cx="200" cy="48" rx="20" ry="10" transform="rotate(24 200 48)" fill={sActive ? "#4ADE80" : "#16A34A"} />
                      {/* Water drops when pump active */}
                      {sActive && (
                        <g>
                          <circle cx="96" cy="52" r="6" fill="#38BDF8" />
                          <circle cx="116" cy="64" r="5" fill="#38BDF8" />
                          <circle cx="136" cy="56" r="5" fill="#7DD3FC" />
                          <circle cx="232" cy="54" r="6" fill="#38BDF8" />
                          <circle cx="252" cy="68" r="5" fill="#38BDF8" />
                        </g>
                      )}
                      {/* Moisture bar */}
                      <rect x="34" y="34" width="24" height="96" rx="12" fill="#1E293B" stroke="#64748B" strokeWidth="2.5" />
                      <rect
                        x="38"
                        y={38 + (1 - sensorVal / 100) * 88}
                        width="16"
                        height={Math.max(6, (sensorVal / 100) * 88)}
                        rx="8"
                        fill={sActive ? "#38BDF8" : "#22C55E"}
                      />
                      <text x="180" y="22" textAnchor="middle" fill={sActive ? "#7DD3FC" : "#86EFAC"} fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`Nem: %${sensorVal}`, "≤")}
                      </text>
                      <text x="180" y="146" textAnchor="middle" fill={sActive ? "#38BDF8" : "#94A3B8"} fontSize="11" fontWeight="700">
                        {sActive ? "💧 SULAMA POMPASI: AÇIK" : "POMPA: KAPALI (Nem Yeterli)"}
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "gas" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      {/* Rising smoke puffs scaled by gas ppm */}
                      {[0, 1, 2, 3].map((i) => (
                        <circle
                          key={i}
                          cx={88 + i * 28}
                          cy={98 - i * 12}
                          r={10 + (sensorVal / 800) * 18}
                          fill={sActive ? "#FB923C" : "#64748B"}
                          opacity={0.22 + (sensorVal / 800) * 0.45}
                        />
                      ))}
                      {/* Alarm siren */}
                      <rect x="236" y="88" width="70" height="30" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
                      <path d="M250 88 A21 21 0 0 1 292 88 Z" fill={sActive ? "#EF4444" : "#334155"} />
                      {sActive && (
                        <circle cx="271" cy="74" r="30" fill="#EF4444" opacity="0.28" />
                      )}
                      <text x="180" y="24" textAnchor="middle" fill={sActive ? "#FCA5A5" : "#7DD3FC"} fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`Gaz: ${sensorVal} ppm`, "≥")}
                      </text>
                      <text x="271" y="136" textAnchor="middle" fill={sActive ? "#F87171" : "#94A3B8"} fontSize="11" fontWeight="700">
                        {sActive ? "🚨 ALARM AKTİF!" : "HAVA TEMİZ"}
                      </text>
                    </svg>
                  </div>
                )}

                {sMission.sensor === "sound" && (
                  <div className="rounded-2xl border-2 border-slate-200 bg-slate-950 p-4">
                    <svg viewBox="0 0 360 150" className="w-full h-48 sm:h-56">
                      {/* Equalizer bars */}
                      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                        const factor = Math.max(0.2, ((sensorVal - 20) / 90) * (0.55 + ((i * 3) % 5) * 0.14));
                        const h = Math.min(82, Math.max(12, factor * 82));
                        return (
                          <rect
                            key={i}
                            x={42 + i * 28}
                            y={114 - h}
                            width="18"
                            height={h}
                            rx="6"
                            fill={sActive ? "#FACC15" : "#38BDF8"}
                          />
                        );
                      })}
                      {/* Smart lamp */}
                      <circle cx="290" cy="76" r={sActive ? 34 : 26} fill={sActive ? "#FACC15" : "#1E293B"} opacity={sActive ? 0.3 : 1} />
                      <circle cx="290" cy="76" r="20" fill={sActive ? "#FACC15" : "#334155"} stroke={sActive ? "#FEF08A" : "#64748B"} strokeWidth="3" />
                      <text x="180" y="24" textAnchor="middle" fill={sActive ? "#FDE047" : "#7DD3FC"} fontSize="15" fontWeight="800" fontFamily="monospace">
                        {svgLabel(`Ses: ${sensorVal} dB`, "≥")}
                      </text>
                      <text x="290" y="130" textAnchor="middle" fill={sActive ? "#FDE047" : "#94A3B8"} fontSize="11" fontWeight="700">
                        {sActive ? "💡 LAMBA AÇIK" : "SESSİZ"}
                      </text>
                    </svg>
                  </div>
                )}

                <input type="range" min={sensorRange.min} max={sensorRange.max} value={sensorVal} onChange={(e) => { setSensorVal(Number(e.target.value)); setSensorFeedback(null); }} className="w-full accent-indigo-600" />

                {sMission.requireSwitch && (
                  <button
                    type="button"
                    onClick={() => { setSensorSwitch((v) => !v); setSensorFeedback(null); }}
                    className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                      sensorSwitch
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"
                    }`}
                  >
                    <span>⚡ {sMission.switchLabel}</span>
                    <span className={`rounded-full px-3 py-1 text-xs ${sensorSwitch ? "bg-emerald-600 text-white" : "bg-slate-300 text-slate-800"}`}>
                      {sensorSwitch ? "AÇIK (1)" : "KAPALI (0)"}
                    </span>
                  </button>
                )}

                <div className="rounded-2xl bg-slate-900 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400">
                      <Code2 className="h-3.5 w-3.5" /> Canlı Kod Karşılığı
                    </span>
                    <div className="flex gap-1">
                      <button onClick={() => setShowCodeLang("cpp")} className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${showCodeLang === "cpp" ? "bg-cyan-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}>Arduino C++</button>
                      <button onClick={() => setShowCodeLang("py")} className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${showCodeLang === "py" ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}>MicroPython</button>
                    </div>
                  </div>
                  <pre className="overflow-x-auto text-xs font-mono text-emerald-300 leading-relaxed">{codePreview}</pre>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { const p = Math.max(0, sensorIdx - 1); setSensorIdx(p); setSensorVal(weekData.sensors[p].initialVal); setSensorSwitch(false); setSensorFeedback(null); }} disabled={sensorIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                <button type="button" onClick={() => { if (sActive) { completeMission(sMission.id); setSensorFeedback("✓ Sensör eşiği başarıyla tetiklendi!"); } else { setStreak(0); playWrongSoft(); setSensorFeedback("Çıkış henüz aktif değil. İstenen aralığı ve varsa anahtarı kontrol et!"); } }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4" /> Doğrula</button>
                {renderNextButton("sensor", sensorIdx === weekData.sensors.length - 1, isMissionDone(sMission.id), () => { const n = sensorIdx + 1; setSensorIdx(n); setSensorVal(weekData.sensors[n].initialVal); setSensorSwitch(false); setSensorFeedback(null); })}
              </div>
            </>
          )}

          {/* 2. LOGIC CIRCUITS */}
          {mod === "logic" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{cleanMissionTitle(lMission.title)}</h2>
                  <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">{logicIdx + 1}/{weekData.logics.length}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(["AND", "OR", "XOR", "NAND", "NOR"] as GateType[]).map((g) => (
                    <button key={g} onClick={() => { setGate(g); setLogicFeedback(null); }} className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${gate === g ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300"}`}>
                      {GATE_TURKISH[g].label}
                    </button>
                  ))}
                </div>
                <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-indigo-900">
                  <strong>Günlük Hayat Örneği:</strong> {GATE_TURKISH[gate].analogy}
                </div>
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-950 p-4 sm:p-6 text-white">
                  <div className="space-y-3 shrink-0">
                    <button onClick={() => setInA((v) => !v)} className={`flex w-16 sm:w-20 items-center justify-center rounded-xl border-2 py-2.5 text-xs sm:text-sm font-extrabold ${inA ? "border-emerald-400 bg-emerald-500" : "border-slate-700 bg-slate-800 text-slate-400"}`}>A={inA ? 1 : 0}</button>
                    <button onClick={() => setInB((v) => !v)} className={`flex w-16 sm:w-20 items-center justify-center rounded-xl border-2 py-2.5 text-xs sm:text-sm font-extrabold ${inB ? "border-emerald-400 bg-emerald-500" : "border-slate-700 bg-slate-800 text-slate-400"}`}>B={inB ? 1 : 0}</button>
                  </div>
                  <div className="flex flex-1 items-center justify-center">
                    <svg viewBox="0 0 60 70" className="h-16 w-8 sm:w-12 shrink-0"><line x1="0" y1="20" x2="60" y2="20" stroke={inA ? "#34D399" : "#475569"} strokeWidth="4" /><line x1="0" y1="50" x2="60" y2="50" stroke={inB ? "#34D399" : "#475569"} strokeWidth="4" /></svg>
                    <LogicGateSymbol gate={gate} />
                    <svg viewBox="0 0 50 70" className="h-16 w-7 sm:w-10 shrink-0"><line x1="0" y1="35" x2="50" y2="35" stroke={logicOut ? "#FACC15" : "#475569"} strokeWidth="4" /></svg>
                  </div>
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-full border-4 transition-all ${logicOut ? "border-amber-200 bg-amber-400 text-slate-900 shadow-[0_0_32px_rgba(251,191,36,0.9)]" : "border-slate-700 bg-slate-800 text-slate-500"}`}><Zap className="h-7 w-7" /></div>
                    <span className="text-[11px] font-mono font-bold text-slate-300">ÇIKIŞ={logicOut ? 1 : 0}</span>
                  </div>
                </div>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-center text-xs">
                    <thead className="bg-slate-50 font-bold text-slate-600"><tr><th className="py-2">A</th><th className="py-2">B</th><th className="py-2">{gate} Çıkışı</th></tr></thead>
                    <tbody className="divide-y divide-slate-100 font-mono">
                      {([[false, false], [false, true], [true, false], [true, true]] as [boolean, boolean][]).map(([a, b]) => (
                        <tr key={`${a}-${b}`} className={a === inA && b === inB ? "bg-indigo-50 font-extrabold text-indigo-800" : ""}>
                          <td className="py-1.5">{a ? 1 : 0}</td><td className="py-1.5">{b ? 1 : 0}</td><td className="py-1.5">{evalGate(gate, a, b) ? 1 : 0}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setLogicIdx((i) => Math.max(0, i - 1)); setLogicFeedback(null); }} disabled={logicIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                <button type="button" onClick={() => { if (gate === lMission.targetGate) { completeMission(lMission.id); setLogicFeedback(`✓ Doğru kapı: ${gate}!`); } else { setStreak(0); playWrongSoft(); setLogicFeedback(`${gate} kapısı bu görevi sağlamıyor.`); } }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4" /> Kontrol Et</button>
                {renderNextButton("logic", logicIdx === weekData.logics.length - 1, isMissionDone(lMission.id), () => { setLogicIdx((i) => i + 1); setLogicFeedback(null); })}
              </div>
            </>
          )}

          {/* 3. BUG HUNTER */}
          {mod === "debug" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 mb-1">{dTask.lang}</span>
                    <h2 className="text-lg font-extrabold text-slate-900">{dTask.title}</h2>
                  </div>
                  <span className="text-xs font-bold text-slate-500">{debugIdx + 1}/{weekData.debugs.length}</span>
                </div>
                <p className="text-sm font-medium text-slate-600">{dTask.prompt}</p>
                <div className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-lg">
                  <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-2">
                    <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-500" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /></div>
                    <span className="text-[11px] font-mono text-slate-400">{dTask.lang}</span>
                  </div>
                  <div className="space-y-1 p-3 font-mono text-xs sm:text-sm">
                    {dTask.lines.map((line, i) => (
                      <button
                        key={`${i}-${line}`}
                        type="button"
                        onClick={() => {
                          if (pickedLine === dTask.bugLine) return;
                          setPickedLine(i);
                          if (i === dTask.bugLine) {
                            completeMission(dTask.id);
                          } else {
                            setStreak(0);
                            playWrongSoft();
                          }
                        }}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${pickedLine === i ? (i === dTask.bugLine ? "bg-emerald-600 text-white" : "bg-rose-600 text-white") : "text-slate-200 hover:bg-slate-800"}`}
                      >
                        <span className="w-5 text-slate-500 select-none">{i + 1}</span>
                        <span className="flex-1">{line}</span>
                      </button>
                    ))}
                  </div>
                </div>
                {pickedLine === dTask.bugLine && <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm text-emerald-900 space-y-1"><p className="font-extrabold">✓ Hatayı buldun!</p><p>Doğrusu: <code className="rounded bg-white px-1.5 py-0.5 font-bold">{dTask.fix}</code></p><p>{dTask.explain}</p></div>}
                {pickedLine !== null && pickedLine !== dTask.bugLine && <div className="rounded-2xl border border-rose-300 bg-rose-50 p-3 text-xs font-bold text-rose-800">✗ Bu satır doğru görünüyor. Başka satıra dokun!</div>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setDebugIdx((i) => Math.max(0, i - 1)); setPickedLine(null); }} disabled={debugIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                {renderNextButton("debug", debugIdx === weekData.debugs.length - 1, isMissionDone(dTask.id), () => { setDebugIdx((i) => i + 1); setPickedLine(null); })}
              </div>
            </>
          )}

          {/* 4. ROBOTIC SIMULATOR */}
          {mod === "robot" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{cleanMissionTitle(rTask.title)}</h2>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{robotIdx + 1}/{weekData.robots.length}</span>
                </div>
                <div
                  className="mx-auto grid max-w-xs gap-2 rounded-3xl border-2 border-slate-700 bg-slate-900 p-3.5 shadow-inner"
                  style={{ gridTemplateColumns: `repeat(${rTask.gridSize}, minmax(0, 1fr))` }}
                >
                  {Array.from({ length: rTask.gridSize * rTask.gridSize }, (_, idx) => {
                    const x = idx % rTask.gridSize;
                    const y = Math.floor(idx / rTask.gridSize);
                    const isObs = rTask.obstacles.some((o) => o.x === x && o.y === y);
                    const isGoal = rTask.goal.x === x && rTask.goal.y === y;
                    const cur = robotPos || { x: rTask.start.x, y: rTask.start.y, dir: 0 };
                    const isBot = cur.x === x && cur.y === y;
                    return (
                      <div
                        key={`${x}-${y}`}
                        className={`relative flex aspect-square items-center justify-center rounded-2xl p-1 transition-all duration-200 ${
                          isBot
                            ? "bg-sky-950/90 border-2 border-sky-400 shadow-[0_0_14px_rgba(56,189,248,0.35)]"
                            : isObs
                            ? "bg-slate-800/40 p-0.5"
                            : isGoal
                            ? "bg-amber-500/20 border-2 border-amber-400/80"
                            : "bg-slate-800/90 border border-slate-700/80"
                        }`}
                      >
                        {isBot ? (
                          <RobotSprite
                            heading={cur.dir as 0 | 1 | 2 | 3}
                            className="h-full w-full p-0.5"
                          />
                        ) : isGoal ? (
                          <GoldStarSprite className="h-4/5 w-4/5 animate-pulse" />
                        ) : isObs ? (
                          <WallSprite className="h-full w-full" />
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap justify-center gap-2">
                  <button disabled={robotRunning} onClick={() => setCmds((c) => [...c, "F"])} className="rounded-2xl border-b-4 border-sky-800 bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition">+ İleri Git</button>
                  <button disabled={robotRunning} onClick={() => setCmds((c) => [...c, "L"])} className="rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition">↺ Sola Dön</button>
                  <button disabled={robotRunning} onClick={() => setCmds((c) => [...c, "R"])} className="rounded-2xl border-b-4 border-violet-800 bg-violet-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-violet-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition">↻ Sağa Dön</button>
                  <button disabled={robotRunning} onClick={() => { setCmds([]); setRobotPos(null); setActiveCmdIdx(null); setRobotFeedback(null); }} className="rounded-2xl border-2 border-slate-200 border-b-4 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 active:translate-y-0.5 disabled:opacity-50 transition"><RotateCcw className="h-4 w-4" /></button>
                </div>
                <div className="min-h-[44px] flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5">
                  {cmds.length === 0 ? <span className="text-xs text-slate-400">Komut ekle... (Başlangıç yönü: Sağa ➡️)</span> : cmds.map((c, i) => (
                    <span key={`${c}-${i}`} className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${activeCmdIdx === i ? "bg-emerald-500 text-white scale-110 shadow" : "bg-slate-900 text-white"}`}>{i + 1}. {c === "F" ? "İleri" : c === "L" ? "Sol" : "Sağ"}</span>
                  ))}
                </div>
                {robotFeedback && <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">{robotFeedback}</p>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setRobotIdx((i) => Math.max(0, i - 1)); setCmds([]); setRobotPos(null); setRobotFeedback(null); }} disabled={robotIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                <button type="button" disabled={robotRunning || cmds.length === 0} onClick={runRobot} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"><Play className="h-3.5 w-3.5" /> Çalıştır</button>
                {renderNextButton("robot", robotIdx === weekData.robots.length - 1, isMissionDone(rTask.id), () => { setRobotIdx((i) => i + 1); setCmds([]); setRobotPos(null); setRobotFeedback(null); })}
              </div>
            </>
          )}

          {/* 5. ELECTRONICS LAB (Ohm Circuit + Seri/Paralel/Güç/Pil Ömrü Quiz) */}
          {mod === "electronics" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{cleanMissionTitle(eTask.title)}</h2>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                    {elecIdx + 1}/{weekData.electronics.length} • {eTask.kind === "ohm" ? `${eTask.voltage}V Kaynak` : "Devre Hesabı"}
                  </span>
                </div>

                {eTask.kind === "ohm" ? (
                  <>
                    <div className="rounded-2xl bg-slate-950 p-4 sm:p-5 text-white space-y-2">
                      <svg viewBox="0 0 360 120" className="w-full h-32 sm:h-36">
                        <path d="M 48 92 V 28 H 130" fill="none" stroke="#EF4444" strokeWidth="4" />
                        <path d="M 210 28 H 284 V 44" fill="none" stroke={ledStatus === "safe" ? "#34D399" : ledStatus === "burned" ? "#F87171" : "#64748B"} strokeWidth="4" />
                        <path d="M 284 82 V 92 H 48" fill="none" stroke="#38BDF8" strokeWidth="4" />
                        <rect x="24" y="42" width="48" height="50" rx="8" fill="#1E293B" stroke="#94A3B8" strokeWidth="3" />
                        <text x="48" y="68" textAnchor="middle" fill="#FACC15" fontSize="13" fontWeight="800" fontFamily="monospace">{eTask.voltage}V</text>
                        <text x="48" y="84" textAnchor="middle" fill="#94A3B8" fontSize="10" fontWeight="700">PIL</text>
                        <rect x="130" y="14" width="80" height="28" rx="6" fill="#D97706" stroke="#FDE68A" strokeWidth="2.5" />
                        <rect x="144" y="14" width="7" height="28" fill="#7C2D12" />
                        <rect x="160" y="14" width="7" height="28" fill="#EF4444" />
                        <rect x="176" y="14" width="7" height="28" fill="#FACC15" />
                        <text x="170" y="58" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="800" fontFamily="monospace">
                          {resistor >= 1000 ? `${resistor / 1000}kΩ` : `${resistor}Ω`}
                        </text>
                        <circle cx="284" cy="62" r="24" fill={ledStatus === "burned" ? "#7F1D1D" : ledStatus === "safe" ? "#34D399" : "#1E293B"} opacity={ledStatus === "safe" ? 0.35 : 0.9} />
                        <circle cx="284" cy="62" r="16" fill={ledStatus === "burned" ? "#EF4444" : ledStatus === "safe" ? "#10B981" : "#334155"} stroke={ledStatus === "safe" ? "#A7F3D0" : "#64748B"} strokeWidth="3" />
                        <text x="284" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="800">{ledStatus === "burned" ? "!" : "LED"}</text>
                      </svg>
                      <div className="text-center">
                        <p className="font-mono text-2xl font-extrabold text-cyan-300">{currentMa} mA</p>
                        <p className={`text-xs font-bold ${ledStatus === "burned" ? "text-rose-400" : ledStatus === "safe" ? "text-emerald-400" : "text-slate-400"}`}>
                          {ledStatus === "burned" ? "ÇOK YÜKSEK AKIM — LED YANDI!" : ledStatus === "safe" ? "MÜKEMMEL — GÜVENLİ PARLAKLIK" : "ÇOK DÜŞÜK AKIM — LED SÖNÜK"}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2">
                      {RESISTORS.map((r) => (
                        <button key={r} onClick={() => { setResistor(r); setElecFeedback(null); }} className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${resistor === r ? "border-amber-500 bg-amber-500 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-amber-300"}`}>
                          {r >= 1000 ? `${r / 1000} kΩ` : `${r} Ω`}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-slate-950 p-5 text-center space-y-2">
                      <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-mono font-bold text-amber-300">{eTask.formula}</span>
                      <p className="text-base font-bold text-white">{eTask.goal}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {(eTask.options || []).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            if (elecQuizPick === eTask.answer) return;
                            setElecQuizPick(opt);
                            if (opt === eTask.answer) {
                              completeMission(eTask.id);
                              setElecFeedback(`✓ Doğru! (${eTask.answer})`);
                            } else {
                              setStreak(0);
                              playWrongSoft();
                              setElecFeedback("✗ Tekrar hesapla!");
                            }
                          }}
                          className={`rounded-2xl border-2 py-3.5 text-sm font-extrabold transition ${
                            elecQuizPick === opt
                              ? opt === eTask.answer
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-rose-600 bg-rose-600 text-white"
                              : "border-slate-200 bg-white text-slate-900 hover:border-amber-400"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {elecFeedback && <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">{elecFeedback}</p>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setElecIdx((i) => Math.max(0, i - 1)); setResistor(47); setElecQuizPick(null); setElecFeedback(null); }} disabled={elecIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                {eTask.kind === "ohm" && (
                  <button type="button" onClick={() => { if (ledStatus === "safe") { completeMission(eTask.id); setElecFeedback(`✓ Doğru direnç (${resistor}Ω → ${currentMa} mA)!`); } else { setStreak(0); playWrongSoft(); setElecFeedback(`Akımı ${eTask.minMa}–${eTask.maxMa} mA aralığına getiren direnci seç!`); } }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white"><CheckCircle2 className="h-4 w-4" /> Test Et</button>
                )}
                {renderNextButton("electronics", elecIdx === weekData.electronics.length - 1, isMissionDone(eTask.id), () => { setElecIdx((i) => i + 1); setResistor(47); setElecQuizPick(null); setElecFeedback(null); })}
              </div>
            </>
          )}

          {/* 6. ALGO ARENA */}
          {mod === "algo" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{aTask.title}</h2>
                  <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-700">{algoIdx + 1}/{weekData.algos.length}</span>
                </div>
                <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs sm:text-sm text-emerald-300">{aTask.code.join("\n")}</pre>
                <p className="text-sm font-bold text-slate-800">{aTask.prompt}</p>
                <div className="grid grid-cols-2 gap-3">
                  {aTask.options.map((opt) => (
                    <button key={opt} type="button" onClick={() => { if (algoPick === aTask.answer) return; setAlgoPick(opt); if (opt === aTask.answer) { completeMission(aTask.id); } else { setStreak(0); playWrongSoft(); } }} className={`rounded-2xl border-2 py-3.5 text-base font-extrabold transition ${algoPick === opt ? (opt === aTask.answer ? "border-emerald-600 bg-emerald-600 text-white" : "border-rose-600 bg-rose-600 text-white") : "border-slate-200 bg-white text-slate-900 hover:border-purple-400"}`}>
                      {opt}
                    </button>
                  ))}
                </div>
                {algoPick === aTask.answer && <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">✓ Doğru! {aTask.explain}</div>}
                {algoPick !== null && algoPick !== aTask.answer && <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-bold text-rose-800">✗ Tekrar hesapla!</div>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setAlgoIdx((i) => Math.max(0, i - 1)); setAlgoPick(null); }} disabled={algoIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                {renderNextButton("algo", algoIdx === weekData.algos.length - 1, isMissionDone(aTask.id), () => { setAlgoIdx((i) => i + 1); setAlgoPick(null); })}
              </div>
            </>
          )}
          {/* 7. BINARY (0/1) CONVERTER */}
          {mod === "binary" && (
            <>
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold text-slate-900">{cleanMissionTitle(bTask.title)}</h2>
                <p className="text-sm font-bold text-slate-700">
                  Bit anahtarlarını açıp kapatarak toplamda <span className="rounded-lg bg-blue-100 px-2 py-0.5 text-blue-800">{bTask.target}</span> sayısını oluştur!
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5 rounded-2xl bg-slate-950 p-5">
                  {bTask.bits.map((val, i) => {
                    const on = Boolean(binState[i]);
                    return (
                      <button
                        key={`${val}-${i}`}
                        type="button"
                        onClick={() => {
                          const next = bTask.bits.map((_, idx) => Boolean(binState[idx]));
                          next[i] = !next[i];
                          setBinState(next);
                          const sum = bTask.bits.reduce((a, b, idx) => a + (next[idx] ? b : 0), 0);
                          if (sum === bTask.target) completeMission(bTask.id);
                        }}
                        className={`flex h-24 w-14 sm:w-16 flex-col items-center justify-center rounded-2xl border-2 font-mono font-extrabold transition ${
                          on
                            ? "border-amber-300 bg-amber-400 text-slate-900 shadow-[0_0_24px_rgba(251,191,36,0.6)]"
                            : "border-slate-700 bg-slate-800 text-slate-400"
                        }`}
                      >
                        <span className="text-2xl">{on ? "1" : "0"}</span>
                        <span className="text-xs">{val}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-center text-sm font-bold text-slate-700">
                  Toplam: <span className={`font-mono text-lg ${binSum === bTask.target ? "text-emerald-600" : "text-slate-900"}`}>{binSum}</span> / Hedef: <span className="font-mono text-lg text-indigo-600">{bTask.target}</span>
                </p>
              </div>
              <div className="flex justify-end pt-2 border-t border-slate-100">
                {renderNextButton("binary", true, isMissionDone(bTask.id), () => {})}
              </div>
            </>
          )}

          {/* 8. SERVO & PWM ANGLE LAB */}
          {mod === "servo" && (
            <>
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900">{cleanMissionTitle(svTask.title)}</h2>
                <div className="rounded-2xl bg-slate-950 p-4">
                  <svg viewBox="0 0 320 175" className="w-full h-44 sm:h-52">
                    {/* Protractor arc */}
                    <path d="M 60 135 A 100 100 0 0 1 260 135" fill="none" stroke="#334155" strokeWidth="6" strokeDasharray="6 6" />
                    {/* Target marker */}
                    <line
                      x1="160"
                      y1="135"
                      x2={160 - 96 * Math.cos((svTask.targetAngle * Math.PI) / 180)}
                      y2={135 - 96 * Math.sin((svTask.targetAngle * Math.PI) / 180)}
                      stroke="#FACC15"
                      strokeWidth="3"
                      strokeDasharray="6 5"
                    />
                    {/* Servo arm */}
                    <g transform={`translate(160,135) rotate(${svTask.targetAngle !== undefined ? servoAngle - 180 : 0})`}>
                      <rect x="0" y="-9" width="94" height="18" rx="9" fill={servoOk ? "#10B981" : "#38BDF8"} />
                    </g>
                    <circle cx="160" cy="135" r="18" fill="#1E293B" stroke="#94A3B8" strokeWidth="4" />
                    <text x="160" y="166" textAnchor="middle" fill={servoOk ? "#34D399" : "#7DD3FC"} fontSize="14" fontWeight="800" fontFamily="monospace">
                      motor.write({servoAngle});  (Hedef: {svTask.targetAngle}°)
                    </text>
                  </svg>
                </div>
                <input type="range" min={0} max={180} value={servoAngle} onChange={(e) => { setServoAngle(Number(e.target.value)); setServoFeedback(null); }} className="w-full accent-teal-600" />
                {servoFeedback && <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">{servoFeedback}</p>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { if (servoOk) { completeMission(svTask.id); setServoFeedback(`✓ Mükemmel! Servo kolu ${servoAngle}° konumunda.`); } else { setStreak(0); playWrongSoft(); setServoFeedback(`Henüz ${svTask.targetAngle}° değil (±${svTask.tolerance}° tolerans).`); } }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white"><CheckCircle2 className="h-4 w-4" /> Açıyı Doğrula</button>
                {renderNextButton("servo", true, isMissionDone(svTask.id), () => {})}
              </div>
            </>
          )}

          {/* 9. NETWORK & IOT SECURITY */}
          {mod === "iot" && (
            <>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-slate-900">{iTask.title}</h2>
                  <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-bold text-slate-700">{iotIdx + 1}/{weekData.iots.length}</span>
                </div>
                <p className="text-sm font-bold text-slate-800">{iTask.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {iTask.options.map((opt) => (
                    <button key={opt} type="button" onClick={() => { if (iotPick === iTask.answer) return; setIotPick(opt); if (opt === iTask.answer) { completeMission(iTask.id); } else { setStreak(0); playWrongSoft(); } }} className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${iotPick === opt ? (opt === iTask.answer ? "border-emerald-600 bg-emerald-600 text-white" : "border-rose-600 bg-rose-600 text-white") : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400"}`}>
                      {opt}
                    </button>
                  ))}
                </div>
                {iotPick === iTask.answer && <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-bold text-emerald-900">✓ Doğru! {iTask.explain}</div>}
                {iotPick !== null && iotPick !== iTask.answer && <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-bold text-rose-800">✗ Tekrar düşün!</div>}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <button type="button" onClick={() => { setIotIdx((i) => Math.max(0, i - 1)); setIotPick(null); }} disabled={iotIdx === 0} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Önceki</button>
                {renderNextButton("iot", iotIdx === weekData.iots.length - 1, isMissionDone(iTask.id), () => { setIotIdx((i) => i + 1); setIotPick(null); })}
              </div>
            </>
          )}
          </>)}
        </main>

        {/* Right Task & Hint Panel */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-bold text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" /> Aktif Görev ({labMode === "infinite" ? "Seviye Arenası" : `${week}. Aşama`})
              </div>
              <button
                type="button"
                onClick={() => setShowLessonModal(true)}
                className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-indigo-700"
              >
                <BookOpen className="h-3 w-3" /> Konuyu Öğren
              </button>
            </div>
            {lastEarnText && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-extrabold text-amber-900">
                ⚡ {lastEarnText}
                {!activeStudent && (
                  <Link href="/ogretmen-paneli?mode=student" className="ml-1.5 underline text-indigo-700">
                    Sıralamaya gir
                  </Link>
                )}
              </div>
            )}
            <h3 className="text-base font-extrabold text-slate-900">
              {cleanMissionTitle(mod === "sensor" ? sMission.title : mod === "logic" ? lMission.title : mod === "debug" ? dTask.title : mod === "robot" ? rTask.title : mod === "electronics" ? eTask.title : mod === "algo" ? aTask.title : mod === "binary" ? bTask.title : mod === "servo" ? svTask.title : iTask.title)}
            </h3>
            <p className="text-sm text-slate-600">
              {mod === "sensor" ? sMission.goal : mod === "logic" ? lMission.goal : mod === "debug" ? dTask.prompt : mod === "robot" ? "Komutları sırayla ekleyip robotu yıldıza ulaştır!" : mod === "electronics" ? eTask.goal : mod === "algo" ? aTask.prompt : mod === "binary" ? `${bTask.target} sayısını ikili kodla oluştur!` : mod === "servo" ? svTask.goal : iTask.prompt}
            </p>
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-900">
              <strong>İpucu:</strong>{" "}
              {mod === "sensor" ? sMission.hint : mod === "logic" ? lMission.hint : mod === "debug" ? "Operatör, noktalı virgül veya pin moduna dikkat et." : mod === "robot" ? rTask.hint : mod === "electronics" ? eTask.hint : mod === "algo" ? "Satırları tek tek takip et." : mod === "binary" ? bTask.hint : mod === "servo" ? svTask.hint : "Güvenli ve verimli seçeneği bul."}
            </div>
            {mod === "sensor" && sensorFeedback && <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">{sensorFeedback}</p>}
            {mod === "logic" && logicFeedback && <p className="rounded-xl bg-slate-100 p-3 text-xs font-bold text-slate-800">{logicFeedback}</p>}
          </div>
        </aside>
      </div>

      {/* Weekly Login Prompt + Leaderboard (Kahoot-style competition for Ortaokul) */}
      {!activeStudent && weekDoneCount > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-3xl border-2 border-indigo-300 bg-gradient-to-r from-indigo-50 to-sky-50 p-5 shadow-sm">
          <div>
            <p className="text-base font-extrabold text-slate-900">
              Toplam Lab Puanın: {points.toLocaleString("tr-TR")} Puan!
            </p>
            <p className="text-xs sm:text-sm text-slate-600">
              Haftalık sıralamaya girmek ve öğretmeninin dereceni görmesi için giriş yap veya kayıt ol!
            </p>
          </div>
          <Link
            href="/ogretmen-paneli?mode=student"
            onClick={() => {
              try {
                localStorage.setItem(
                  "rk_pending_score_v1",
                  JSON.stringify({
                    week,
                    attemptPoints: points,
                    completedCount: weekDoneCount,
                    totalTimeMs: Math.max(1000, attemptTimeMs),
                  })
                );
              } catch {
                // ignore
              }
            }}
            className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700"
          >
            Listeye Girmek İçin Giriş Yap / Kayıt Ol
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      <WeeklyLeaderboard week={week} refreshKey={scoreRefresh} showCta />

      {/* Module Mini-Lesson / Hint Modal */}
      {showLessonModal && (() => {
        const ml = ORTAOKUL_LESSONS[mod];
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
            onClick={() => setShowLessonModal(false)}
          >
            <div
              className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 mb-1">
                    Ortaokul Mini Ders &amp; İpucu
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900">{ml.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-950 p-4 text-xl sm:text-2xl font-mono font-extrabold text-cyan-300">
                {ml.visual}
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{ml.summary}</p>

              {ml.code && (
                <pre className="overflow-x-auto rounded-2xl bg-slate-900 p-3.5 text-xs font-mono text-emerald-300">
                  {ml.code.join("\n")}
                </pre>
              )}

              <ul className="space-y-1.5 text-sm text-slate-700">
                {ml.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800">
                İpucu: {ml.tip}
              </p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    unlockMobileAudio();
                    speakTr(`${ml.title}. ${ml.summary}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-xs font-bold text-sky-700 hover:bg-sky-100"
                >
                  <Volume2 className="h-4 w-4" /> Sesli Dinle
                </button>
                <button
                  type="button"
                  onClick={() => setShowLessonModal(false)}
                  className="flex-1 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                >
                  Anladım, Göreve Dön
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      </>
      )}
    </div>
  );
}
