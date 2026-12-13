"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  CheckCircle2,
  Code2,
  Download,
  Gamepad2,
  MailWarning,
  MessageSquare,
  Play,
  ShieldAlert,
  Smartphone,
  Sparkles,
  Star,
  Trophy,
  Wand2,
  XCircle,
} from "lucide-react";
import {
  DEMO_GAME_SAMPLES,
  GameStateSample,
  PHISHING_LIVE_STREAM,
  PHISHING_TRAIN_POOL,
  SENTIMENT_LIVE_STREAM,
  SENTIMENT_TRAIN_POOL,
  TextSample,
  TrainedTextModel,
  predictGameBotAction,
  predictText,
  trainTextClassifier,
} from "@/lib/aiMultiModules";
import {
  BOARD_PRESETS,
  CATEGORY_RULEBOOKS,
  MOTOR_PRESETS,
  RobotSimResult,
  RobotTwinConfig,
  SENSOR_PRESETS,
  WHEEL_PRESETS,
  buildMebRobotCode,
  checkRulebookCompliance,
  simulateRobotTwin,
} from "@/lib/mebRobotSim";
import {
  AnimatedRobotArena,
  BoardIllustration,
  MotorIllustration,
  SensorIllustration,
  WheelIllustration,
} from "@/components/RobotHardwareVisuals";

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
  const [aiConfidence, setAiConfidence] = useState(50);
  const [speedLvl, setSpeedLvl] = useState<"normal" | "fast" | "pro">("normal");
  const [liveTelemetry, setLiveTelemetry] = useState({ dy: 0, dist: 1, vy: 0 });

  const stateRef = useRef({
    y: 110,
    vy: 0,
    pipeX: 320,
    gapY: 110,
    score: 0,
    cooldown: 0,
  });

  const handleJump = () => {
    if (mode !== "human") return;
    const s = stateRef.current;
    const dy = (s.y - s.gapY) / 110;
    const dist = Math.max(0, Math.min(1, s.pipeX / 340));
    const vyNorm = Math.max(-1, Math.min(1, s.vy / 8));
    setSamples((prev) => [
      ...prev.slice(-80),
      { dy, dist, vy: vyNorm, action: 1 },
    ]);
    s.vy = -5.0;
    s.cooldown = 6;
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && mode === "human") {
        e.preventDefault();
        handleJump();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode]);

  useEffect(() => {
    if (mode === "idle") return;
    const speedStep =
      speedLvl === "pro" ? 6.0 : speedLvl === "fast" ? 5.0 : 4.1;
    const interval = setInterval(() => {
      const s = stateRef.current;
      s.vy += 0.38;
      s.y += s.vy;
      s.pipeX -= speedStep;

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
      setLiveTelemetry({
        dy: Number(dy.toFixed(2)),
        dist: Number(dist.toFixed(2)),
        vy: Number(vyNorm.toFixed(2)),
      });

      if (s.cooldown > 0) s.cooldown -= 1;

      if (mode === "human") {
        if (s.cooldown === 0 && Math.random() < 0.16) {
          setSamples((prev) => [
            ...prev.slice(-80),
            { dy, dist, vy: vyNorm, action: 0 },
          ]);
        }
      } else if (mode === "ai") {
        const pred = predictGameBotAction({ dy, dist, vy: vyNorm }, samples);
        const shouldJump =
          pred.action === 1 && s.cooldown === 0 && s.vy > -0.8;
        setAiDecision(shouldJump ? "ZIPLA" : "BEKLE");
        setAiConfidence(pred.confidence);
        if (shouldJump) {
          s.vy = -4.5;
          s.cooldown = 7;
        }
      }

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
        s.cooldown = 0;
        setScore(0);
      }

      setDroneY(s.y);
      setPipeX(s.pipeX);
      setGapY(s.gapY);
    }, 32);

    return () => clearInterval(interval);
  }, [mode, samples]);

  const startMode = (next: "human" | "ai") => {
    stateRef.current = { y: 110, vy: 0, pipeX: 320, gapY: 110, score: 0, cooldown: 0 };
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
              Önce birkaç saniye kendin zıplayarak veri topla, sonra eğittiğin AI botunun engellerden kaçmasını izle!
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
        <div className="lg:col-span-7">
          <div
            onClick={handleJump}
            className="relative h-56 w-full overflow-hidden rounded-2xl border-2 border-slate-700 bg-gradient-to-b from-slate-950 via-indigo-950/40 to-slate-950 cursor-pointer select-none"
          >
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

            <div
              className="absolute left-12 h-7 w-9 rounded-lg border-2 border-sky-300 bg-sky-500 shadow-lg shadow-sky-500/40 flex items-center justify-center transition-transform"
              style={{ top: `${droneY - 14}px` }}
            >
              <Bot className="h-4 w-4 text-white" />
            </div>

            {/* AI Sensor Sightline SVG */}
            <svg className="pointer-events-none absolute inset-0 h-full w-full">
              <line
                x1="84"
                y1={droneY}
                x2={Math.max(84, pipeX + 16)}
                y2={gapY}
                stroke={aiDecision === "ZIPLA" ? "#f472b6" : "#38bdf8"}
                strokeWidth="2"
                strokeDasharray="4 4"
                opacity="0.75"
              />
              <circle cx={Math.max(84, pipeX + 16)} cy={gapY} r="4" fill="#fbbf24" />
            </svg>

            {mode === "idle" && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/75 text-xs font-bold text-slate-300">
                Başlamak için sağdan &ldquo;Kendin Oyna&rdquo; veya &ldquo;Örnek Veri Yükle&rdquo;ye bas!
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          {/* Speed Selector */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2 text-[11px] font-bold">
            <span className="text-slate-400 pl-1">Oyun Hızı:</span>
            <div className="flex gap-1">
              {(
                [
                  { id: "normal", label: "Normal" },
                  { id: "fast", label: "Hızlı" },
                  { id: "pro", label: "Pro" },
                ] as const
              ).map((sp) => (
                <button
                  key={sp.id}
                  onClick={() => setSpeedLvl(sp.id)}
                  className={`rounded-lg px-2.5 py-1 transition ${
                    speedLvl === sp.id
                      ? "bg-fuchsia-600 text-white"
                      : "bg-slate-900 text-slate-400 hover:text-white"
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-300 font-bold">
                {mode === "human" ? (
                  <span className="text-rose-400 animate-pulse">● KAYIT YAPILIYOR:</span>
                ) : (
                  "Toplanan Uçuş Verisi:"
                )}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-white">
                  Zıpla: {samples.filter((x) => x.action === 1).length} | Süzül:{" "}
                  {samples.filter((x) => x.action === 0).length}
                </span>
                {samples.length > 0 && (
                  <button
                    onClick={() => {
                      setSamples([]);
                      setMode("idle");
                    }}
                    className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-rose-300 hover:bg-slate-700"
                  >
                    Sıfırla
                  </button>
                )}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
              <div className="rounded bg-slate-900 px-2 py-1 text-sky-300">
                Y-Fark: {liveTelemetry.dy}
              </div>
              <div className="rounded bg-slate-900 px-2 py-1 text-emerald-300">
                Mesafe: {liveTelemetry.dist}
              </div>
              <div className="rounded bg-slate-900 px-2 py-1 text-amber-300">
                AI Güven: %{aiConfidence}
              </div>
            </div>
            <p className="text-[11px] text-slate-400">
              Kendin oynarken zıpladığın her an otomatik kaydedilir! En az 10–15 veri birikince &ldquo;2. AI Botu Oynat!&rdquo;a bas.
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
              Telefonuna gelen sahte SMS ve e-postaları yakalayan kendi siber güvenlik filtreni eğit!
            </p>
          </div>
        </div>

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
          Tüm SMS Verisini Yükle &amp; Eğit
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Eğitim SMS/E-Posta Kartları ({samples.length} adet)</span>
            <button
              onClick={handleTrainAll}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500 transition"
            >
              Filtreyi Eğit
            </button>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {PHISHING_TRAIN_POOL.map((item) => {
              const included = samples.some((s) => s.id === item.id);
              const isSpam = item.label === "Oltalama";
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
                  className={`cursor-pointer rounded-2xl border p-3 text-xs transition flex items-start gap-3 ${
                    included
                      ? "border-slate-700 bg-slate-950/90"
                      : "border-slate-800/50 bg-slate-950/30 opacity-45"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isSpam
                        ? "bg-rose-500/20 text-rose-400"
                        : "bg-emerald-500/20 text-emerald-400"
                    }`}
                  >
                    {isSpam ? (
                      <MailWarning className="h-4 w-4" />
                    ) : (
                      <Smartphone className="h-4 w-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                          isSpam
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
                    <p className="text-slate-200 leading-snug">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Phone Mockup Live Tester */}
        <div className="lg:col-span-6 rounded-2xl border-2 border-slate-700 bg-slate-950 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-xs">
            <span className="font-extrabold text-white flex items-center gap-1.5">
              <Smartphone className="h-4 w-4 text-sky-400" />
              Canlı SMS Güvenlik Ekranı
            </span>
            <span className="text-[10px] text-slate-400">Test Modu</span>
          </div>

          <textarea
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-white focus:outline-none focus:border-rose-500"
          />
          <button
            onClick={() => {
              if (!model) handleTrainAll();
              else setCustomResult(predictText(customText, model));
            }}
            className="w-full rounded-xl bg-indigo-600 py-2 text-xs font-extrabold text-white hover:bg-indigo-500 transition"
          >
            Mesajı Tara &amp; Kontrol Et
          </button>

          {customResult && (
            <div
              className={`rounded-xl border p-3 space-y-1.5 ${
                customResult[0]?.label === "Oltalama"
                  ? "border-rose-500/40 bg-rose-950/30"
                  : "border-emerald-500/40 bg-emerald-950/30"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Güvenlik Kararı:</span>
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
                <div className="text-[11px] text-slate-300">
                  Şüpheli Kelimeler:{" "}
                  <span className="font-mono text-amber-300">
                    {customResult[0].matchedTokens.join(", ")}
                  </span>
                </div>
              )}
            </div>
          )}

          {model && (
            <div className="space-y-1.5 pt-1">
              {PHISHING_LIVE_STREAM.map((msg, idx) => {
                const pred = predictText(msg.text, model)[0];
                const ok = pred?.label === msg.expected;
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-2 text-[11px]"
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

      {/* Export & Real-World Usage for Phishing Filter */}
      {model &&
        (() => {
          const spamTokens = Object.entries(
            model.tokenCounts["Oltalama"] ?? {}
          )
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15)
            .map(([k]) => `"${k}"`);

          const jsFilterCode = `// robotikkodla.com — Egitilmis Siber Phishing Filtresi (JavaScript / Chrome Eklentisi)
const PHISHING_KEYWORDS = [${spamTokens.join(", ")}];

function checkMessageSecurity(messageText) {
  const lower = messageText.toLowerCase();
  const hits = PHISHING_KEYWORDS.filter((w) => lower.includes(w));
  const riskScore = Math.min(100, hits.length * 35);
  return {
    isPhishing: riskScore >= 35,
    riskScore,
    matchedKeywords: hits,
  };
}
// Kullanim: console.log(checkMessageSecurity("Kargonuz bekliyor hemen tiklayin"));`;

          const downloadJs = () => {
            const blob = new Blob([jsFilterCode], {
              type: "text/javascript;charset=utf-8",
            });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "phishing_filter.js";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
          };

          return (
            <div className="rounded-xl border border-rose-500/30 bg-slate-950/90 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                    <Code2 className="h-4 w-4 text-rose-400" />
                    Filtreni Gerçek Web Sitesinde / Chrome Eklentisinde Kullan
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Eğittiğin modelin yakaladığı en kritik kelimelerden oluşan hazır JavaScript güvenlik fonksiyonu:
                  </p>
                </div>
                <button
                  onClick={downloadJs}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-rose-500 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  phishing_filter.js İndir
                </button>
              </div>
              <pre className="max-h-44 overflow-auto rounded-lg border border-slate-800 bg-slate-900 p-3 text-[11px] font-mono text-rose-200">
                <code>{jsFilterCode}</code>
              </pre>
            </div>
          );
        })()}
    </div>
  );
}

/* ===================== 3. TURKISH SENTIMENT MODULE ===================== */
export function SentimentModule() {
  const [pool, setPool] = useState<TextSample[]>(SENTIMENT_TRAIN_POOL);
  const [newTrainText, setNewTrainText] = useState("");
  const [newTrainLabel, setNewTrainLabel] = useState<
    "Pozitif" | "Negatif" | "Acil Şikâyet"
  >("Pozitif");
  const [model, setModel] = useState<TrainedTextModel | null>(null);
  const [sentence, setSentence] = useState(
    "Kargo çok hızlı geldi, ürün kalitesi mükemmel!"
  );
  const [preds, setPreds] = useState<ReturnType<typeof predictText> | null>(
    null
  );

  const trainAndTest = (textToRun = sentence, activePool = pool) => {
    const trained = trainTextClassifier(activePool, [
      "Pozitif",
      "Negatif",
      "Acil Şikâyet",
    ]);
    setModel(trained);
    setPreds(predictText(textToRun, trained));
  };

  const handleAddCustomSample = () => {
    if (newTrainText.trim().length < 4) return;
    const nextPool = [
      ...pool,
      {
        id: `custom-${Date.now()}`,
        text: newTrainText.trim(),
        label: newTrainLabel,
      },
    ];
    setPool(nextPool);
    setNewTrainText("");
    trainAndTest(sentence, nextPool);
  };

  const streamStats = model
    ? SENTIMENT_LIVE_STREAM.map((item) => ({
        ...item,
        top: predictText(item.text, model)[0],
      }))
    : [];
  const posCount = streamStats.filter((s) => s.top?.label === "Pozitif").length;
  const satisfactionPct =
    streamStats.length > 0
      ? Math.round((posCount / streamStats.length) * 100)
      : 0;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600/20 border border-sky-500/40">
            <MessageSquare className="h-5 w-5 text-sky-400" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">
              Türkçe Duygu Analizi (E-Ticaret &amp; Sosyal Medya AI)
            </h2>
            <p className="text-xs text-slate-400">
              Kendi Türkçe cümlelerinle modeli eğit, anahtar kelimeleri gör ve mağaza memnuniyet skorunu ölç!
            </p>
          </div>
        </div>
        <button
          onClick={() => trainAndTest()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-sky-500 transition"
        >
          <Sparkles className="h-4 w-4" />
          NLP Modelini Eğit ({pool.length} cümle)
        </button>
      </div>

      {/* Add Custom Training Sample */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3 flex flex-wrap items-center gap-2 text-xs">
        <input
          type="text"
          value={newTrainText}
          onChange={(e) => setNewTrainText(e.target.value)}
          placeholder="Modele yeni eğitim cümlesi ekle (ör. 'Ürün bozuk çıktı, iade istiyorum')..."
          className="flex-1 min-w-[200px] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
        />
        <select
          value={newTrainLabel}
          onChange={(e) =>
            setNewTrainLabel(e.target.value as typeof newTrainLabel)
          }
          className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-bold text-white"
        >
          <option value="Pozitif">Pozitif</option>
          <option value="Negatif">Negatif</option>
          <option value="Acil Şikâyet">Acil Şikâyet</option>
        </select>
        <button
          onClick={handleAddCustomSample}
          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-extrabold text-white hover:bg-emerald-500 transition"
        >
          + Modele Öğret
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-2.5">
          <div className="text-xs font-bold text-slate-300">
            Yorum Yaz &amp; Duyguyu Ölç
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
              {preds[0]?.matchedTokens.length > 0 && (
                <div className="text-[11px] text-slate-400 pt-1">
                  Karar Kelimeleri:{" "}
                  <span className="font-mono text-amber-300">
                    {preds[0].matchedTokens.join(", ")}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Canlı Mağaza Yorum Akışı</span>
            {model && (
              <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] text-emerald-300">
                Memnuniyet Skoru: %{satisfactionPct}
              </span>
            )}
          </div>
          {SENTIMENT_LIVE_STREAM.map((item, idx) => {
            const top = model ? predictText(item.text, model)[0] : null;
            const stars =
              item.expected === "Pozitif" ? 5 : item.expected === "Negatif" ? 2 : 1;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-800 bg-slate-950/80 p-3.5 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s < stars ? "fill-amber-400" : "text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  {top && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        top.label === "Pozitif"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : top.label === "Negatif"
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      AI: {top.label} (%{top.probability})
                    </span>
                  )}
                </div>
                <p className="text-slate-200">&ldquo;{item.text}&rdquo;</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ===================== 4. MEB / KODELİG ROBOT DIGITAL TWIN SIMULATOR ===================== */
export function MebRobotTwinModule() {
  const [cfg, setCfg] = useState<RobotTwinConfig>({
    category: "line_basic",
    boardId: "b-arduino",
    motorId: "m-tt",
    wheelId: "w-42",
    lengthMm: 210,
    widthMm: 150,
    weightG: 440,
    batteryCells: 2,
    sensorId: "qtr8",
    usePid: true,
    kp: 1.8,
    kd: 2.0,
  });

  const [simResult, setSimResult] = useState<RobotSimResult | null>(null);
  const [pendingResult, setPendingResult] = useState<RobotSimResult | null>(
    null
  );
  const [isRunning, setIsRunning] = useState(false);

  const activeRulebook =
    CATEGORY_RULEBOOKS.find((r) => r.id === cfg.category) ??
    CATEGORY_RULEBOOKS[0];
  const violations = checkRulebookCompliance(cfg);

  const availableSensors = SENSOR_PRESETS.filter((s) =>
    s.categories.includes(cfg.category)
  );

  const runSimulation = () => {
    const computed = simulateRobotTwin(cfg);
    setSimResult(null);
    setPendingResult(computed);
    setIsRunning(true);
    setTimeout(() => {
      setSimResult(computed);
      setIsRunning(false);
    }, 2150);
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
              MEB Robot Yarışmaları &amp; Kodelig Şartname Simülatörü
            </h2>
            <p className="text-xs text-slate-400">
              Resmi şartnamelere göre kontrol kartı, motor, tekerlek ve boyut seç — hakem kontrolünü geçip canlı pistte yarış!
            </p>
          </div>
        </div>
      </div>

      {/* 4 Official Categories */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {CATEGORY_RULEBOOKS.map((cat) => {
          const active = cfg.category === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                const firstSensor =
                  SENSOR_PRESETS.find((s) => s.categories.includes(cat.id))
                    ?.id ?? "qtr8";
                const defaultMotor =
                  cat.id === "line_basic"
                    ? "m-tt"
                    : cat.id === "sumo"
                    ? "m-25d-sumo"
                    : "m-n20-600";
                const defaultDims =
                  cat.id === "sumo"
                    ? { lengthMm: 98, widthMm: 98, weightG: 490 }
                    : cat.id === "maze"
                    ? { lengthMm: 140, widthMm: 140, weightG: 460 }
                    : { lengthMm: 210, widthMm: 150, weightG: 440 };
                setCfg((prev) => ({
                  ...prev,
                  category: cat.id,
                  sensorId: firstSensor,
                  motorId: defaultMotor,
                  ...defaultDims,
                }));
                setSimResult(null);
              }}
              className={`rounded-xl border p-3 text-left transition ${
                active
                  ? "border-amber-400 bg-amber-500/15 shadow"
                  : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
              }`}
            >
              <div className="text-[10px] font-bold text-amber-300">
                {cat.badge}
              </div>
              <div className="text-xs font-extrabold text-white mt-0.5">
                {cat.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Official Rulebook Summary & Live Compliance Check */}
      <div
        className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
          violations.length === 0
            ? "border-emerald-500/35 bg-emerald-950/20"
            : "border-rose-500/40 bg-rose-950/25"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-white">
            Şartname Özeti ({activeRulebook.name}):
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
              violations.length === 0
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-rose-500/20 text-rose-300"
            }`}
          >
            {violations.length === 0
              ? "✓ Hakem Şartnamesine Uygun"
              : `✗ ${violations.length} Şartname İhlali (Diskalifiye Riski)`}
          </span>
        </div>
        <p className="text-[11px] text-slate-300">
          {activeRulebook.trackSummary}
        </p>
        {violations.length > 0 && (
          <ul className="list-disc list-inside text-[11px] text-rose-300 font-bold pt-1">
            {violations.map((v, i) => (
              <li key={i}>{v}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Controller Board Selector */}
      <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2">
        <div className="text-xs font-extrabold text-slate-200">
          0. Kontrol Kartı Seçimi (Wi-Fi/BT Kuralı Geçerlidir)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {BOARD_PRESETS.map((b) => {
            const active = cfg.boardId === b.id;
            return (
              <button
                key={b.id}
                onClick={() => {
                  setCfg({ ...cfg, boardId: b.id });
                  setSimResult(null);
                }}
                className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition ${
                  active
                    ? "border-amber-400 bg-amber-500/15"
                    : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                }`}
              >
                <BoardIllustration board={b} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-white truncate">
                    {b.name}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-2">
                    {b.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual Hardware Pickers: Motors, Wheels, Sensors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Motors with SVG */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-2.5">
          <div className="text-xs font-extrabold text-slate-200">
            1. Motor Seçimi (RPM &amp; Tork)
          </div>
          <div className="space-y-2">
            {MOTOR_PRESETS.map((m) => {
              const active = cfg.motorId === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    setCfg({ ...cfg, motorId: m.id });
                    setSimResult(null);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                    active
                      ? "border-amber-400 bg-amber-500/15"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <MotorIllustration motor={m} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-white truncate">
                      {m.name}
                    </div>
                    <div className="text-[10px] text-amber-300 font-bold">
                      {m.rpm} RPM • {m.voltage} • Tork: {m.torqueLevel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Wheels with Diameter-Scaled SVG + Weight & Battery */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 space-y-3">
          <div className="text-xs font-extrabold text-slate-200">
            2. Tekerlek Çapı &amp; Şasi Ayarları
          </div>
          <div className="grid grid-cols-2 gap-2">
            {WHEEL_PRESETS.map((w) => {
              const active = cfg.wheelId === w.id;
              return (
                <button
                  key={w.id}
                  onClick={() => {
                    setCfg({ ...cfg, wheelId: w.id });
                    setSimResult(null);
                  }}
                  className={`flex flex-col items-center rounded-xl border p-2 text-center transition ${
                    active
                      ? "border-amber-400 bg-amber-500/15"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <WheelIllustration wheel={w} />
                  <div className="text-[11px] font-extrabold text-white mt-1">
                    {w.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Tutuş: {w.grip}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2 pt-1 text-xs">
            <div>
              <div className="flex justify-between font-bold mb-1">
                <span className="text-slate-300">Robot Ağırlığı</span>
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
                max={900}
                step={20}
                value={cfg.weightG}
                onChange={(e) =>
                  setCfg({ ...cfg, weightG: Number(e.target.value) })
                }
                className="w-full accent-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span className="text-slate-400">Boy (mm)</span>
                  <span className="text-sky-300">{cfg.lengthMm}</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={300}
                  step={10}
                  value={cfg.lengthMm}
                  onChange={(e) =>
                    setCfg({ ...cfg, lengthMm: Number(e.target.value) })
                  }
                  className="w-full accent-sky-500"
                />
              </div>
              <div>
                <div className="flex justify-between font-bold mb-1">
                  <span className="text-slate-400">En (mm)</span>
                  <span className="text-sky-300">{cfg.widthMm}</span>
                </div>
                <input
                  type="range"
                  min={80}
                  max={240}
                  step={10}
                  value={cfg.widthMm}
                  onChange={(e) =>
                    setCfg({ ...cfg, widthMm: Number(e.target.value) })
                  }
                  className="w-full accent-sky-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {([2, 3, 4] as const).map((cells) => (
                <button
                  key={cells}
                  onClick={() => setCfg({ ...cfg, batteryCells: cells })}
                  className={`rounded-lg border py-1.5 text-[11px] font-bold ${
                    cfg.batteryCells === cells
                      ? "border-amber-400 bg-amber-500/20 text-amber-200"
                      : "border-slate-800 bg-slate-900 text-slate-400"
                  }`}
                >
                  {cells}S LiPo ({(cells * 3.7).toFixed(1)}V)
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 3. Sensors with SVG + PID + Run */}
        <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="text-xs font-extrabold text-slate-200">
              3. Sensör &amp; Kontrol Yazılımı
            </div>
            {availableSensors.map((s) => {
              const active = cfg.sensorId === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setCfg({ ...cfg, sensorId: s.id });
                    setSimResult(null);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                    active
                      ? "border-amber-400 bg-amber-500/15"
                      : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
                  }`}
                >
                  <SensorIllustration sensor={s} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-white truncate">
                      {s.name}
                    </div>
                    <p className="text-[10px] text-slate-400 line-clamp-2">
                      {s.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {(cfg.category === "line_basic" || cfg.category === "line_pro") && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-300">PID Kontrol</span>
                <button
                  onClick={() => setCfg({ ...cfg, usePid: !cfg.usePid })}
                  className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold ${
                    cfg.usePid
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {cfg.usePid ? "PID Aktif" : "Aç-Kapa"}
                </button>
              </div>
              {cfg.usePid && (
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400">Kp: {cfg.kp.toFixed(1)}</span>
                    <input
                      type="range"
                      min={0.4}
                      max={4.0}
                      step={0.2}
                      value={cfg.kp}
                      onChange={(e) =>
                        setCfg({ ...cfg, kp: Number(e.target.value) })
                      }
                      className="w-full accent-sky-500"
                    />
                  </div>
                  <div>
                    <span className="text-slate-400">Kd: {cfg.kd.toFixed(1)}</span>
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
                </div>
              )}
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

      {/* Live 60fps Rulebook Track Arena */}
      <AnimatedRobotArena
        category={cfg.category}
        passed={
          isRunning
            ? pendingResult?.passedTrack ?? true
            : simResult
            ? simResult.passedTrack
            : null
        }
        isRunning={isRunning}
        speedMs={pendingResult?.linearSpeedMs ?? simResult?.linearSpeedMs ?? 1.0}
        violations={violations}
      />

      {simResult && (
        <div
          className={`rounded-2xl border p-4 space-y-2.5 ${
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
              {cfg.category === "sumo" ? (
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-amber-300 border border-slate-700">
                  İtme Kuvveti: {simResult.pushForceN} N
                </span>
              ) : (
                <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-amber-300 border border-slate-700">
                  Tur Süresi: {simResult.lapTimeSec} sn
                </span>
              )}
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-emerald-300 border border-slate-700">
                Kararlılık: %{simResult.stabilityPct}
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

      {/* Live MEB / Kodelig Robot Code Viewer & Download */}
      {(() => {
        const mebCode = buildMebRobotCode(cfg);
        const downloadMebIno = () => {
          const blob = new Blob([mebCode.code], {
            type: "text/plain;charset=utf-8",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = mebCode.filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);
        };
        return (
          <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                  <Code2 className="h-4 w-4 text-amber-400" />
                  Robotun İçin Hazır Yarışma Kodu ({mebCode.filename})
                </div>
                <p className="text-[11px] text-slate-400">
                  Yukarıda seçtiğin kategori, sensör ve Kp/Kd ayarlarına göre otomatik oluşturulan Arduino/STM32 kodu:
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigator.clipboard?.writeText(mebCode.code)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700 transition"
                >
                  Kopyala
                </button>
                <button
                  onClick={downloadMebIno}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-400 transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  Kodu İndir (.ino)
                </button>
              </div>
            </div>
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-[11px] font-mono leading-relaxed text-amber-100">
              <code>{mebCode.code}</code>
            </pre>
          </div>
        );
      })()}
    </div>
  );
}
