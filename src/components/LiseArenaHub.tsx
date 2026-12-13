"use client";

import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  Lock,
  ShieldAlert,
  Terminal,
} from "lucide-react";

type LiseTab = "algo" | "ai" | "ctf" | "system";

const ALGO_PROBLEMS = [
  {
    id: "a1",
    diff: "Easy",
    tag: "Big-O",
    title: "İkili Arama (Binary Search) Karmaşıklığı",
    code: [
      "def binary_search(arr, target):",
      "    low, high = 0, len(arr) - 1",
      "    while low <= high:",
      "        mid = (low + high) // 2",
      "        if arr[mid] == target: return mid",
      "        elif arr[mid] < target: low = mid + 1",
      "        else: high = mid - 1",
      "    return -1",
    ],
    prompt: "1.024 elemanlı sıralı bir dizide hedefi bulmak için en fazla kaç karşılaştırma gerekir?",
    options: ["10", "512", "1024", "100"],
    answer: "10",
    explain: "O(log₂ n) karmaşıklığında log₂(1024) = 10 adımda arama tamamlanır.",
  },
  {
    id: "a2",
    diff: "Medium",
    tag: "Bitwise",
    title: "Bitwise XOR Özelliği",
    code: [
      "int arr[] = {4, 1, 2, 1, 2};",
      "int ans = 0;",
      "for (int x : arr) ans ^= x;",
      "// ans = ?",
    ],
    prompt: "Döngü bittiğinde `ans` değişkeninin değeri nedir?",
    options: ["0", "2", "4", "10"],
    answer: "4",
    explain: "Aynı sayılar XOR ile sıfırlanır (a ^ a = 0). Geriye sadece tek olan 4 kalır.",
  },
  {
    id: "a3",
    diff: "Hard",
    tag: "Recursion",
    title: "Özyinelemeli Çağrı Sayısı",
    code: [
      "int fib(int n) {",
      "  if (n <= 1) return n;",
      "  return fib(n-1) + fib(n-2);",
      "}",
      "// fib(5) kaç döndürür?",
    ],
    prompt: "`fib(5)` çağrısının dönüş değeri nedir?",
    options: ["3", "5", "8", "13"],
    answer: "5",
    explain: "0, 1, 1, 2, 3, 5 → fib(5) = 5.",
  },
  {
    id: "a4",
    diff: "Medium",
    tag: "Two Pointer",
    title: "Zaman Karmaşıklığı Analizi",
    code: [
      "for (int i = 0; i < n; i++) {",
      "  for (int j = i; j < n; j *= 2) {",
      "    // O(1) işlem (j >= 1 varsayılsın)",
      "  }",
      "}",
    ],
    prompt: "Bu iç içe döngünün zaman karmaşıklığı nedir?",
    options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
    answer: "O(n log n)",
    explain: "Dış döngü n kez, iç döngü her seferinde 2'ye katlandığı için log n kez çalışır.",
  },
];

const CTF_CHALLENGES = [
  {
    id: "c1",
    cat: "Crypto",
    title: "Sezar Şifresi (Shift -3)",
    prompt: "Şifreli metin: `URERW`. Her harfi alfabede 3 geri kaydırarak gizli kelimeyi bul (büyük/küçük fark etmez).",
    hint: "U → R, R → O, E → B...",
    answer: "robot",
    explain: "U-3=R, R-3=O, E-3=B, R-3=O, W-3=T → ROBOT! Sezar şifresi klasik yer değiştirme şifresidir.",
  },
  {
    id: "c2",
    cat: "Web Sec",
    title: "SQL Injection Tespiti",
    prompt: "Hangi kullanıcı girdisi giriş doğrulamasını (auth bypass) kırmak için kullanılan klasik SQL Injection örneğidir?",
    options: ["admin@site.com", "' OR '1'='1", "https://robotikkodla.com", "password123!"],
    answer: "' OR '1'='1",
    explain: "Parametreli sorgu (prepared statement) kullanılmayan SQL'de `' OR '1'='1` koşulu her zaman true döner.",
  },
  {
    id: "c3",
    cat: "Encoding",
    title: "Hexadecimal → Decimal",
    prompt: "`0x1F` onaltılık (hex) sayısının onluk tabandaki karşılığı nedir?",
    hint: "1 × 16 + 15 = ?",
    answer: "31",
    explain: "Hex tabanında 1×16 + F(15) = 31.",
  },
];

const SYSTEM_QUESTIONS = [
  {
    id: "s1",
    topic: "Haberleşme Protokolleri",
    title: "ESP32 & Çoklu Sensör Mimarisi",
    prompt: "Tek hat üzerinde (sadece SDA ve SCL - 2 kablo) 5 farklı sensörü aynı ESP32'ye bağlamak için hangi protokol en uygundur?",
    options: ["I2C", "Analog ADC", "PWM", "RS-232"],
    answer: "I2C",
    explain: "I2C sadece 2 kabloyla (SDA, SCL) adresleme sayesinde onlarca cihazı aynı hatta bağlar.",
  },
  {
    id: "s2",
    topic: "Kontrol Teorisi",
    title: "PID Kontrolcü Bileşenleri",
    prompt: "Çizgi izleyen bir robotun hedef çizgi etrafındaki salınımını (titreme / overshoot) azaltan PID terimi hangisidir?",
    options: ["D (Türev / Derivative)", "Sadece sabit gecikme", "Rastgele gürültü", "Baud rate"],
    answer: "D (Türev / Derivative)",
    explain: "D (Derivative) hatanın değişim hızını ölçüp frenleme etkisi yaparak salınımı sönümler.",
  },
  {
    id: "s3",
    topic: "Güç & Batarya",
    title: "TEKNOFEST LiPo Güvenliği",
    prompt: "3S LiPo bataryanın tam şarjlı nominal voltajı yaklaşık kaç V'tur?",
    options: ["3.7 V", "7.4 V", "12.6 V", "24.0 V"],
    answer: "12.6 V",
    explain: "Her hücre tam şarjda 4.2V'tur → 3 × 4.2V = 12.6V (nominal 11.1V).",
  },
];

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function LiseArenaHub() {
  const [tab, setTab] = useState<LiseTab>("algo");
  const [solved, setSolved] = useState<string[]>([]);
  const [xp, setXp] = useState(0);

  // Algo state
  const [algoIdx, setAlgoIdx] = useState(0);
  const [algoPick, setAlgoPick] = useState<string | null>(null);

  // AI Perceptron state
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(1.2);
  const [bias, setBias] = useState(-1.8);
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(1);

  // CTF state
  const [ctfIdx, setCtfIdx] = useState(0);
  const [ctfInput, setCtfInput] = useState("");
  const [ctfMsg, setCtfMsg] = useState<string | null>(null);

  // System Design state
  const [sysIdx, setSysIdx] = useState(0);
  const [sysPick, setSysPick] = useState<string | null>(null);

  const markSolved = (id: string, pts = 150) => {
    if (solved.includes(id)) return;
    setSolved((s) => [...s, id]);
    setXp((v) => v + pts);
  };

  const a = ALGO_PROBLEMS[algoIdx];
  const c = CTF_CHALLENGES[ctfIdx];
  const s = SYSTEM_QUESTIONS[sysIdx];

  const z = Number((w1 * x1 + w2 * x2 + bias).toFixed(2));
  const yHat = sigmoid(z);
  const prediction = yHat >= 0.5 ? 1 : 0;

  // Check if current perceptron weights solve OR gate for all 4 truth table rows
  const isOrSolved = [
    [0, 0, 0],
    [0, 1, 1],
    [1, 0, 1],
    [1, 1, 1],
  ].every(([ix1, ix2, exp]) => (sigmoid(w1 * ix1 + w2 * ix2 + bias) >= 0.5 ? 1 : 0) === exp);

  const isAndSolved = [
    [0, 0, 0],
    [0, 1, 0],
    [1, 0, 0],
    [1, 1, 1],
  ].every(([ix1, ix2, exp]) => (sigmoid(w1 * ix1 + w2 * ix2 + bias) >= 0.5 ? 1 : 0) === exp);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        {/* Top Engineering Header */}
        <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-mono font-bold text-cyan-300">
              <Lock className="h-3.5 w-3.5" />
              PRIVATE_PREVIEW • LISE (14–18)
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              robotikkodla<span className="text-cyan-400">::engineering_arena</span>
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Algoritma & Big-O • Yapay Zekâ (Perceptron) • Siber Güvenlik CTF • ESP32 / TEKNOFEST Sistem Mimarisi
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 font-mono">
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-center">
              <p className="text-[10px] text-slate-500 uppercase">Solved</p>
              <p className="text-lg font-bold text-emerald-400">{solved.length}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950 px-4 py-2 text-center">
              <p className="text-[10px] text-slate-500 uppercase">Rank XP</p>
              <p className="text-lg font-bold text-cyan-400">{xp}</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "algo" as LiseTab, label: "Algoritma & Big-O", icon: Code2 },
            { id: "ai" as LiseTab, label: "AI Perceptron Lab", icon: Brain },
            { id: "ctf" as LiseTab, label: "Siber CTF Terminal", icon: ShieldAlert },
            { id: "system" as LiseTab, label: "ESP32 / TEKNOFEST", icon: Cpu },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* 1. ALGORITHMS & BIG-O */}
        {tab === "algo" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                  {a.diff}
                </span>
                <span className="rounded-md bg-slate-800 px-2.5 py-0.5 font-mono text-xs text-slate-300">
                  {a.tag}
                </span>
                <h2 className="text-lg font-bold text-white">{a.title}</h2>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {algoIdx + 1} / {ALGO_PROBLEMS.length}
              </span>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed">
              {a.code.join("\n")}
            </pre>

            <p className="text-sm font-medium text-slate-200">{a.prompt}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {a.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setAlgoPick(opt);
                    if (opt === a.answer) markSolved(a.id, 150);
                  }}
                  className={`rounded-xl border px-4 py-3 font-mono text-sm font-bold transition ${
                    algoPick === opt
                      ? opt === a.answer
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-rose-500 bg-rose-500/20 text-rose-300"
                      : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-500"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {algoPick === a.answer && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200">
                <span><strong>ACCEPTED:</strong> {a.explain} (+150 XP)</span>
                {algoIdx < ALGO_PROBLEMS.length - 1 && (
                  <button
                    onClick={() => { setAlgoIdx((i) => i + 1); setAlgoPick(null); }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Next Problem <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. AI PERCEPTRON LAB */}
        {tab === "ai" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Activity className="h-5 w-5 text-cyan-400" /> Canlı Yapay Nöron (Perceptron)
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Ağırlıkları (<code>w₁, w₂</code>) ve eşiği (<code>bias</code>) ayarlayarak nöronun <strong>AND</strong> veya <strong>OR</strong> kapısını öğrenmesini sağla.
                </p>
              </div>

              <div className="space-y-3 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs">
                <label className="block space-y-1">
                  <span className="flex justify-between text-slate-300"><span>w₁ (Ağırlık 1)</span><span className="text-cyan-400">{w1.toFixed(1)}</span></span>
                  <input type="range" min={-3} max={3} step={0.2} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full accent-cyan-500" />
                </label>
                <label className="block space-y-1">
                  <span className="flex justify-between text-slate-300"><span>w₂ (Ağırlık 2)</span><span className="text-cyan-400">{w2.toFixed(1)}</span></span>
                  <input type="range" min={-3} max={3} step={0.2} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full accent-cyan-500" />
                </label>
                <label className="block space-y-1">
                  <span className="flex justify-between text-slate-300"><span>b (Bias)</span><span className="text-amber-400">{bias.toFixed(1)}</span></span>
                  <input type="range" min={-4} max={4} step={0.2} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full accent-amber-500" />
                </label>
              </div>

              <div className="flex items-center gap-3">
                <button onClick={() => setX1((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border py-2 font-mono text-xs font-bold ${x1 ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-slate-700 bg-slate-950 text-slate-400"}`}>
                  x₁ = {x1}
                </button>
                <button onClick={() => setX2((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border py-2 font-mono text-xs font-bold ${x2 ? "border-emerald-500 bg-emerald-500 text-emerald-300" : "border-slate-700 bg-slate-950 text-slate-400"}`}>
                  x₂ = {x2}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${isAndSolved ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-slate-800 bg-slate-950 text-slate-500"}`}>
                  {isAndSolved ? "✓ AND Öğrenildi" : "AND Henüz Yok"}
                </span>
                <span className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-bold ${isOrSolved ? "border-emerald-500 bg-emerald-500/20 text-emerald-300" : "border-slate-800 bg-slate-950 text-slate-500"}`}>
                  {isOrSolved ? "✓ OR Öğrenildi" : "OR Henüz Yok"}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between space-y-4">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-center space-y-2 font-mono">
                <p className="text-xs text-slate-400">z = ({w1.toFixed(1)}·{x1}) + ({w2.toFixed(1)}·{x2}) + ({bias.toFixed(1)})</p>
                <p className="text-3xl font-extrabold text-cyan-300">z = {z}</p>
                <p className="text-sm text-slate-300">σ(z) = {(yHat * 100).toFixed(1)}%</p>
                <p className={`inline-block rounded-lg px-4 py-1 text-sm font-bold ${prediction ? "bg-emerald-500/20 text-emerald-300" : "bg-slate-800 text-slate-400"}`}>
                  Çıkış (ŷ) = {prediction}
                </p>
              </div>

              <table className="w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950 text-center font-mono text-xs">
                <thead className="bg-slate-900 text-slate-400">
                  <tr><th className="py-2">x₁</th><th className="py-2">x₂</th><th className="py-2">σ(z)</th><th className="py-2">ŷ</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {([[0, 0], [0, 1], [1, 0], [1, 1]] as const).map(([a1, a2]) => {
                    const out = sigmoid(w1 * a1 + w2 * a2 + bias);
                    const pred = out >= 0.5 ? 1 : 0;
                    return (
                      <tr key={`${a1}-${a2}`} className={a1 === x1 && a2 === x2 ? "bg-cyan-500/15 text-cyan-200 font-bold" : "text-slate-300"}>
                        <td className="py-1.5">{a1}</td>
                        <td className="py-1.5">{a2}</td>
                        <td className="py-1.5">{(out * 100).toFixed(0)}%</td>
                        <td className="py-1.5">{pred}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. CYBERSECURITY CTF TERMINAL */}
        {tab === "ctf" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 p-6 font-mono space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-cyan-400 text-sm font-bold">
                <Terminal className="h-4 w-4" /> root@robotikkodla:~/ctf/{c.cat.toLowerCase()}
              </div>
              <span className="text-xs text-slate-500">{ctfIdx + 1} / {CTF_CHALLENGES.length}</span>
            </div>

            <h2 className="text-lg font-bold text-white">{c.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300">{c.prompt}</p>
            {c.hint && <p className="text-xs text-amber-400">hint: {c.hint}</p>}

            {c.options ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {c.options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt === c.answer) {
                        markSolved(c.id, 200);
                        setCtfMsg(`✓ FLAG CAPTURED! ${c.explain}`);
                      } else {
                        setCtfMsg("✗ ACCESS DENIED — tekrar dene.");
                      }
                    }}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-left text-xs sm:text-sm text-slate-200 hover:border-cyan-500"
                  >
                    $ {opt}
                  </button>
                ))}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (ctfInput.trim().toLowerCase() === c.answer.toLowerCase()) {
                    markSolved(c.id, 200);
                    setCtfMsg(`✓ FLAG CAPTURED! ${c.explain}`);
                  } else {
                    setCtfMsg("✗ Yanlış anahtar. Tekrar dene.");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  value={ctfInput}
                  onChange={(e) => setCtfInput(e.target.value)}
                  placeholder="cevabı yaz..."
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-emerald-300 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                />
                <button type="submit" className="rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-cyan-500">
                  SUBMIT
                </button>
              </form>
            )}

            {ctfMsg && (
              <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs text-emerald-300">
                {ctfMsg}
              </div>
            )}

            <div className="flex justify-end pt-2">
              {ctfIdx < CTF_CHALLENGES.length - 1 && (
                <button
                  onClick={() => { setCtfIdx((i) => i + 1); setCtfInput(""); setCtfMsg(null); }}
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-700"
                >
                  Next Challenge <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* 4. ESP32 / TEKNOFEST SYSTEM DESIGN */}
        {tab === "system" && (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="inline-block rounded-md bg-indigo-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-indigo-300 mb-1">
                  {s.topic}
                </span>
                <h2 className="text-lg font-bold text-white">{s.title}</h2>
              </div>
              <span className="font-mono text-xs text-slate-500">{sysIdx + 1} / {SYSTEM_QUESTIONS.length}</span>
            </div>

            <p className="text-sm text-slate-200">{s.prompt}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {s.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    setSysPick(opt);
                    if (opt === s.answer) markSolved(s.id, 180);
                  }}
                  className={`rounded-xl border px-4 py-3 text-left text-sm font-bold transition ${
                    sysPick === opt
                      ? opt === s.answer
                        ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                        : "border-rose-500 bg-rose-500/20 text-rose-300"
                      : "border-slate-700 bg-slate-950 text-slate-200 hover:border-indigo-500"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            {sysPick === s.answer && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs sm:text-sm text-emerald-200">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4" /> {s.explain}</span>
                {sysIdx < SYSTEM_QUESTIONS.length - 1 && (
                  <button
                    onClick={() => { setSysIdx((i) => i + 1); setSysPick(null); }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white"
                  >
                    Next <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
