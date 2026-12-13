"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Award,
  Brain,
  Car,
  CheckCircle2,
  Cpu,
  Eraser,
  Eye,
  Flame,
  GraduationCap,
  Layers,
  Play,
  Plus,
  RotateCcw,
  Sliders,
  Sparkles,
  Trash2,
  Wand2,
  XCircle,
} from "lucide-react";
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

const CANVAS_RES = 220;

interface DrawCanvasProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  strokeColor?: string;
  onStrokeEnd?: () => void;
  placeholder?: string;
  clearSignal?: number;
}

function DrawCanvas({
  canvasRef,
  strokeColor = "#ffffff",
  onStrokeEnd,
  placeholder,
  clearSignal,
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
    if (!isDrawingRef.current) return;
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
    <div className="relative aspect-square w-full max-w-[240px] mx-auto rounded-2xl border-2 border-slate-700 bg-slate-950 shadow-inner overflow-hidden">
      <canvas
        ref={canvasRef}
        width={CANVAS_RES}
        height={CANVAS_RES}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishStroke}
        onPointerCancel={finishStroke}
        className="h-full w-full touch-none cursor-crosshair block"
      />
      {!hasStroke && placeholder && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-center text-xs font-medium text-slate-500">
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
  const [scenarioId, setScenarioId] = useState<string>(AI_SCENARIOS[0].id);
  const [classes, setClasses] = useState<AiClassDef[]>(AI_SCENARIOS[0].classes);
  const [activeClassId, setActiveClassId] = useState<string>(
    AI_SCENARIOS[0].classes[0].id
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
    setStatusMsg(
      `3 sınıf için toplam ${demo.length} örnek veri yüklendi. Şimdi "Modeli Eğit"e basabilirsin!`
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
      setStatusMsg(
        `Model ${trained.sampleCount} örnekle eğitildi! Test alanına çizim yapabilir veya "Modeli Sınava Sok" diyebilirsin.`
      );
    }, 450);
  };

  const handleRunExam = () => {
    if (!model) return;
    const res = runModelExam(scenarioId, model, samples, classes);
    setExamResult(res);
    if (res.passed && res.xpEarned > 0) {
      setTotalXp((prev) => prev + res.xpEarned);
    }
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
  }, [model, samples, classes]);

  useEffect(() => {
    if (model && testVector) {
      setPredictions(predictVector(testVector, samples, classes, model));
    }
  }, [model, samples, classes, testVector]);

  const topPred = predictions[0] ?? null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Top Preview Banner */}
      <div className="border-b border-slate-800 bg-slate-900/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20">
              <Brain className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-white">
                  Canlı Yapay Zekâ Eğitim Stüdyosu
                </h1>
                <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  Gizli Önizleme • %100 Tarayıcı İçi
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Veri topla, kendi görüntü sınıflandırma modelini 1 saniyede eğit ve canlı test et.
              </p>
            </div>
          </div>

          <button
            onClick={handleLoadDemoSamples}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-600/20 px-3.5 py-2 text-xs font-bold text-violet-200 hover:bg-violet-600/30 transition"
          >
            <Wand2 className="h-4 w-4" />
            Hızlı Demo Verisi Yükle
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-6 space-y-6">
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
                    ? "border-violet-500 bg-violet-950/40 shadow-lg shadow-violet-500/10"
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

        {/* Main 3-Column Lab */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* STEP 1: DATA COLLECTION */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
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
                        ? "border-white/40 bg-slate-800 shadow"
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
          <div className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 flex flex-col justify-between space-y-4">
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
                  Modeli Sınava Sok (Gizli Test • +150 XP)
                </button>
              )}
            </div>
          </div>

          {/* STEP 3: LIVE TEST & X-RAY */}
          <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                  3
                </span>
                <h2 className="text-sm font-extrabold text-white">
                  Canlı Test & X-Ray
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
              placeholder={
                model
                  ? "Buraya bir şekil çiz, yapay zekâ anında tahmin etsin!"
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

        {/* LIVE AUTONOMOUS ROVER STAGE */}
        {(() => {
          const cid = topPred?.classId ?? null;
          let commandLabel = "Komut Bekleniyor (Test Alanına Çiz)";
          let speedLabel = "0 km/s";
          let laneOffset = 0; // -1 left, 0 center, +1 right
          let steerDeg = 0;
          let isStopped = !cid;
          let spinMode = false;

          if (cid) {
            if (scenarioId === "traffic") {
              if (cid === "c1") {
                commandLabel = "FREN YAPTI • DURDU";
                speedLabel = "0 km/s";
                isStopped = true;
              } else if (cid === "c2") {
                commandLabel = "SAĞ ŞERİDE GEÇİYOR →";
                speedLabel = "38 km/s";
                laneOffset = 1;
                steerDeg = 22;
                isStopped = false;
              } else {
                commandLabel = "← SOL ŞERİDE GEÇİYOR";
                speedLabel = "38 km/s";
                laneOffset = -1;
                steerDeg = -22;
                isStopped = false;
              }
            } else if (scenarioId === "shapes") {
              if (cid === "c1") {
                commandLabel = "İLERİ HIZLANIYOR ▲";
                speedLabel = "55 km/s";
                isStopped = false;
              } else if (cid === "c2") {
                commandLabel = "GÜVENLİ PARK ■";
                speedLabel = "0 km/s";
                isStopped = true;
              } else {
                commandLabel = "360° KEŞİF MANEVRASI ●";
                speedLabel = "22 km/s";
                spinMode = true;
                isStopped = false;
              }
            } else {
              if (cid === "c1") {
                commandLabel = "İLERİ HAREKET";
                speedLabel = "30 km/s";
                isStopped = false;
              } else if (cid === "c2") {
                commandLabel = "SAĞA MANEVRA →";
                speedLabel = "35 km/s";
                laneOffset = 1;
                steerDeg = 20;
                isStopped = false;
              } else {
                commandLabel = "DUR & BEKLE";
                speedLabel = "0 km/s";
                isStopped = true;
              }
            }
          }

          return (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <Car className="h-4 w-4 text-sky-400" />
                  <h3 className="text-sm font-extrabold text-white">
                    Eğittiğin Yapay Zekâyı Otonom Araca Bağla (Canlı Tepki)
                  </h3>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-lg px-2.5 py-1 font-extrabold border ${
                      isStopped
                        ? "border-rose-500/40 bg-rose-500/15 text-rose-300"
                        : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    }`}
                  >
                    {commandLabel}
                  </span>
                  <span className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono font-bold text-sky-300">
                    {speedLabel}
                  </span>
                </div>
              </div>

              {/* 3-Lane Road SVG Simulation */}
              <div className="relative h-40 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 flex items-center justify-center">
                {/* Road Lanes */}
                <div className="relative h-full w-64 sm:w-80 border-x-2 border-amber-400/50 bg-slate-900/90 flex justify-evenly">
                  <div className="h-full w-[2px] border-r-2 border-dashed border-slate-600" />
                  <div className="h-full w-[2px] border-r-2 border-dashed border-slate-600" />

                  {/* Autonomous Rover */}
                  <div
                    className={`absolute bottom-5 transition-all duration-500 ease-out ${
                      spinMode ? "animate-spin" : ""
                    }`}
                    style={{
                      transform: `translateX(${laneOffset * 72}px) rotate(${steerDeg}deg)`,
                    }}
                  >
                    <div className="relative flex flex-col items-center">
                      {/* Headlights */}
                      {!isStopped && (
                        <div className="h-7 w-12 -mb-2 bg-gradient-to-t from-sky-400/40 to-transparent blur-[2px] rounded-t-full" />
                      )}
                      {/* Car Body */}
                      <div
                        className="relative h-14 w-9 rounded-xl border-2 shadow-lg flex flex-col items-center justify-between p-1"
                        style={{
                          borderColor: topPred?.color ?? "#64748b",
                          backgroundColor: "#0f172a",
                        }}
                      >
                        <div className="h-3 w-6 rounded bg-sky-400/40 border border-sky-300/40" />
                        <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        {/* Brake lights */}
                        <div className="flex w-full justify-between px-0.5">
                          <span
                            className={`h-1.5 w-2 rounded-full ${
                              isStopped
                                ? "bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                                : "bg-rose-900"
                            }`}
                          />
                          <span
                            className={`h-1.5 w-2 rounded-full ${
                              isStopped
                                ? "bg-rose-500 shadow-[0_0_8px_#f43f5e]"
                                : "bg-rose-900"
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* X-RAY EDUCATIONAL SECTION */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-violet-400" />
              <h3 className="text-sm font-extrabold text-white">
                Yapay Zekâ Nasıl Gördü? (16×16 Piksel Matrisi & Prototip Karşılaştırması)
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
      </div>
    </div>
  );
}
