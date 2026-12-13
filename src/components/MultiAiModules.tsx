"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Gamepad2,
  HeartPulse,
  MessageSquare,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  Wand2,
  XCircle,
} from "lucide-react";
import {
  DEMO_GAME_SAMPLES,
  GameStateSample,
  HealthClass,
  HealthSignalSample,
  PHISHING_LIVE_STREAM,
  PHISHING_TRAIN_POOL,
  SENTIMENT_LIVE_STREAM,
  SENTIMENT_TRAIN_POOL,
  TextSample,
  TrainedTextModel,
  generateHealthWave,
  predictGameBotAction,
  predictHealthWave,
  predictText,
  trainTextClassifier,
} from "@/lib/aiMultiModules";
import {
  RobotCategory,
  RobotSimResult,
  RobotTwinConfig,
  simulateRobotTwin,
} from "@/lib/mebRobotSim";

/* ===================== 1. GAME BOT MODULE ===================== */
export function GameBotModule() {
  const [samples, setSamples] = useState<GameStateSample[]>([]);
  const [mode, setMode] = useState<"idle" | "human" | "ai">("idle");
  const [score, setScore] = useState(0);
  const [bestAiScore, setBestAiScore] = useState(0);
  const [droneY, setDroneY] = useState(110);
  const [pipeX, setPipeX] = useState(320);
  const [gapY, setGapY] = useState(110);
  const [aiDecision, setAiDecision] = useState<"ZIPLA" | "BEKLE">("BEKLE");

  const stateRef = useRef({
    y: 110,
    vy: 0,
    pipeX: 320,
    gapY: 110,
    score: 0,
  });

  const handleJump = () => {
    if (mode !== "human") return;
    const s = stateRef.current;
    const dy = (s.y - s.gapY) / 110;
    const dist = Math.max(0, Math.min(1, s.pipeX / 340));
    const vyNorm = Math.max(-1, Math.min(1, s.vy / 8));
    setSamples((prev) => [
      ...prev.slice(-60),
      { dy, dist, vy: vyNorm, action: 1 },
    ]);
    s.vy = -5.2;
  };

  useEffect(() => {
    if (mode === "idle") return;
    const interval = setInterval(() => {
      const s = stateRef.current;
      s.vy += 0.38;
      s.y += s.vy;
      s.pipeX -= 4.2;

      if (s.pipeX < -30) {
        s.pipeX = 340;
        s.gapY = 65 + Math.random() * 90;
        s.score += 1;
        setScore(s.score);
        if (mode === "ai") {
          setBestAiScore((b) => Math.max(b, s.score));
        }
      }

      const dy = (s.y - s.gapY) / 110;
      const dist = Math.max(0, Math.min(1, s.pipeX / 340));
      const vyNorm = Math.max(-1, Math.min(1, s.vy / 8));

      if (mode === "human") {
        if (Math.random() < 0.22) {
          setSamples((prev) => [
            ...prev.slice(-60),
            { dy, dist, vy: vyNorm, action: 0 },
          ]);
        }
      } else if (mode === "ai") {
        const pred = predictGameBotAction({ dy, dist, vy: vyNorm }, samples);
        setAiDecision(pred.action === 1 ? "ZIPLA" : "BEKLE");
        if (pred.action === 1) {
          s.vy = -5.0;
        }
      }

      // Collision check
      const hitPipe =
        s.pipeX < 84 &&
        s.pipeX > 36 &&
        (s.y < s.gapY - 36 || s.y > s.gapY + 36);
      const hitBounds = s.y < 8 || s.y > 212;

      if (hitPipe || hitBounds) {
        s.y = 110;
        s.vy = 0;
        s.pipeX = 320;
        s.gapY = 110;
        s.score = 0;
        setScore(0);
      }

      setDroneY(s.y);
      setPipeX(s.pipeX);
      setGapY(s.gapY);
    }, 32);

    return () => clearInterval(interval);
  }, [mode, samples]);

  const startMode = (next: "human" | "ai") => {
    stateRef.current = { y: 110, vy: 0, pipeX: 320, gapY: 110, score: 0 };
    setScore(0);
    setMode(next);
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fuchsia-600/20 border border-fuchsia-500/40">
            <Gamepad2 className="h-5 w-5 text-fuchsia-300" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Oyun Botu Stüdyosu (Taklit Öğrenmesi / Imitation Learning)
            </h2>
            <p className="text-xs text-slate-400">
              Önce birkaç saniye kendin zıplayarak veri topla, sonra eğittiğin AI botunun oyunu otomatik oynamasını izle!
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setSamples(DEMO_GAME_SAMPLES);
            startMode("ai");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-fuchsia-500/40 bg-fuchsia-600/20 px-3.5 py-2 text-xs font-extrabold text-fuchsia-200 hover:bg-fuchsia-600/30 transition"
        >
          <Wand2 className="h-4 w-4" />
          Örnek Veri Yükle &amp; AI Oynasın
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        {/* Mini Game Canvas */}
        <div className="lg:col-span-7">
          <div
            onClick={handleJump}
            className="relative h-56 w-full overflow-hidden rounded-2xl border-2 border-slate-700 bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950 cursor-pointer select-none"
          >
            {/* Score HUD */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
              <span className="rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-1 text-xs font-extrabold text-white">
                Skor: {score}
              </span>
              {mode === "ai" && (
                <span className="rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-extrabold text-emerald-300">
                  AI Kararı: {aiDecision}
                </span>
              )}
            </div>

            <div className="absolute top-3 right-3 z-20 rounded-lg bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 text-xs font-bold text-amber-300">
              AI Rekoru: {bestAiScore}
            </div>

            {/* Pipe Obstacle */}
            <div
              className="absolute top-0 w-10 bg-emerald-500/80 border-x border-emerald-300/50 rounded-b-lg"
              style={{ left: `${pipeX}px`, height: `${Math.max(10, gapY - 38)}px` }}
            />
            <div
              className="absolute bottom-0 w-10 bg-emerald-500/80 border-x border-emerald-300/50 rounded-t-lg"
              style={{
                left: `${pipeX}px`,
                height: `${Math.max(10, 224 - (gapY + 38))}px`,
              }}
            />

            {/* Drone */}
            <div
              className="absolute left-12 h-7 w-9 rounded-lg border-2 border-sky-300 bg-sky-500 shadow-lg shadow-sky-500/40 flex items-center justify-center transition-transform"
              style={{ top: `${droneY - 14}px` }}
            >
              <Bot className="h-4 w-4 text-white" />
            </div>

            {mode === "idle" && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 text-xs font-bold text-slate-300">
                Başlamak için sağdan &ldquo;Kendin Oyna&rdquo; veya &ldquo;Örnek Veri Yükle&rdquo;ye bas!
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="lg:col-span-5 space-y-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-400">Toplanan Uçuş Verisi:</span>
              <span className="font-extrabold text-white">
                {samples.length} kare (frame)
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Oyun oynarken sistem her zıplama anındaki (Yükseklik Farkı, Engel Mesafesi, Hız) verisini kaydeder ve k-NN ile botu eğitir.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => startMode("human")}
              className={`rounded-xl px-3 py-2.5 text-xs font-extrabold border transition ${
                mode === "human"
                  ? "border-sky-400 bg-sky-600 text-white"
                  : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
              }`}
            >
              1. Kendin Oyna (Veri Topla)
            </button>
            <button
              onClick={() => startMode("ai")}
              disabled={samples.length < 4}
              className={`rounded-xl px-3 py-2.5 text-xs font-extrabold border transition ${
                samples.length >= 4
                  ? "border-emerald-500/50 bg-emerald-600 text-white hover:bg-emerald-500"
                  : "border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed"
              }`}
            >
              2. AI Botu Oynat!
            </button>
          </div>

          {mode === "human" && (
            <button
              onClick={handleJump}
              className="w-full rounded-xl bg-fuchsia-600 py-3 text-sm font-extrabold text-white hover:bg-fuchsia-500 active:scale-95 transition"
            >
              ZIPLA! (veya Oyun Alanına Tıkla)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 2. CYBER PHISHING DETECTOR MODULE ===================== */
export function PhishingModule() {
  const [samples, setSamples] = useState<TextSample[]>(
    PHISHING_TRAIN_POOL.slice(0, 4)
  );
  const [model, setModel] = useState<TrainedTextModel | null>(null);
  const [customText, setCustomText] = useState(
    "Kargo paketiniz teslim edilemedi, hemen linke tıklayıp kart doğrulayın"
  );
  const [customResult, setCustomResult] = useState<
    ReturnType<typeof predictText> | null
  >(null);

  const handleTrainAll = () => {
    const trained = trainTextClassifier(samples, ["Oltalama", "Güvenli"]);
    setModel(trained);
    setCustomResult(predictText(customText, trained));
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600/20 border border-rose-500/40">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Siber Dedektif: Oltalama (Phishing) Avcısı AI
            </h2>
            <p className="text-xs text-slate-400">
              Türkçe SMS ve e-posta örnekleriyle kendi siber güvenlik filtreni eğit, şüpheli kelimeleri yakala!
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setSamples(PHISHING_TRAIN_POOL);
              const trained = trainTextClassifier(PHISHING_TRAIN_POOL, [
                "Oltalama",
                "Güvenli",
              ]);
              setModel(trained);
              setCustomResult(predictText(customText, trained));
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-600/20 px-3.5 py-2 text-xs font-extrabold text-rose-200 hover:bg-rose-600/30 transition"
          >
            <Wand2 className="h-4 w-4" />
            Tüm Veri Setini Yükle &amp; Eğit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Training Pool */}
        <div className="lg:col-span-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Eğitim Mesajları ({samples.length} örnek)</span>
            <button
              onClick={handleTrainAll}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500 transition"
            >
              Filtreyi Eğit
            </button>
          </div>
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {PHISHING_TRAIN_POOL.map((item) => {
              const included = samples.some((s) => s.id === item.id);
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    setSamples((prev) =>
                      included
                        ? prev.filter((s) => s.id !== item.id)
                        : [...prev, item]
                    );
                    setModel(null);
                  }}
                  className={`cursor-pointer rounded-xl border p-2.5 text-xs transition ${
                    included
                      ? "border-slate-700 bg-slate-950/80"
                      : "border-slate-800/50 bg-slate-950/30 opacity-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold ${
                        item.label === "Oltalama"
                          ? "bg-rose-500/20 text-rose-300"
                          : "bg-emerald-500/20 text-emerald-300"
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {included ? "✓ Eğitimde" : "+ Ekle"}
                    </span>
                  </div>
                  <p className="text-slate-200">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Inbox Tester */}
        <div className="lg:col-span-6 space-y-3">
          <div className="text-xs font-bold text-slate-300">
            Kendi Mesajını Test Et (Yapay Zekâ Yakalayabilecek mi?)
          </div>
          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:outline-none focus:border-rose-500"
          />
          <button
            onClick={() => {
              if (!model) handleTrainAll();
              else setCustomResult(predictText(customText, model));
            }}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-extrabold text-white hover:bg-indigo-500 transition"
          >
            Mesajı Analiz Et
          </button>

          {customResult && (
            <div className="rounded-xl border border-slate-700 bg-slate-950/90 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">AI Kararı:</span>
                <span
                  className={`font-extrabold ${
                    customResult[0]?.label === "Oltalama"
                      ? "text-rose-400"
                      : "text-emerald-400"
                  }`}
                >
                  {customResult[0]?.label} (%{customResult[0]?.probability})
                </span>
              </div>
              {customResult[0]?.matchedTokens.length > 0 && (
                <div className="text-[11px] text-slate-400">
                  Yakalanan ipucu kelimeler:{" "}
                  <span className="font-mono text-amber-300">
                    {customResult[0].matchedTokens.join(", ")}
                  </span>
                </div>
              )}
            </div>
          )}

          {model && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-bold text-slate-400">
                Canlı Gelen Kutusu Taraması:
              </div>
              {PHISHING_LIVE_STREAM.map((msg, idx) => {
                const pred = predictText(msg.text, model)[0];
                const ok = pred?.label === msg.expected;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2 text-[11px]"
                  >
                    <span className="truncate text-slate-300">{msg.text}</span>
                    <span
                      className={`shrink-0 font-extrabold ${
                        ok ? "text-emerald-400" : "text-rose-400"
                      }`}
                    >
                      {pred?.label} (%{pred?.probability})
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 3. TURKISH SENTIMENT MODULE ===================== */
export function SentimentModule() {
  const [model, setModel] = useState<TrainedTextModel | null>(null);
  const [sentence, setSentence] = useState(
    "Kargo çok hızlı geldi, ürün kalitesi mükemmel!"
  );
  const [preds, setPreds] = useState<ReturnType<typeof predictText> | null>(
    null
  );

  const trainAndTest = (textToRun = sentence) => {
    const trained = trainTextClassifier(SENTIMENT_TRAIN_POOL, [
      "Pozitif",
      "Negatif",
      "Acil Şikâyet",
    ]);
    setModel(trained);
    setPreds(predictText(textToRun, trained));
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600/20 border border-sky-500/40">
            <MessageSquare className="h-5 w-5 text-sky-400" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Türkçe Duygu Analizi (Sosyal Medya &amp; Müşteri Yorumu AI)
            </h2>
            <p className="text-xs text-slate-400">
              Cümlelerin tonunu (Pozitif / Negatif / Acil Şikâyet) anlayan doğal dil işleme modeli kur.
            </p>
          </div>
        </div>
        <button
          onClick={() => trainAndTest()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-500 transition"
        >
          <Sparkles className="h-4 w-4" />
          NLP Modelini Eğit &amp; Çalıştır
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-2">
          <div className="text-xs font-bold text-slate-300">
            Cümle Yaz &amp; Canlı Duygu Analizi Yap
          </div>
          <textarea
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
          <button
            onClick={() => trainAndTest(sentence)}
            className="w-full rounded-xl border border-sky-500/40 bg-sky-500/20 py-2 text-xs font-extrabold text-sky-200 hover:bg-sky-500/30 transition"
          >
            Duyguyu Analiz Et
          </button>

          {preds && (
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3 space-y-2">
              {preds.map((p) => (
                <div key={p.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{p.label}</span>
                    <span className="text-sky-300">%{p.probability}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{ width: `${p.probability}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-2">
          <div className="text-xs font-bold text-slate-300">
            Canlı E-Ticaret Yorum Akışı
          </div>
          {SENTIMENT_LIVE_STREAM.map((item, idx) => {
            const top = model ? predictText(item.text, model)[0] : null;
            return (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 space-y-1.5 text-xs"
              >
                <p className="text-slate-200">&ldquo;{item.text}&rdquo;</p>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Hedef: {item.expected}</span>
                  {top && (
                    <span
                      className={`font-extrabold ${
                        top.label === item.expected
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      AI: {top.label} (%{top.probability})
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ===================== 4. SMART HEALTH / MOTION SIGNAL MODULE ===================== */
export function HealthSignalModule() {
  const [samples, setSamples] = useState<HealthSignalSample[]>([]);
  const [testWave, setTestWave] = useState<number[] | null>(null);
  const [testPreds, setTestPreds] = useState<
    ReturnType<typeof predictHealthWave> | null
  >(null);

  const loadDemo = () => {
    const list: HealthSignalSample[] = [];
    const types: HealthClass[] = ["normal", "run", "fall"];
    types.forEach((t) => {
      for (let i = 0; i < 3; i++) {
        list.push({
          id: `${t}-${i}-${Date.now()}`,
          label: t,
          wave: generateHealthWave(t),
        });
      }
    });
    setSamples(list);
  };

  const simulateIncoming = (kind: HealthClass) => {
    const w = generateHealthWave(kind);
    setTestWave(w);
    if (samples.length >= 3) {
      setTestPreds(predictHealthWave(w, samples));
    }
  };

  const labelMap: Record<HealthClass, { text: string; color: string }> = {
    normal: { text: "Normal Nabız", color: "#10b981" },
    run: { text: "Koşu / Yüksek Efor", color: "#38bdf8" },
    fall: { text: "Düşme / Acil Alarm!", color: "#f43f5e" },
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/20 border border-emerald-500/40">
            <HeartPulse className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Akıllı Sağlık &amp; Spor Asistanı (Sensör Sinyali AI)
            </h2>
            <p className="text-xs text-slate-400">
              Nabız ve ivmeölçer dalgalarını öğreterek düşme anında acil durum alarmı veren akıllı saat yapay zekâsı geliştir.
            </p>
          </div>
        </div>
        <button
          onClick={loadDemo}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
        >
          <Wand2 className="h-4 w-4" />
          Sensör Veri Setini Yükle ({samples.length} sinyal)
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3">
          <div className="text-xs font-bold text-slate-300">
            Akıllı Saate Canlı Sinyal Gönder (Test Et)
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(["normal", "run", "fall"] as HealthClass[]).map((k) => (
              <button
                key={k}
                onClick={() => simulateIncoming(k)}
                disabled={samples.length < 3}
                className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-2.5 text-[11px] font-bold text-white hover:border-slate-500 disabled:opacity-40 transition"
              >
                {labelMap[k].text}
              </button>
            ))}
          </div>

          {testWave && (
            <svg
              viewBox="0 0 320 90"
              className="w-full h-24 rounded-xl border border-slate-800 bg-slate-950 p-2"
            >
              <polyline
                fill="none"
                stroke="#38bdf8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={testWave
                  .map((v, idx) => `${idx * 20 + 10},${85 - v * 75}`)
                  .join(" ")}
              />
            </svg>
          )}
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col justify-center space-y-2">
          {testPreds ? (
            <>
              <div className="text-xs text-slate-400">Akıllı Saat AI Kararı:</div>
              <div
                className="text-lg font-extrabold flex items-center gap-2"
                style={{ color: labelMap[testPreds[0].label].color }}
              >
                <Activity className="h-5 w-5" />
                {labelMap[testPreds[0].label].text} (%{testPreds[0].probability})
              </div>
              {testPreds[0].label === "fall" && (
                <div className="flex items-center gap-1.5 rounded-lg bg-rose-500/20 border border-rose-500/40 px-3 py-2 text-xs font-bold text-rose-200">
                  <AlertTriangle className="h-4 w-4 text-rose-400" />
                  Acil Durum Protokolü Tetiklendi: 112 / Veliye Konum Gönderildi!
                </div>
              )}
            </>
          ) : (
            <div className="text-center text-xs text-slate-500">
              Önce &ldquo;Sensör Veri Setini Yükle&rdquo;ye bas, ardından soldan bir sinyal gönder!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ===================== 5. MEB / KODELİG ROBOT DIGITAL TWIN SIMULATOR ===================== */
export function MebRobotTwinModule() {
  const [cfg, setCfg] = useState<RobotTwinConfig>({
    category: "line",
    motorRpm: 1000,
    wheelDiameterMm: 42,
    weightG: 480,
    batteryCells: 3,
    sensorType: "qtr8",
    usePid: true,
    kp: 1.8,
    kd: 2.0,
  });

  const [simResult, setSimResult] = useState<RobotSimResult | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const runSimulation = () => {
    setIsRunning(true);
    setTimeout(() => {
      setSimResult(simulateRobotTwin(cfg));
      setIsRunning(false);
    }, 450);
  };

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/20 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-500/40">
            <Trophy className="h-5 w-5 text-amber-300" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              MEB Robot Yarışmaları &amp; Kodelig Dijital İkiz Simülatörü
            </h2>
            <p className="text-xs text-slate-400">
              Elindeki gerçek robotun motor RPM, tekerlek çapı, ağırlık, pil ve PID değerlerini gir — yarışma pistinde ne yapacağını gör!
            </p>
          </div>
        </div>

        {/* Category Switch */}
        <div className="flex rounded-xl border border-slate-700 bg-slate-950 p-1 text-xs font-bold">
          {(
            [
              { id: "line", label: "Çizgi İzleyen (18.5m)" },
              { id: "sumo", label: "Mini Sumo (500g)" },
            ] as { id: RobotCategory; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setCfg((prev) => ({
                  ...prev,
                  category: tab.id,
                  sensorType: tab.id === "line" ? "qtr8" : "vl53",
                }));
                setSimResult(null);
              }}
              className={`rounded-lg px-3 py-1.5 transition ${
                cfg.category === tab.id
                  ? "bg-amber-500 text-slate-950 font-extrabold"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Physical Parameters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3 text-xs">
          <div>
            <div className="flex justify-between font-bold mb-1">
              <span className="text-slate-300">Motor Hızı (RPM)</span>
              <span className="text-amber-300">{cfg.motorRpm} RPM</span>
            </div>
            <input
              type="range"
              min={300}
              max={2500}
              step={100}
              value={cfg.motorRpm}
              onChange={(e) =>
                setCfg({ ...cfg, motorRpm: Number(e.target.value) })
              }
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between font-bold mb-1">
              <span className="text-slate-300">Tekerlek Çapı (mm)</span>
              <span className="text-amber-300">{cfg.wheelDiameterMm} mm</span>
            </div>
            <input
              type="range"
              min={30}
              max={65}
              step={2}
              value={cfg.wheelDiameterMm}
              onChange={(e) =>
                setCfg({ ...cfg, wheelDiameterMm: Number(e.target.value) })
              }
              className="w-full accent-amber-500"
            />
          </div>

          <div>
            <div className="flex justify-between font-bold mb-1">
              <span className="text-slate-300">Robot Ağırlığı (gram)</span>
              <span
                className={
                  cfg.category === "sumo" && cfg.weightG > 500
                    ? "text-rose-400 font-extrabold"
                    : "text-amber-300"
                }
              >
                {cfg.weightG} g
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={1000}
              step={20}
              value={cfg.weightG}
              onChange={(e) =>
                setCfg({ ...cfg, weightG: Number(e.target.value) })
              }
              className="w-full accent-amber-500"
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-3 text-xs">
          <div>
            <div className="font-bold text-slate-300 mb-1.5">Pil Voltajı</div>
            <div className="grid grid-cols-3 gap-1.5">
              {([2, 3, 4] as const).map((cells) => (
                <button
                  key={cells}
                  onClick={() => setCfg({ ...cfg, batteryCells: cells })}
                  className={`rounded-lg border py-1.5 font-bold ${
                    cfg.batteryCells === cells
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-slate-800 bg-slate-900 text-slate-400"
                  }`}
                >
                  {cells}S ({(cells * 3.7).toFixed(1)}V)
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="font-bold text-slate-300 mb-1.5">Sensör Tipi</div>
            <div className="grid grid-cols-1 gap-1.5">
              {(cfg.category === "line"
                ? [
                    { id: "qtr3", name: "QTR-3 (3'lü Temel Sensör)" },
                    { id: "qtr8", name: "QTR-8A (8'li Çizgi Sensörü)" },
                    { id: "qtr16", name: "QTR-16A (16'lı Pro Dizi)" },
                  ]
                : [
                    { id: "mz80", name: "MZ80 Kızılötesi Sensör" },
                    { id: "vl53", name: "VL53L0X Lazer Mesafe (ToF)" },
                  ]
              ).map((s) => (
                <button
                  key={s.id}
                  onClick={() =>
                    setCfg({
                      ...cfg,
                      sensorType: s.id as RobotTwinConfig["sensorType"],
                    })
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-left font-bold ${
                    cfg.sensorType === s.id
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-slate-800 bg-slate-900 text-slate-400"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col justify-between space-y-3 text-xs">
          {cfg.category === "line" ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-300">PID Kontrol</span>
                <button
                  onClick={() => setCfg({ ...cfg, usePid: !cfg.usePid })}
                  className={`rounded-lg px-2.5 py-1 font-extrabold ${
                    cfg.usePid
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {cfg.usePid ? "PID Aktif" : "Aç-Kapa"}
                </button>
              </div>
              {cfg.usePid && (
                <>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Kp (Tepki)</span>
                      <span className="text-sky-300 font-bold">
                        {cfg.kp.toFixed(1)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={4.5}
                      step={0.2}
                      value={cfg.kp}
                      onChange={(e) =>
                        setCfg({ ...cfg, kp: Number(e.target.value) })
                      }
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-slate-400">Kd (Viraj Freni)</span>
                      <span className="text-sky-300 font-bold">
                        {cfg.kd.toFixed(1)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.0}
                      max={4.5}
                      step={0.2}
                      value={cfg.kd}
                      onChange={(e) =>
                        setCfg({ ...cfg, kd: Number(e.target.value) })
                      }
                      className="w-full accent-sky-500"
                    />
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-3 text-[11px] text-slate-300">
              <strong>MEB Mini Sumo Kuralı:</strong> Robotun ağırlığı{" "}
              <span className="text-amber-300 font-bold">500 gramı</span>{" "}
              geçmemelidir! Yüksek itme kuvveti için orta RPM + tam 490–500g ağırlık avantaj sağlar.
            </div>
          )}

          <button
            onClick={runSimulation}
            disabled={isRunning}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 py-3 text-xs font-extrabold text-slate-950 hover:from-amber-400 hover:to-orange-400 transition shadow-lg shadow-amber-500/20"
          >
            <Play className="h-4 w-4" />
            {isRunning ? "Pist Test Ediliyor..." : "Yarışma Simülasyonunu Başlat"}
          </button>
        </div>
      </div>

      {/* Simulation Output */}
      {simResult && (
        <div
          className={`rounded-2xl border p-4 space-y-3 ${
            simResult.passedTrack
              ? "border-emerald-500/40 bg-emerald-950/25"
              : "border-rose-500/40 bg-rose-950/25"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {simResult.passedTrack ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-400" />
              )}
              <span className="text-sm font-extrabold text-white">
                {simResult.passedTrack
                  ? "Robotun Yarışma Pistini Başarıyla Tamamladı!"
                  : simResult.failurePoint ?? "Pistte Sorun Oluştu!"}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-bold">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-sky-300 border border-slate-700">
                Hız: {simResult.linearSpeedMs} m/s
              </span>
              {cfg.category === "line" ? (
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-amber-300 border border-slate-700">
                  Tur Süresi: {simResult.lapTimeSec} sn
                </span>
              ) : (
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-amber-300 border border-slate-700">
                  İtme Kuvveti: {simResult.pushForceN} N
                </span>
              )}
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-emerald-300 border border-slate-700">
                {cfg.category === "line" ? "Kararlılık" : "Kazanma Şansı"}: %
                {simResult.stabilityPct}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-200">{simResult.diagnosis}</p>
          {simResult.tuningTips.length > 0 && (
            <div className="text-[11px] text-amber-200 font-semibold">
              Mühendis Tavsiyesi: {simResult.tuningTips.join(" ")}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
