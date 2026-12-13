"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  BatteryCharging,
  Brain,
  Car,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  Download,
  Eraser,
  Eye,
  FileJson,
  Flag,
  Flame,
  Gamepad2,
  Gauge,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  Layers,
  MessageSquare,
  Play,
  Plus,
  Radio,
  RotateCcw,
  ShieldAlert,
  Sliders,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  Wand2,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  GameBotModule,
  MebRobotTwinModule,
  PhishingModule,
  SentimentModule,
} from "@/components/MultiAiModules";
import {
  AI_SCENARIOS,
  AiClassDef,
  AiSample,
  ClassPrediction,
  GRID_SIZE,
  ModelExamResult,
  TrainedAiModel,
  extractVectorFromCanvas,
  generateDemoSamplesForScenario,
  predictVector,
  runModelExam,
  trainMiniAiModel,
} from "@/lib/miniAiVision";
import {
  COMPETITION_BUDGET_TL,
  COMPETITION_MAX_WEIGHT_G,
  HARDWARE_OPTIONS,
  TRACK_MODES,
  TrackMode,
  TrackRaceReport,
  buildHardwareAwareCode,
  buildModelJsonExport,
  computeVehicleStats,
  runCompetitionTrack,
} from "@/lib/autonomousComp";

const CANVAS_RES = 220;

function playTone(
  enabled: boolean,
  freq: number,
  duration = 0.09,
  type: OscillatorType = "sine"
) {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio context restrictions
  }
}

interface DrawCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  strokeColor?: string;
  onStrokeEnd?: () => void;
  placeholder?: string;
  clearSignal?: number;
  disabled?: boolean;
}

function DrawCanvas({
  canvasRef,
  strokeColor = "#ffffff",
  onStrokeEnd,
  placeholder,
  clearSignal,
  disabled = false,
}: DrawCanvasProps) {
  const isDrawingRef = useRef(false);
  const [hasStroke, setHasStroke] = useState(false);

  useEffect(() => {
    setHasStroke(false);
  }, [clearSignal]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    setHasStroke(true);

    const { x, y } = getPos(e);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled || !isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    onStrokeEnd?.();
  };

  return (
    <div
      className={`relative aspect-square w-full max-w-[240px] mx-auto rounded-2xl border-2 overflow-hidden transition ${
        disabled
          ? "border-slate-800 bg-slate-950/50 opacity-60"
          : "border-slate-700 bg-slate-950 shadow-inner"
      }`}
    >
      {/* Subtle helper grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            "linear-gradient(to right, #475569 1px, transparent 1px), linear-gradient(to bottom, #475569 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <canvas
        ref={canvasRef}
        width={CANVAS_RES}
        height={CANVAS_RES}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        className={`relative z-10 h-full w-full touch-none block ${
          disabled ? "cursor-not-allowed" : "cursor-crosshair"
        }`}
      />
      {!hasStroke && placeholder && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4 text-center text-xs font-medium text-slate-400">
          {placeholder}
        </div>
      )}
    </div>
  );
}

function PixelHeatmap({
  vector,
  accentHex,
  label,
}: {
  vector: number[] | null;
  accentHex: string;
  label: string;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-[11px] font-semibold text-slate-400">{label}</span>
      <div
        className="grid gap-[1px] rounded-xl border border-slate-700 bg-slate-900 p-1.5"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
          width: "128px",
          height: "128px",
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
          const val = vector ? vector[idx] ?? 0 : 0;
          return (
            <div
              key={idx}
              className="rounded-[1px]"
              style={{
                backgroundColor:
                  val > 0.04 ? accentHex : "rgba(30, 41, 59, 0.7)",
                opacity: val > 0.04 ? Math.max(0.18, val) : 1,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function AiVisionStudio() {
  const [scenarioId, setScenarioId] = useState<string>(AI_SCENARIOS[1].id);
  const [classes, setClasses] = useState<AiClassDef[]>(AI_SCENARIOS[1].classes);
  const [activeClassId, setActiveClassId] = useState<string>(
    AI_SCENARIOS[1].classes[0].id
  );
  const [samples, setSamples] = useState<AiSample[]>([]);

  const [algorithm, setAlgorithm] = useState<"hybrid-knn" | "centroid">(
    "hybrid-knn"
  );
  const [sensitivity, setSensitivity] = useState<number>(6);
  const [isTraining, setIsTraining] = useState(false);
  const [model, setModel] = useState<TrainedAiModel | null>(null);

  const [testVector, setTestVector] = useState<number[] | null>(null);
  const [predictions, setPredictions] = useState<ClassPrediction[]>([]);
  const [examResult, setExamResult] = useState<ModelExamResult | null>(null);
  const [totalXp, setTotalXp] = useState<number>(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [hubTab, setHubTab] = useState<
    "vision" | "game" | "phishing" | "sentiment" | "meb"
  >("vision");

  // Competition Garage & Track Race
  const [cpuId, setCpuId] = useState<string>("cpu-esp32");
  const [sensorId, setSensorId] = useState<string>("sen-ultra");
  const [powerId, setPowerId] = useState<string>("pwr-std");
  const [trackMode, setTrackMode] = useState<TrackMode>("day");
  const [isRacing, setIsRacing] = useState<boolean>(false);
  const [raceStep, setRaceStep] = useState<number>(0);
  const [raceReport, setRaceReport] = useState<TrackRaceReport | null>(null);
  const [speedPwm, setSpeedPwm] = useState<number>(190);
  const [safeDistanceCm, setSafeDistanceCm] = useState<number>(35);
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(65);
  const [showCodeEditor, setShowCodeEditor] = useState<boolean>(true);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);

  const downloadTextFile = (filename: string, content: string, mime = "text/plain") => {
    const blob = new Blob([content], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    playTone(soundEnabled, 700, 0.08, "sine");
  };

  const vehicleStats = useMemo(
    () => computeVehicleStats(cpuId, sensorId, powerId),
    [cpuId, sensorId, powerId]
  );

  const [trainClearSeq, setTrainClearSeq] = useState(0);
  const [testClearSeq, setTestClearSeq] = useState(0);

  const trainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const testCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeScenario = useMemo(
    () => AI_SCENARIOS.find((s) => s.id === scenarioId) ?? AI_SCENARIOS[0],
    [scenarioId]
  );

  const activeClass = useMemo(
    () => classes.find((c) => c.id === activeClassId) ?? classes[0],
    [classes, activeClassId]
  );

  const clearCanvas = (
    ref: React.RefObject<HTMLCanvasElement | null>,
    kind: "train" | "test"
  ) => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    if (kind === "train") setTrainClearSeq((n) => n + 1);
    else setTestClearSeq((n) => n + 1);
  };

  const handleSelectScenario = (id: string) => {
    const next = AI_SCENARIOS.find((s) => s.id === id) ?? AI_SCENARIOS[0];
    setScenarioId(next.id);
    setClasses(next.classes.map((c) => ({ ...c })));
    setActiveClassId(next.classes[0].id);
    setSamples([]);
    setModel(null);
    setExamResult(null);
    setPredictions([]);
    setTestVector(null);
    setStatusMsg(null);
    clearCanvas(trainCanvasRef, "train");
    clearCanvas(testCanvasRef, "test");
  };

  const handleCaptureSample = () => {
    const canvas = trainCanvasRef.current;
    if (!canvas) return;
    const extracted = extractVectorFromCanvas(canvas);
    if (!extracted) {
      setStatusMsg("Önce çizim alanına bir şekil çizmelisin.");
      return;
    }

    const newSample: AiSample = {
      id: `s-${Date.now()}-${Math.random()}`,
      classId: activeClass.id,
      vector: extracted.vector,
      previewDataUrl: extracted.previewDataUrl,
    };

    setSamples((prev) => [...prev, newSample]);
    setModel(null);
    setExamResult(null);
    playTone(soundEnabled, 580, 0.08, "triangle");
    setStatusMsg(`"${activeClass.name}" sınıfına 1 örnek eklendi!`);
    clearCanvas(trainCanvasRef, "train");
  };

  const handleLoadDemoSamples = () => {
    const demo = generateDemoSamplesForScenario(scenarioId, classes);
    setSamples(demo);
    setModel(null);
    setExamResult(null);
    setPredictions([]);
    setTestVector(null);
    playTone(soundEnabled, 660, 0.1, "sine");
    setStatusMsg(
      `${demo.length} örnek veri yüklendi! Şimdi 2. adımdan "Modeli Eğit" butonuna bas.`
    );
  };

  const handleDeleteSample = (id: string) => {
    setSamples((prev) => prev.filter((s) => s.id !== id));
    setModel(null);
    setExamResult(null);
  };

  const readyClassesCount = useMemo(() => {
    return classes.filter(
      (c) => samples.filter((s) => s.classId === c.id).length >= 2
    ).length;
  }, [classes, samples]);

  const canTrain = readyClassesCount >= 2;

  const handleTrainModel = () => {
    if (!canTrain) {
      setStatusMsg("Eğitim için en az 2 sınıfa en az 2'şer örnek eklemelisin.");
      return;
    }
    setIsTraining(true);
    setStatusMsg(null);

    setTimeout(() => {
      const trained = trainMiniAiModel(samples, classes, algorithm, sensitivity);
      setModel(trained);
      setExamResult(null);
      setIsTraining(false);
      playTone(soundEnabled, 740, 0.12, "sine");
      setTimeout(() => playTone(soundEnabled, 980, 0.14, "sine"), 90);
      setStatusMsg(
        `Model ${trained.sampleCount} örnekle eğitildi! Şimdi 3. adımda çizim yapıp otonom aracı yönetebilirsin.`
      );
    }, 550);
  };

  const handleRunExam = () => {
    if (!model) return;
    const res = runModelExam(scenarioId, model, samples, classes);
    setExamResult(res);
    if (res.passed) {
      playTone(soundEnabled, 880, 0.12, "triangle");
      setTimeout(() => playTone(soundEnabled, 1175, 0.18, "triangle"), 110);
      if (res.xpEarned > 0) {
        setTotalXp((prev) => prev + res.xpEarned);
      }
    } else {
      playTone(soundEnabled, 260, 0.18, "sawtooth");
    }
  };

  const handleStartRace = () => {
    if (!model || isRacing) return;
    setIsRacing(true);
    setRaceStep(1);
    const report = runCompetitionTrack(
      scenarioId,
      model,
      samples,
      classes,
      vehicleStats,
      trackMode
    );
    setRaceReport(report);
    playTone(soundEnabled, 600, 0.08, "triangle");

    let step = 1;
    const timer = setInterval(() => {
      step++;
      if (step > report.totalCount) {
        clearInterval(timer);
        setIsRacing(false);
        if (report.won) {
          playTone(soundEnabled, 880, 0.12, "triangle");
          setTimeout(() => playTone(soundEnabled, 1175, 0.2, "triangle"), 120);
          setTotalXp((prev) => prev + report.xpEarned);
        } else {
          playTone(soundEnabled, 240, 0.2, "sawtooth");
          if (report.xpEarned > 0) {
            setTotalXp((prev) => prev + report.xpEarned);
          }
        }
      } else {
        setRaceStep(step);
        playTone(soundEnabled, 480 + step * 55, 0.06, "sine");
      }
    }, 450);
  };

  const runLivePrediction = useCallback(() => {
    if (!model) return;
    const canvas = testCanvasRef.current;
    if (!canvas) return;
    const extracted = extractVectorFromCanvas(canvas);
    if (!extracted) {
      setTestVector(null);
      setPredictions([]);
      return;
    }
    setTestVector(extracted.vector);
    const preds = predictVector(extracted.vector, samples, classes, model);
    setPredictions(preds);
    playTone(soundEnabled, 520, 0.06, "sine");
  }, [model, samples, classes, soundEnabled]);

  useEffect(() => {
    if (model && testVector) {
      setPredictions(predictVector(testVector, samples, classes, model));
    }
  }, [model, samples, classes, testVector]);

  const topPred = predictions[0] ?? null;

  // Dynamic step guidance
  const currentStep = !canTrain ? 1 : !model ? 2 : 3;
  const nextActionText =
    currentStep === 1
      ? 'Her sınıf için en az 2 örnek çiz (veya sağ üstten "Hızlı Demo Verisi Yükle" butonuna bas).'
      : currentStep === 2
      ? 'Veriler hazır! Ortadaki "Modeli Eğit" butonuna basarak yapay zekâyı eğit.'
      : !topPred
      ? 'Model hazır! 3. adımdaki mavi kutuya bir işaret çiz ve aşağıdaki otonom aracın tepkisini izle!'
      : 'Harika! Farklı şekiller çizerek aracın tepkisini test edebilir veya "Modeli Sınava Sok" diyebilirsin.';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <style>{`
        @keyframes roadScroll {
          0% { transform: translateY(-48px); }
          100% { transform: translateY(0px); }
        }
        .animate-road-fast {
          animation: roadScroll 0.45s linear infinite;
        }
        .animate-road-slow {
          animation: roadScroll 0.9s linear infinite;
        }
      `}</style>

      {/* Top Preview Banner */}
      <div className="border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/25">
              <Brain className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  Canlı Yapay Zekâ &amp; Otonom Araç Stüdyosu
                </h1>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  Gizli Önizleme
                </span>
                {totalXp > 0 && (
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-300">
                    {totalXp} XP
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Kendi görüntü işleme modelini eğit, otonom aracı komutlarınla yönet ve gizli sınava gir.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800 transition"
            >
              <HelpCircle className="h-4 w-4 text-sky-400" />
              Nasıl Çalışır?
            </button>
            <button
              onClick={() => setSoundEnabled((v) => !v)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-800 transition"
              title={soundEnabled ? "Sesi Kapat" : "Sesi Aç"}
            >
              {soundEnabled ? (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-500" />
              )}
            </button>
            <button
              onClick={handleLoadDemoSamples}
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/50 bg-violet-600/25 px-3.5 py-2 text-xs font-extrabold text-violet-100 hover:bg-violet-600/40 transition shadow-lg shadow-violet-500/10"
            >
              <Wand2 className="h-4 w-4 text-violet-300" />
              Hızlı Demo Verisi Yükle
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-5 space-y-5">
        {/* 6-Domain Hub Switcher */}
        <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-800 bg-slate-900/90 p-2">
          {[
            { id: "vision", label: "Otonom Araç (TEKNOFEST)", icon: Car, badge: "Görüntü AI" },
            { id: "game", label: "Oyun Botu Eğit", icon: Gamepad2, badge: "Oyun AI" },
            { id: "phishing", label: "Siber Phishing AI", icon: ShieldAlert, badge: "Siber" },
            { id: "sentiment", label: "Türkçe Duygu AI", icon: MessageSquare, badge: "NLP" },
            { id: "meb", label: "MEB / Kodelig Robot İkizi", icon: Trophy, badge: "Yarışma" },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = hubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setHubTab(tab.id as typeof hubTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                  active
                    ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-600/20"
                    : "bg-slate-950/70 text-slate-300 border border-slate-800 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{tab.label}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        {hubTab === "game" && <GameBotModule />}
        {hubTab === "phishing" && <PhishingModule />}
        {hubTab === "sentiment" && <SentimentModule />}
        {hubTab === "meb" && <MebRobotTwinModule />}

        {hubTab === "vision" && (
          <>
        {/* Quick Visual Guide */}
        {showGuide && (
          <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 p-4">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-300">
                3 Adımda Nasıl Kullanılır?
              </span>
              <button
                onClick={() => setShowGuide(false)}
                className="text-[11px] font-bold text-slate-400 hover:text-white"
              >
                Gizle ✕
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-start gap-2.5 rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[11px] font-extrabold text-white">
                  1
                </span>
                <div>
                  <div className="font-bold text-white">Örnek Çiz (Öğret)</div>
                  <p className="text-slate-400 mt-0.5">
                    Sınıfları seçip örnek şekiller çiz veya{" "}
                    <strong className="text-violet-300">Hızlı Demo</strong> ile otomatik yükle.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-extrabold text-white">
                  2
                </span>
                <div>
                  <div className="font-bold text-white">Modeli Eğit</div>
                  <p className="text-slate-400 mt-0.5">
                    Tek tıkla çizimlerini 16×16 piksel matematiğine çevirip yapay zekâyı eğit.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-extrabold text-white">
                  3
                </span>
                <div>
                  <div className="font-bold text-white">Aracı Sür &amp; Sınava Gir</div>
                  <p className="text-slate-400 mt-0.5">
                    Yeni şekil çizince otonom araç tepki verir! Sonra modelini gizli sınava sok.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Next-Action Guidance Banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/30 bg-sky-950/25 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-2.5 w-2.5 rounded-full bg-sky-400 animate-ping" />
            <span className="text-xs font-extrabold text-sky-200">
              Şimdi Ne Yapmalısın?
            </span>
            <span className="text-xs text-slate-200">{nextActionText}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold">
            {[
              { n: 1, label: "Veri" },
              { n: 2, label: "Eğit" },
              { n: 3, label: "Sür & Sınav" },
            ].map((st) => {
              const done = currentStep > st.n || (st.n === 3 && Boolean(topPred));
              const active = currentStep === st.n;
              return (
                <span
                  key={st.n}
                  className={`rounded-lg px-2 py-0.5 border ${
                    done
                      ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300"
                      : active
                      ? "border-sky-400 bg-sky-500/20 text-white"
                      : "border-slate-800 bg-slate-900 text-slate-500"
                  }`}
                >
                  {done ? "✓ " : `${st.n}. `}
                  {st.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Scenario Picker */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {AI_SCENARIOS.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                onClick={() => handleSelectScenario(sc.id)}
                className={`text-left rounded-2xl border p-3.5 transition ${
                  active
                    ? "border-violet-500 bg-violet-950/40 shadow-lg shadow-violet-500/15"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-sm font-bold text-white">{sc.title}</span>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                    {sc.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-400 line-clamp-2">
                  {sc.description}
                </p>
              </button>
            );
          })}
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-950/40 px-4 py-2.5 text-xs font-semibold text-indigo-200">
            <Sparkles className="h-4 w-4 text-indigo-400 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}

        {/* GARAGE: HARDWARE & SENSOR BUILDER */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-amber-400" />
              <div>
                <h2 className="text-sm font-extrabold text-white">
                  Yarışma Garajı: Otonom Aracını Topla
                </h2>
                <p className="text-[11px] text-slate-400">
                  Bütçe (12.000 TL) ve ağırlık (4.500g) sınırını aşmadan en iyi işlemci, sensör ve bataryayı seç.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
              <span
                className={`rounded-lg border px-2.5 py-1 ${
                  vehicleStats.overBudget
                    ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                    : "border-slate-700 bg-slate-950 text-slate-200"
                }`}
              >
                Bütçe: {vehicleStats.totalCostTl.toLocaleString("tr-TR")} /{" "}
                {COMPETITION_BUDGET_TL.toLocaleString("tr-TR")} TL
              </span>
              <span
                className={`rounded-lg border px-2.5 py-1 ${
                  vehicleStats.overWeight
                    ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
                    : "border-slate-700 bg-slate-950 text-slate-200"
                }`}
              >
                Ağırlık: {vehicleStats.totalWeightG} / {COMPETITION_MAX_WEIGHT_G} g
              </span>
              <span className="rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-sky-300">
                Fren Tepkisi: {vehicleStats.reactionMs} ms
              </span>
              <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                <BatteryCharging className="h-3.5 w-3.5" />
                {vehicleStats.batteryMinutes} dk
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(
              [
                { cat: "cpu", title: "1. İşlemci (Beyin)", selected: cpuId, setter: setCpuId },
                { cat: "sensor", title: "2. Sensör Paketi", selected: sensorId, setter: setSensorId },
                { cat: "power", title: "3. Batarya & Motor", selected: powerId, setter: setPowerId },
              ] as const
            ).map((group) => (
              <div
                key={group.cat}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 space-y-2"
              >
                <div className="text-xs font-extrabold text-slate-300">
                  {group.title}
                </div>
                <div className="space-y-1.5">
                  {HARDWARE_OPTIONS.filter((o) => o.category === group.cat).map(
                    (opt) => {
                      const active = group.selected === opt.id;
                      return (
                        <button
                          key={opt.id}
                          onClick={() => {
                            group.setter(opt.id);
                            setRaceReport(null);
                          }}
                          className={`w-full flex items-center gap-2.5 text-left rounded-xl border p-2 transition ${
                            active
                              ? "border-amber-400/70 bg-amber-500/10"
                              : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                          }`}
                        >
                          {/* Hardware SVG Illustration */}
                          <svg viewBox="0 0 56 40" className="h-9 w-12 shrink-0">
                            {opt.id.startsWith("cpu-") && (
                              <>
                                <rect
                                  x="4"
                                  y="6"
                                  width="48"
                                  height="28"
                                  rx="4"
                                  fill={
                                    opt.id === "cpu-jetson"
                                      ? "#15803d"
                                      : opt.id === "cpu-esp32"
                                      ? "#1e293b"
                                      : "#0284c7"
                                  }
                                  stroke="#cbd5e1"
                                  strokeWidth="1.2"
                                />
                                <rect
                                  x="16"
                                  y="12"
                                  width="20"
                                  height="16"
                                  rx="2"
                                  fill="#0f172a"
                                  stroke="#94a3b8"
                                />
                                {opt.id === "cpu-esp32" && (
                                  <circle cx="43" cy="20" r="5" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
                                )}
                              </>
                            )}
                            {opt.id === "sen-cam" && (
                              <>
                                <rect x="8" y="8" width="40" height="24" rx="4" fill="#334155" stroke="#94a3b8" strokeWidth="1.2" />
                                <circle cx="28" cy="20" r="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                                <circle cx="28" cy="20" r="3" fill="#7dd3fc" />
                              </>
                            )}
                            {opt.id === "sen-ultra" && (
                              <>
                                <rect x="4" y="8" width="48" height="24" rx="4" fill="#1d4ed8" stroke="#60a5fa" strokeWidth="1.2" />
                                <circle cx="18" cy="20" r="7" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                                <circle cx="38" cy="20" r="7" fill="#cbd5e1" stroke="#475569" strokeWidth="1.5" />
                              </>
                            )}
                            {opt.id === "sen-lidar" && (
                              <>
                                <circle cx="28" cy="20" r="15" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
                                <circle cx="28" cy="20" r="8" fill="#3b0764" stroke="#c084fc" strokeWidth="1.5" />
                                <line x1="28" y1="20" x2="42" y2="12" stroke="#f43f5e" strokeWidth="2" />
                              </>
                            )}
                            {opt.id.startsWith("pwr-") && (
                              <>
                                <rect
                                  x="6"
                                  y="10"
                                  width="40"
                                  height="20"
                                  rx="4"
                                  fill={opt.id === "pwr-pro" ? "#ea580c" : "#0ea5e9"}
                                  stroke="#fde047"
                                  strokeWidth="1.2"
                                />
                                <rect x="46" y="15" width="5" height="10" rx="1" fill="#f8fafc" />
                                <text x="26" y="23" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">
                                  LiPo
                                </text>
                              </>
                            )}
                          </svg>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1 text-xs font-bold text-white">
                              <span className="truncate">{opt.name}</span>
                              <span className="text-[10px] text-amber-300 shrink-0">
                                {opt.costTl} TL • {opt.weightG}g
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                              {opt.note}
                            </p>
                          </div>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main 3-Column Lab */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* STEP 1: DATA COLLECTION */}
          <div
            className={`lg:col-span-5 rounded-2xl border p-4 sm:p-5 space-y-4 transition ${
              currentStep === 1
                ? "border-violet-500/60 bg-slate-900/85 shadow-lg shadow-violet-500/10"
                : "border-slate-800 bg-slate-900/70"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-xs font-extrabold text-white">
                  1
                </span>
                <h2 className="text-sm font-extrabold text-white">
                  Veri Topla (Örnek Çiz)
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-400">
                Toplam: {samples.length} örnek
              </span>
            </div>

            {/* Class Selector */}
            <div className="grid grid-cols-3 gap-2">
              {classes.map((cls) => {
                const count = samples.filter((s) => s.classId === cls.id).length;
                const isSelected = cls.id === activeClassId;
                return (
                  <button
                    key={cls.id}
                    onClick={() => setActiveClassId(cls.id)}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      isSelected
                        ? "border-white/50 bg-slate-800 shadow"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cls.color }}
                      />
                      <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                        {count} adet
                      </span>
                    </div>
                    {activeScenario.id === "custom" ? (
                      <input
                        type="text"
                        value={cls.name}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => {
                          const val = e.target.value;
                          setClasses((prev) =>
                            prev.map((item) =>
                              item.id === cls.id ? { ...item, name: val } : item
                            )
                          );
                        }}
                        maxLength={16}
                        className="w-full rounded bg-slate-900 px-1.5 py-0.5 text-xs font-bold text-white border border-slate-700 focus:outline-none focus:border-violet-500"
                      />
                    ) : (
                      <div className="truncate text-xs font-bold text-white">
                        {cls.name}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Drawing Canvas */}
            <DrawCanvas
              canvasRef={trainCanvasRef}
              strokeColor={activeClass.color}
              clearSignal={trainClearSeq}
              placeholder={`${activeClass.name} için çiz: ${activeClass.hint}`}
            />

            <div className="flex gap-2">
              <button
                onClick={handleCaptureSample}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-violet-500 transition shadow-lg shadow-violet-600/20"
              >
                <Plus className="h-4 w-4" />
                &ldquo;{activeClass.name}&rdquo; Olarak Ekle
              </button>
              <button
                onClick={() => clearCanvas(trainCanvasRef, "train")}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-700 transition"
                title="Temizle"
              >
                <Eraser className="h-4 w-4" />
              </button>
            </div>

            {/* Captured Samples Gallery */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold">
                  {activeClass.name} Örnekleri
                </span>
                {samples.length > 0 && (
                  <button
                    onClick={() => {
                      setSamples([]);
                      setModel(null);
                      setExamResult(null);
                      setPredictions([]);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" />
                    Tümünü Sıfırla
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2 min-h-[52px] rounded-xl border border-slate-800 bg-slate-950/70 p-2">
                {samples.filter((s) => s.classId === activeClass.id).length ===
                0 ? (
                  <span className="m-auto text-[11px] text-slate-500">
                    Henüz örnek yok. En az 3–4 farklı çizim ekle.
                  </span>
                ) : (
                  samples
                    .filter((s) => s.classId === activeClass.id)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="group relative h-11 w-11 rounded-lg border border-slate-700 bg-slate-900 overflow-hidden"
                      >
                        <img
                          src={s.previewDataUrl}
                          alt="örnek"
                          className="h-full w-full object-contain"
                        />
                        <button
                          onClick={() => handleDeleteSample(s.id)}
                          className="absolute inset-0 hidden group-hover:flex items-center justify-center bg-rose-600/80 text-white text-xs font-bold"
                          title="Sil"
                        >
                          ×
                        </button>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>

          {/* STEP 2: MODEL TRAINING */}
          <div
            className={`lg:col-span-3 rounded-2xl border p-4 sm:p-5 flex flex-col justify-between space-y-4 transition ${
              currentStep === 2
                ? "border-indigo-500/70 bg-slate-900/85 shadow-lg shadow-indigo-500/15"
                : "border-slate-800 bg-slate-900/70"
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-xs font-extrabold text-white">
                  2
                </span>
                <h2 className="text-sm font-extrabold text-white">
                  Modeli Eğit
                </h2>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
                  <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                  Algoritma Seçimi
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setAlgorithm("hybrid-knn")}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      algorithm === "hybrid-knn"
                        ? "border-indigo-500 bg-indigo-950/50"
                        : "border-slate-800 bg-slate-950/60"
                    }`}
                  >
                    <div className="text-xs font-bold text-white">
                      Hibrit k-NN + Prototip
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Farklı el yazısı tarzlarını yüksek doğrulukla yakalar.
                    </div>
                  </button>
                  <button
                    onClick={() => setAlgorithm("centroid")}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      algorithm === "centroid"
                        ? "border-indigo-500 bg-indigo-950/50"
                        : "border-slate-800 bg-slate-950/60"
                    }`}
                  >
                    <div className="text-xs font-bold text-white">
                      Ortalama Prototip (Centroid)
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Her sınıfın tek bir ortalama şablonunu çıkarır.
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-slate-300">
                    <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                    Karar Keskinliği
                  </span>
                  <span className="font-mono font-bold text-indigo-300">
                    {sensitivity}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={sensitivity}
                  onChange={(e) => setSensitivity(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs space-y-1.5">
                <div className="flex justify-between text-slate-400">
                  <span>Hazır Sınıf:</span>
                  <span className="font-bold text-white">
                    {readyClassesCount} / {classes.length}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Özellik Boyutu:</span>
                  <span className="font-mono font-bold text-violet-300">
                    16×16 (256 piksel)
                  </span>
                </div>
                {model && (
                  <div className="flex justify-between text-emerald-400 pt-1 border-t border-slate-800">
                    <span className="font-semibold">Çapraz Doğruluk:</span>
                    <span className="font-extrabold">
                      %{model.crossValAccuracy}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              {isTraining && (
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                  <div className="h-full w-full animate-pulse bg-gradient-to-r from-violet-500 via-indigo-500 to-emerald-400" />
                </div>
              )}

              <button
                onClick={handleTrainModel}
                disabled={!canTrain || isTraining}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition ${
                  canTrain
                    ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white hover:from-indigo-500 hover:to-violet-500 shadow-lg shadow-indigo-600/25"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }`}
              >
                {model ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Modeli Yeniden Eğit
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    {isTraining ? "Eğitiliyor..." : "Modeli Eğit"}
                  </>
                )}
              </button>

              {model && (
                <button
                  onClick={handleRunExam}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-amber-500/25 transition"
                >
                  <GraduationCap className="h-4 w-4 text-amber-300" />
                  Modeli Sınava Sok (+150 XP)
                </button>
              )}
            </div>
          </div>

          {/* STEP 3: LIVE TEST & X-RAY */}
          <div
            className={`lg:col-span-4 rounded-2xl border p-4 sm:p-5 space-y-4 transition ${
              currentStep === 3
                ? "border-emerald-500/60 bg-slate-900/85 shadow-lg shadow-emerald-500/10"
                : "border-slate-800 bg-slate-900/70"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                  3
                </span>
                <h2 className="text-sm font-extrabold text-white">
                  Canlı Test &amp; Tahmin
                </h2>
              </div>
              {model && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                  <Flame className="h-3 w-3" />
                  Model Hazır
                </span>
              )}
            </div>

            <DrawCanvas
              canvasRef={testCanvasRef}
              strokeColor="#38bdf8"
              clearSignal={testClearSeq}
              onStrokeEnd={runLivePrediction}
              disabled={!model}
              placeholder={
                model
                  ? "Buraya bir şekil çiz, aşağıdaki otonom araç hemen tepki versin!"
                  : "Önce 2. adımda modeli eğitmelisin."
              }
            />

            <div className="flex gap-2">
              <button
                onClick={runLivePrediction}
                disabled={!model}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 transition"
              >
                <Eye className="h-4 w-4" />
                Tahmin Et
              </button>
              <button
                onClick={() => {
                  clearCanvas(testCanvasRef, "test");
                  setTestVector(null);
                  setPredictions([]);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-slate-700 transition"
              >
                <RotateCcw className="h-4 w-4" />
                Temizle
              </button>
            </div>

            {/* Prediction Bars */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              {topPred ? (
                <>
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                    <span className="text-xs text-slate-400">Tahmin:</span>
                    <span
                      className="text-sm font-extrabold"
                      style={{ color: topPred.color }}
                    >
                      {topPred.name} (%{topPred.probability})
                    </span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {predictions.map((p) => (
                      <div key={p.classId} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-200">{p.name}</span>
                          <span className="text-slate-300">
                            %{p.probability}
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${p.probability}%`,
                              backgroundColor: p.color,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-4 text-center text-xs text-slate-500">
                  Test alanına çizim yaptığında olasılıklar burada canlı görünecek.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* EXAM RESULT BANNER */}
        {examResult && (
          <div
            className={`rounded-2xl border p-4 sm:p-5 transition ${
              examResult.passed
                ? "border-emerald-500/40 bg-emerald-950/30"
                : "border-rose-500/40 bg-rose-950/30"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                {examResult.passed ? (
                  <Award className="h-6 w-6 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="h-6 w-6 text-rose-400 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-extrabold text-white">
                    {examResult.passed
                      ? `Sınav Geçildi! Skor: %${examResult.score} (+${examResult.xpEarned} XP)`
                      : `Sınav Barajının Altında: %${examResult.score} (Hedef: %78)`}
                  </div>
                  <p className="text-xs text-slate-300">{examResult.feedback}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="rounded-lg bg-slate-900/90 px-2.5 py-1 text-slate-200 border border-slate-700">
                  {examResult.correctTests} / {examResult.totalTests} Gizli Test Doğru
                </span>
                {totalXp > 0 && (
                  <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-amber-300 border border-amber-500/30">
                    Toplam: {totalXp} XP
                  </span>
                )}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {examResult.breakdown.map((b) => (
                <div
                  key={b.classId}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs"
                >
                  <span className="font-bold text-slate-200">{b.name}</span>
                  <span
                    className={`font-extrabold ${
                      b.accuracy >= 78 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {b.correct}/{b.total} (%{b.accuracy})
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LIVE AUTONOMOUS ROVER SIMULATOR */}
        {(() => {
          const cid = topPred?.classId ?? null;
          let commandLabel = "Komut Bekleniyor (Test Alanına Çiz)";
          let speedNum = 0;
          let laneOffset = 0; // -1 left, 0 center, +1 right
          let steerDeg = 0;
          let isStopped = !cid;
          let spinMode = false;

          if (cid) {
            if (scenarioId === "traffic") {
              if (cid === "c1") {
                commandLabel = "FREN YAPTI • DURDU";
                speedNum = 0;
                isStopped = true;
              } else if (cid === "c2") {
                commandLabel = "SAĞ ŞERİDE GEÇİYOR →";
                speedNum = 38;
                laneOffset = 1;
                steerDeg = 20;
                isStopped = false;
              } else {
                commandLabel = "← SOL ŞERİDE GEÇİYOR";
                speedNum = 38;
                laneOffset = -1;
                steerDeg = -20;
                isStopped = false;
              }
            } else if (scenarioId === "shapes") {
              if (cid === "c1") {
                commandLabel = "İLERİ HIZLANIYOR ▲";
                speedNum = 55;
                isStopped = false;
              } else if (cid === "c2") {
                commandLabel = "GÜVENLİ PARK ■";
                speedNum = 0;
                isStopped = true;
              } else {
                commandLabel = "360° KEŞİF MANEVRASI ●";
                speedNum = 22;
                spinMode = true;
                isStopped = false;
              }
            } else {
              if (cid === "c1") {
                commandLabel = "İLERİ HAREKET";
                speedNum = 34;
                isStopped = false;
              } else if (cid === "c2") {
                commandLabel = "SAĞA MANEVRA →";
                speedNum = 36;
                laneOffset = 1;
                steerDeg = 18;
                isStopped = false;
              } else {
                commandLabel = "DUR & BEKLE";
                speedNum = 0;
                isStopped = true;
              }
            }
          }

          const roadAnimClass = isStopped
            ? ""
            : speedNum >= 45
            ? "animate-road-fast"
            : "animate-road-slow";

          return (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Car className="h-5 w-5 text-sky-400" />
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      Otonom Araç Simülatörü (Yapay Zekâ Kontrollü)
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      3. adımda çizdiğin işareti aracın kamerası algılar ve otonom sürüşü günceller.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-lg px-3 py-1 font-extrabold border ${
                      isStopped
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    {commandLabel}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                {/* Animated 3-Lane Track */}
                <div className="md:col-span-8 relative h-52 overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
                  {/* Roadside telemetry grid */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "radial-gradient(#38bdf8 1px, transparent 1px)",
                      backgroundSize: "20px 20px",
                    }}
                  />

                  {/* Road Surface */}
                  <div className="relative h-full w-64 sm:w-80 border-x-4 border-amber-400/70 bg-slate-900 shadow-2xl flex justify-evenly overflow-hidden">
                    {/* Animated dashed lanes */}
                    <div
                      className={`h-[200%] w-[3px] -mt-12 ${roadAnimClass}`}
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, #94a3b8 0 24px, transparent 24px 48px)",
                      }}
                    />
                    <div
                      className={`h-[200%] w-[3px] -mt-12 ${roadAnimClass}`}
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, #94a3b8 0 24px, transparent 24px 48px)",
                      }}
                    />

                    {/* Autonomous Car + LIDAR Vision Cone */}
                    <div
                      className={`absolute bottom-5 transition-all duration-500 ease-out ${
                        spinMode ? "animate-spin" : ""
                      }`}
                      style={{
                        transform: `translateX(${laneOffset * 76}px) rotate(${steerDeg}deg)`,
                      }}
                    >
                      <div className="relative flex flex-col items-center">
                        {/* AI Vision Sensor Cone */}
                        <div
                          className="h-16 w-24 -mb-3 blur-[1px] transition-colors duration-300"
                          style={{
                            clipPath: "polygon(50% 100%, 5% 0%, 95% 0%)",
                            background: isStopped
                              ? "linear-gradient(to top, rgba(244,63,94,0.45), transparent)"
                              : "linear-gradient(to top, rgba(56,189,248,0.45), transparent)",
                          }}
                        />

                        {/* Car Chassis */}
                        <div
                          className="relative h-16 w-10 rounded-xl border-2 shadow-xl flex flex-col items-center justify-between p-1.5"
                          style={{
                            borderColor: topPred?.color ?? "#64748b",
                            backgroundColor: "#0f172a",
                          }}
                        >
                          <div className="h-3.5 w-7 rounded bg-sky-400/40 border border-sky-300/50" />
                          <div className="flex items-center gap-1">
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isStopped
                                  ? "bg-rose-400"
                                  : "bg-emerald-400 animate-ping"
                              }`}
                            />
                          </div>
                          {/* Brake lights */}
                          <div className="flex w-full justify-between px-0.5">
                            <span
                              className={`h-1.5 w-2.5 rounded-full ${
                                isStopped
                                  ? "bg-rose-500 shadow-[0_0_10px_#f43f5e]"
                                  : "bg-rose-950"
                              }`}
                            />
                            <span
                              className={`h-1.5 w-2.5 rounded-full ${
                                isStopped
                                  ? "bg-rose-500 shadow-[0_0_10px_#f43f5e]"
                                  : "bg-rose-950"
                              }`}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Vehicle Telemetry HUD */}
                <div className="md:col-span-4 rounded-2xl border border-slate-800 bg-slate-950/90 p-4 flex flex-col justify-between space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-300">
                      <Radio className="h-3.5 w-3.5 text-emerald-400" />
                      Araç Telemetrisi
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      CAN-BUS LIVE
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Gauge className="h-3 w-3 text-sky-400" />
                        Hız
                      </div>
                      <div className="mt-1 font-mono text-base font-extrabold text-white">
                        {speedNum} km/s
                      </div>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5">
                      <div className="flex items-center gap-1 text-[10px] text-slate-400">
                        <Compass className="h-3 w-3 text-violet-400" />
                        Direksiyon
                      </div>
                      <div className="mt-1 font-mono text-base font-extrabold text-white">
                        {steerDeg > 0 ? `+${steerDeg}°` : `${steerDeg}°`}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-xs">
                    <div className="text-[10px] text-slate-400 mb-0.5">
                      Kamera AI Algılaması
                    </div>
                    <div
                      className="font-extrabold truncate"
                      style={{ color: topPred?.color ?? "#94a3b8" }}
                    >
                      {topPred
                        ? `${topPred.name} (%${topPred.probability} güven)`
                        : "Henüz çizim yok"}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* 5-STATION COMPETITION TRACK TEST */}
        <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/40">
                <Flag className="h-5 w-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  TEKNOFEST 5 İstasyonlu Yarışma Parkuru (Donanım + AI Birlikte Test)
                </h3>
                <p className="text-[11px] text-slate-400">
                  Zorluk etabını seç, aracını canlı parkura çıkar; hata çıkarsa nedenini görüp düzelt ve modelini indir!
                </p>
              </div>
            </div>

            <button
              onClick={handleStartRace}
              disabled={!model || isRacing}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
                model && !isRacing
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:from-amber-400 hover:to-orange-400 shadow-lg shadow-amber-500/20"
                  : "bg-slate-800 text-slate-500 cursor-not-allowed"
              }`}
            >
              <Play className="h-4 w-4" />
              {isRacing
                ? `Parkur Sürüşü (${raceStep}/5)...`
                : `Yarışma Pistini Başlat (+${
                    TRACK_MODES.find((m) => m.id === trackMode)?.xpBonus ?? 250
                  } XP)`}
            </button>
          </div>

          {/* Track Difficulty Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {TRACK_MODES.map((m) => {
              const active = trackMode === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setTrackMode(m.id);
                    setRaceReport(null);
                  }}
                  className={`text-left rounded-xl border p-3 transition ${
                    active
                      ? "border-amber-400/70 bg-amber-500/15 shadow"
                      : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="text-xs font-extrabold text-white">
                      {m.label}
                    </span>
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                      +{m.xpBonus} XP
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">{m.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Animated SVG Race Circuit Visualization */}
          {(() => {
            const stationCoords = [
              { x: 110, y: 125 },
              { x: 280, y: 65 },
              { x: 455, y: 145 },
              { x: 635, y: 65 },
              { x: 795, y: 125 },
            ];
            const activeIdx = Math.max(0, Math.min(4, (raceStep || 1) - 1));
            const carPos = raceReport
              ? stationCoords[activeIdx]
              : { x: 45, y: 125 };

            return (
              <div className="relative rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden p-2">
                {trackMode !== "day" && (
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-indigo-950/40 via-transparent to-slate-950/50 z-10" />
                )}
                <svg
                  viewBox="0 0 900 210"
                  className="w-full h-44 sm:h-52 block"
                >
                  {/* Background Grid */}
                  <defs>
                    <pattern
                      id="trackGrid"
                      width="30"
                      height="30"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 30 0 L 0 0 0 30"
                        fill="none"
                        stroke="rgba(51,65,85,0.35)"
                        strokeWidth="1"
                      />
                    </pattern>
                  </defs>
                  <rect width="900" height="210" fill="url(#trackGrid)" />

                  {/* Winding Asphalt Track */}
                  <path
                    d="M 30 125 Q 110 125, 195 95 T 365 105 T 545 105 T 715 95 T 860 125"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="44"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 30 125 Q 110 125, 195 95 T 365 105 T 545 105 T 715 95 T 860 125"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="10 10"
                    opacity="0.7"
                  />

                  {/* 5 Station Nodes */}
                  {stationCoords.map((pt, idx) => {
                    const stepNum = idx + 1;
                    const cp = raceReport?.checkpoints[idx];
                    const revealed = cp && (!isRacing || stepNum <= raceStep);
                    const ringColor = !revealed
                      ? "#475569"
                      : cp.passed
                      ? "#10b981"
                      : "#f43f5e";

                    const signBadges = ["DUR (X)", "SAĞ →", "← SOL", "SAĞ →", "FREN"];
                    const signColors = ["#ef4444", "#3b82f6", "#f59e0b", "#3b82f6", "#ef4444"];

                    return (
                      <g key={stepNum}>
                        {/* Physical Road Sign Post above station */}
                        <line
                          x1={pt.x}
                          y1={pt.y - 20}
                          x2={pt.x}
                          y2={pt.y - 36}
                          stroke="#94a3b8"
                          strokeWidth="2"
                        />
                        <rect
                          x={pt.x - 24}
                          y={pt.y - 52}
                          width="48"
                          height="16"
                          rx="4"
                          fill="#0f172a"
                          stroke={signColors[idx]}
                          strokeWidth="1.5"
                        />
                        <text
                          x={pt.x}
                          y={pt.y - 41}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="8.5"
                          fontWeight="bold"
                        >
                          {signBadges[idx]}
                        </text>

                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="20"
                          fill="#0f172a"
                          stroke={ringColor}
                          strokeWidth="3.5"
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          textAnchor="middle"
                          fill="#ffffff"
                          fontSize="12"
                          fontWeight="bold"
                        >
                          {stepNum}
                        </text>
                        <text
                          x={pt.x}
                          y={pt.y + 36}
                          textAnchor="middle"
                          fill={revealed ? ringColor : "#94a3b8"}
                          fontSize="10"
                          fontWeight="bold"
                        >
                          {revealed
                            ? cp.passed
                              ? "✓ GEÇTİ"
                              : "✗ HATA"
                            : `İstasyon ${stepNum}`}
                        </text>
                      </g>
                    );
                  })}

                  {/* Finish Flag Arch */}
                  <rect
                    x="840"
                    y="92"
                    width="10"
                    height="66"
                    rx="3"
                    fill="#f8fafc"
                  />
                  <rect x="850" y="92" width="22" height="16" fill="#f59e0b" />

                  {/* Animated Autonomous Car */}
                  <g
                    style={{
                      transform: `translate(${carPos.x}px, ${carPos.y}px)`,
                      transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                    }}
                  >
                    {/* Radar / LiDAR pulse */}
                    <circle
                      cx="0"
                      cy="0"
                      r={isRacing ? "32" : "24"}
                      fill="rgba(56,189,248,0.14)"
                      stroke="rgba(56,189,248,0.5)"
                      strokeWidth="1.5"
                    />
                    {/* Car Body */}
                    <rect
                      x="-18"
                      y="-11"
                      width="36"
                      height="22"
                      rx="6"
                      fill="#0284c7"
                      stroke="#e0f2fe"
                      strokeWidth="2"
                    />
                    <rect
                      x="4"
                      y="-7"
                      width="9"
                      height="14"
                      rx="2"
                      fill="#bae6fd"
                    />
                  </g>
                </svg>
              </div>
            );
          })()}

          {raceReport && (
            <div className="space-y-3">
              {/* 5 Checkpoints */}
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                {raceReport.checkpoints.map((cp) => {
                  const revealed = !isRacing || cp.step <= raceStep;
                  return (
                    <div
                      key={cp.step}
                      className={`rounded-xl border p-3 transition ${
                        !revealed
                          ? "border-slate-800 bg-slate-950/40 opacity-50"
                          : cp.passed
                          ? "border-emerald-500/40 bg-emerald-950/30"
                          : "border-rose-500/40 bg-rose-950/30"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[11px] font-extrabold text-white">
                          İstasyon {cp.step}
                        </span>
                        {revealed &&
                          (cp.passed ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                          ))}
                      </div>
                      <div className="text-[11px] font-bold text-slate-200 line-clamp-1">
                        Hedef: {cp.expectedName}
                      </div>
                      {revealed && (
                        <div className="mt-1 text-[10px] text-slate-300 leading-snug">
                          {cp.reason}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Engineering Diagnosis Banner */}
              {!isRacing && (
                <div
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-xs ${
                    raceReport.won
                      ? "border-emerald-500/40 bg-emerald-950/30 text-emerald-100"
                      : "border-amber-500/40 bg-amber-950/30 text-amber-100"
                  }`}
                >
                  <div>
                    <div className="font-extrabold">
                      {raceReport.won
                        ? `Parkur Tamamlandı! (${raceReport.passedCount}/${raceReport.totalCount}) • +${raceReport.xpEarned} XP`
                        : `Parkur Skoru: ${raceReport.passedCount}/${raceReport.totalCount} (%${raceReport.score})`}
                    </div>
                    <p className="mt-0.5 text-slate-200">
                      {raceReport.fixSuggestion}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Export / Live Hardware Code Editor & Fine-Tuning */}
          {model &&
            (() => {
              const generated = buildHardwareAwareCode(
                model,
                classes,
                cpuId,
                sensorId,
                powerId,
                {
                  speedPwm,
                  safeDistanceCm,
                  confidenceThreshold,
                }
              );
              return (
                <div className="rounded-2xl border border-emerald-500/30 bg-slate-950/90 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Code2 className="h-4 w-4 text-emerald-400" />
                        <span className="text-xs font-extrabold text-white">
                          Seçtiğin Donanıma Özel Kod ({generated.filename})
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Aşağıdaki sürgülerle kod içindeki hız, fren mesafesi ve AI güven eşiğini ince ayarla; kodu sitede incele, kopyala veya indirip kartına yükle!
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setShowCodeEditor((v) => !v)}
                        className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 transition"
                      >
                        {showCodeEditor ? "Kodu Gizle" : "Kodu Göster"}
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(generated.code);
                          setCopiedCode(true);
                          setTimeout(() => setCopiedCode(false), 1800);
                        }}
                        className="rounded-lg border border-sky-500/40 bg-sky-500/15 px-3 py-1.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 transition"
                      >
                        {copiedCode ? "✓ Kopyalandı" : "Kodu Kopyala"}
                      </button>
                      <button
                        onClick={() =>
                          downloadTextFile(
                            generated.filename,
                            generated.code,
                            "text/plain"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
                      >
                        <Download className="h-3.5 w-3.5" />
                        İndir ({generated.filename})
                      </button>
                      <button
                        onClick={() =>
                          downloadTextFile(
                            "robotikkodla-ai-model.json",
                            buildModelJsonExport(model, classes, scenarioId),
                            "application/json"
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 transition"
                      >
                        <FileJson className="h-3.5 w-3.5 text-amber-400" />
                        JSON
                      </button>
                    </div>
                  </div>

                  {/* Fine-Tuning Sliders */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-300">Motor Hızı (SPEED_PWM)</span>
                        <span className="font-mono text-amber-300">{speedPwm}</span>
                      </div>
                      <input
                        type="range"
                        min={100}
                        max={255}
                        step={5}
                        value={speedPwm}
                        onChange={(e) => setSpeedPwm(Number(e.target.value))}
                        className="w-full accent-amber-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-300">Fren Mesafesi (cm)</span>
                        <span className="font-mono text-sky-300">{safeDistanceCm} cm</span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={120}
                        step={5}
                        value={safeDistanceCm}
                        onChange={(e) => setSafeDistanceCm(Number(e.target.value))}
                        className="w-full accent-sky-500"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between font-bold mb-1">
                        <span className="text-slate-300">AI Güven Eşiği</span>
                        <span className="font-mono text-emerald-300">%{confidenceThreshold}</span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={95}
                        step={5}
                        value={confidenceThreshold}
                        onChange={(e) =>
                          setConfidenceThreshold(Number(e.target.value))
                        }
                        className="w-full accent-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Accurate Pin-to-Pin Hardware Wiring Diagram */}
                  {(() => {
                    const isEsp = cpuId === "cpu-esp32";
                    const isJetson = cpuId === "cpu-jetson";
                    const cpuTitle = isJetson
                      ? "Jetson Orin Nano"
                      : isEsp
                      ? "ESP32-S3 AI Cam"
                      : "Arduino Uno R3";
                    const leftPin = isJetson ? "GPIO12" : isEsp ? "GPIO12" : "D5 (PWM)";
                    const rightPin = isJetson ? "GPIO13" : isEsp ? "GPIO13" : "D6 (PWM)";
                    const trigPin = isJetson ? "GPIO14" : isEsp ? "GPIO14" : "D9";
                    const echoPin = isJetson ? "GPIO27" : isEsp ? "GPIO27" : "D10";
                    const sensorLabel =
                      sensorId === "sen-lidar"
                        ? "360° LiDAR (UART)"
                        : sensorId === "sen-ultra"
                        ? "Ultrasonik HC-SR04"
                        : "RGB Kamera (CSI/DVP)";

                    return (
                      <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold text-white">
                            Devre &amp; Pin Bağlantı Şeması ({cpuTitle})
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Kırmızı: +VCC • Siyah/Gri: GND • Renkli: Sinyal/PWM
                          </span>
                        </div>
                        <svg viewBox="0 0 760 190" className="w-full h-44 block rounded-lg bg-slate-950 border border-slate-800">
                          {/* Power / LiPo */}
                          <rect x="20" y="25" width="120" height="54" rx="8" fill="#0f172a" stroke="#eab308" strokeWidth="2" />
                          <text x="80" y="48" textAnchor="middle" fill="#fde047" fontSize="11" fontWeight="bold">
                            {powerId === "pwr-pro" ? "5000mAh LiPo" : "2200mAh LiPo"}
                          </text>
                          <text x="80" y="64" textAnchor="middle" fill="#94a3b8" fontSize="9">
                            7.4V–11.1V Güç
                          </text>

                          {/* Controller Board */}
                          <rect x="260" y="20" width="220" height="145" rx="10" fill={isJetson ? "#14532d" : isEsp ? "#1e293b" : "#075985"} stroke="#38bdf8" strokeWidth="2.2" />
                          <text x="370" y="45" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="bold">
                            {cpuTitle}
                          </text>
                          <text x="275" y="75" fill="#cbd5e1" fontSize="9.5" fontWeight="bold">VIN / 5V</text>
                          <text x="275" y="95" fill="#94a3b8" fontSize="9.5" fontWeight="bold">GND</text>
                          <text x="275" y="125" fill="#34d399" fontSize="9.5" fontWeight="bold">{leftPin} → Sol</text>
                          <text x="275" y="145" fill="#a78bfa" fontSize="9.5" fontWeight="bold">{rightPin} → Sağ</text>

                          <text x="465" y="75" textAnchor="end" fill="#fca5a5" fontSize="9.5" fontWeight="bold">5V / 3.3V</text>
                          <text x="465" y="95" textAnchor="end" fill="#94a3b8" fontSize="9.5" fontWeight="bold">GND</text>
                          <text x="465" y="125" textAnchor="end" fill="#fbbf24" fontSize="9.5" fontWeight="bold">
                            {sensorId === "sen-cam" ? "DVP/CSI" : sensorId === "sen-lidar" ? "UART TX" : `${trigPin} (TRIG)`}
                          </text>
                          <text x="465" y="145" textAnchor="end" fill="#38bdf8" fontSize="9.5" fontWeight="bold">
                            {sensorId === "sen-cam" ? "SDA/SCL" : sensorId === "sen-lidar" ? "UART RX" : `${echoPin} (ECHO)`}
                          </text>

                          {/* L298N / Motor Driver + Motors */}
                          <rect x="20" y="102" width="140" height="64" rx="8" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="2" />
                          <text x="90" y="124" textAnchor="middle" fill="#e0e7ff" fontSize="11" fontWeight="bold">
                            {powerId === "pwr-pro" ? "BLDC ESC Sürücü" : "L298N Motor Sürücü"}
                          </text>
                          <text x="90" y="142" textAnchor="middle" fill="#a5b4fc" fontSize="9">
                            Sol &amp; Sağ Motor Çıkışı
                          </text>

                          {/* Sensor Module */}
                          <rect x="570" y="45" width="170" height="110" rx="10" fill="#0f172a" stroke="#f59e0b" strokeWidth="2" />
                          <text x="655" y="68" textAnchor="middle" fill="#fcd34d" fontSize="11" fontWeight="bold">
                            {sensorLabel}
                          </text>
                          <text x="585" y="92" fill="#fca5a5" fontSize="9">VCC (+5V)</text>
                          <text x="585" y="110" fill="#94a3b8" fontSize="9">GND</text>
                          <text x="585" y="128" fill="#fbbf24" fontSize="9">
                            {sensorId === "sen-cam" ? "DATA" : sensorId === "sen-lidar" ? "RX" : "TRIG"}
                          </text>
                          <text x="585" y="146" fill="#38bdf8" fontSize="9">
                            {sensorId === "sen-cam" ? "CLK" : sensorId === "sen-lidar" ? "TX" : "ECHO"}
                          </text>

                          {/* Wires: Power -> Driver & CPU */}
                          <path d="M 140 42 L 260 71" stroke="#ef4444" strokeWidth="2.5" fill="none" />
                          <path d="M 140 60 L 260 91" stroke="#64748b" strokeWidth="2.5" fill="none" />
                          <path d="M 80 79 L 80 102" stroke="#ef4444" strokeWidth="2.5" fill="none" />

                          {/* Wires: CPU -> Motor Driver */}
                          <path d="M 260 121 L 160 121" stroke="#34d399" strokeWidth="2.5" fill="none" />
                          <path d="M 260 141 L 160 141" stroke="#a78bfa" strokeWidth="2.5" fill="none" />

                          {/* Wires: CPU -> Sensor */}
                          <path d="M 480 71 L 570 88" stroke="#ef4444" strokeWidth="2" fill="none" />
                          <path d="M 480 91 L 570 106" stroke="#64748b" strokeWidth="2" fill="none" />
                          <path d="M 480 121 L 570 124" stroke="#fbbf24" strokeWidth="2.5" fill="none" />
                          <path d="M 480 141 L 570 142" stroke="#38bdf8" strokeWidth="2.5" fill="none" />
                        </svg>
                      </div>
                    );
                  })()}

                  {/* Live On-Site Code Viewer */}
                  {showCodeEditor && (
                    <pre className="max-h-72 overflow-auto rounded-xl border border-slate-800 bg-slate-900/95 p-3.5 text-[11px] font-mono leading-relaxed text-emerald-200">
                      <code>{generated.code}</code>
                    </pre>
                  )}
                </div>
              );
            })()}
        </div>

        {/* X-RAY EDUCATIONAL SECTION */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-400" />
              <h3 className="text-sm font-extrabold text-white">
                Yapay Zekâ Nasıl Gördü? (16×16 Piksel Matrisi &amp; Prototip Karşılaştırması)
              </h3>
            </div>
            <span className="text-[11px] text-slate-400">
              Çizim nerede olursa olsun otomatik ortalanır ve 256 sayıya dönüştürülür.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6">
            <PixelHeatmap
              vector={testVector}
              accentHex="#38bdf8"
              label="Senin Çizimin (16×16)"
            />
            <PixelHeatmap
              vector={
                model && topPred
                  ? model.centroids[topPred.classId] ?? null
                  : null
              }
              accentHex={topPred?.color ?? "#8b5cf6"}
              label={
                topPred
                  ? `Öğrenilen "${topPred.name}" Prototipi`
                  : "Öğrenilen Sınıf Prototipi"
              }
            />
            <div className="flex-1 min-w-[220px] rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <div className="font-bold text-white">Arka Planda Ne Oldu?</div>
              <p>
                1. Çizdiğin şeklin boş kenarları kırpıldı ve şekil tam ortaya hizalandı (bu yüzden küçük veya köşede çizsen de model tanır).
              </p>
              <p>
                2. Görüntü <strong>16×16 = 256</strong> piksellik bir sayı vektörüne dönüştürüldü ve her sınıfın örnekleriyle{" "}
                <strong>Kosinüs Benzerliği (Cosine Similarity)</strong> hesaplandı.
              </p>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </div>
  );
}
