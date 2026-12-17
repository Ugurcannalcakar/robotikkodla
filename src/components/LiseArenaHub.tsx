"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CalendarDays,
  CheckCircle2,
  Code2,
  Cpu,
  Film,
  Flame,
  GitBranch,
  Globe,
  ShieldAlert,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { WeeklyLeaderboard } from "@/components/WeeklyLeaderboard";
import { GradeVideoPlayer } from "@/components/GradeVideoPlayer";
import { DroneRescueGame } from "@/components/games/DroneRescueGame";
import {
  StudentAccount,
  calculateKahootPoints,
  getActiveStudent,
  saveBestWeeklyAttempt,
} from "@/lib/platformStore";
import {
  LISE_TOTAL_WEEKS,
  LiseTab,
  generateLiseWeek,
  getLiseTier,
} from "@/lib/liseEngine";

const TABS: { id: LiseTab; label: string; color: string; icon: typeof Code2 }[] = [
  { id: "algo", label: "Kod & Mantık", color: "bg-indigo-600", icon: Code2 },
  { id: "ai", label: "Yapay Zekâ Lab", color: "bg-violet-600", icon: Brain },
  { id: "ctf", label: "Siber Güvenlik", color: "bg-rose-600", icon: ShieldAlert },
  { id: "system", label: "Arduino / ESP32", color: "bg-sky-600", icon: Cpu },
  { id: "data", label: "Veri Bilimi", color: "bg-emerald-600", icon: BarChart3 },
  { id: "web", label: "Web (HTML/CSS/JS)", color: "bg-amber-500", icon: Globe },
  { id: "git", label: "Git & Proje", color: "bg-slate-800", icon: GitBranch },
];

function sigmoid(z: number): number {
  return 1 / (1 + Math.exp(-z));
}

export function LiseArenaHub() {
  const [week, setWeek] = useState(1);
  const [tab, setTab] = useState<LiseTab>("algo");
  const [solved, setSolved] = useState<string[]>([]);
  const [xp, setXp] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const [activeStudent, setActiveStudent] = useState<StudentAccount | null>(null);
  const taskStartRef = useRef<number>(0);
  const [streak, setStreak] = useState(0);
  const [totalTimeMs, setTotalTimeMs] = useState(0);
  const [lastEarn, setLastEarn] = useState<string | null>(null);
  const [scoreRefresh, setScoreRefresh] = useState(0);
  const [showVideoDrawer, setShowVideoDrawer] = useState(false);
  const [showDroneDrawer, setShowDroneDrawer] = useState(false);

  useEffect(() => {
    setActiveStudent(getActiveStudent());
    taskStartRef.current = Date.now();
  }, []);

  useEffect(() => {
    taskStartRef.current = Date.now();
  }, [week, tab]);

  const liseRank =
    xp >= 4000
      ? "Principal Architect"
      : xp >= 2200
        ? "AI Engineer"
        : xp >= 1200
          ? "Full-Stack Dev"
          : xp >= 500
            ? "Junior Dev"
            : "Engineering Intern";

  // AI Lab states
  const [temp, setTemp] = useState(22);
  const [w1, setW1] = useState(1.2);
  const [w2, setW2] = useState(1.2);
  const [bias, setBias] = useState(-1.8);
  const [x1, setX1] = useState(1);
  const [x2, setX2] = useState(1);

  const weekData = useMemo(() => generateLiseWeek(week), [week]);
  const tierMeta = getLiseTier(week);

  const markSolved = (id: string, pts = 100) => {
    if (solved.includes(id)) return;
    const elapsedMs = Math.max(500, Date.now() - taskStartRef.current);
    const nextStreak = streak + 1;
    const earned = calculateKahootPoints(elapsedMs, 0, nextStreak);
    const gain = Math.max(pts, earned.points);
    const nextXp = xp + gain;
    const nextTime = totalTimeMs + elapsedMs;
    const nextSolved = [...solved, id];

    setStreak(nextStreak);
    setSolved(nextSolved);
    setXp(nextXp);
    setTotalTimeMs(nextTime);
    setLastEarn(`+${gain} Puan (${earned.seconds} sn${earned.streakBonus > 0 ? `, Seri +${earned.streakBonus}` : ""})`);

    if (activeStudent) {
      saveBestWeeklyAttempt({
        student: activeStudent,
        week,
        attemptPoints: nextXp,
        completedCount: nextSolved.length,
        totalTimeMs: nextTime,
      });
      setScoreRefresh((r) => r + 1);
    }
  };

  const selectWeek = (w: number) => {
    setWeek(w);
    setPick(null);
  };

  const nextTabOrWeek = () => {
    const i = TABS.findIndex((t) => t.id === tab);
    setPick(null);
    if (i < TABS.length - 1) setTab(TABS[i + 1].id);
    else if (week < LISE_TOTAL_WEEKS) {
      selectWeek(week + 1);
      setTab("algo");
    }
  };

  const activeQ =
    tab === "algo"
      ? weekData.algo
      : tab === "ctf"
        ? weekData.ctf
        : tab === "system"
          ? weekData.system
          : tab === "web"
            ? weekData.web
            : tab === "git"
              ? weekData.git
              : null;

  const z = Number((w1 * x1 + w2 * x2 + bias).toFixed(2));
  const yHat = sigmoid(z);
  const prediction = yHat >= 0.5 ? 1 : 0;

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 sm:py-8 space-y-5">
      {/* Open Borderless 2-Column Hero matching Homepage & Weekly Plan */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f2942] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm">
              <Code2 className="h-3.5 w-3.5 text-cyan-400" />
              14–18 Yaş • Lise Mühendislik Parkuru
            </span>
            <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-bold ${tierMeta.badge}`}>
              {tierMeta.label}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            Lise <span className="text-indigo-600">Mühendislik &amp; Proje Merkezi</span>
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-600">
            35 hafta × 7 kategori — sıfırdan başlayıp adım adım TEKNOFEST, Yapay Zekâ, Siber Güvenlik ve Web Geliştirme seviyesine çık.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-800 shadow-sm">
              <span className="text-slate-500">Çözülen:</span>
              <span className="text-emerald-600">{solved.length}</span>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-extrabold text-slate-800 shadow-sm">
              <span className="text-slate-500">XP:</span>
              <span className="text-indigo-600">{xp}</span>
            </div>
            <button
              type="button"
              onClick={() => setShowVideoDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-violet-500 transition"
            >
              <Film className="h-3.5 w-3.5" />
              {showVideoDrawer ? "Video Dersleri Kapat ▲" : "Video Dersleri Aç ▶"}
            </button>
            <button
              type="button"
              onClick={() => setShowDroneDrawer((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-600 px-4 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-sky-500 transition"
            >
              <Code2 className="h-3.5 w-3.5" />
              {showDroneDrawer ? "Otonom Drone Kapat ▲" : "Otonom Drone (Python) ▶"}
            </button>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_30px_rgba(15,41,66,0.12)]">
            <img
              src="/images/level-highschool.jpg"
              alt="Lise Mühendislik ve Yapay Zekâ"
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      </div>

      {showVideoDrawer && (
        <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
          <GradeVideoPlayer grade="lise" />
        </div>
      )}

      {showDroneDrawer && <DroneRescueGame />}

      {/* Compact Engineering Rank & Speed Score Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0f2942] px-4 py-2.5 text-white shadow-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 border border-indigo-400/30 px-3 py-1 font-mono text-xs font-bold text-indigo-200">
            <Award className="h-3.5 w-3.5 text-cyan-400" />
            {liseRank}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1 font-mono text-xs font-bold text-amber-300">
            <Flame className="h-3.5 w-3.5" /> Seri: x{streak}
          </span>
          {lastEarn && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 font-mono text-xs font-bold text-emerald-300">
              <Zap className="h-3.5 w-3.5" /> {lastEarn}
            </span>
          )}
        </div>
        {!activeStudent ? (
          <Link
            href="/ogretmen-paneli?mode=student"
            className="rounded-full bg-cyan-500 px-4 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 transition"
          >
            Sıralamaya Girmek İçin Giriş Yap
          </Link>
        ) : (
          <span className="font-mono text-xs font-bold text-emerald-400">
            {activeStudent.name} • Puanlar Kaydediliyor
          </span>
        )}
      </div>

      {/* 35-Week Selector */}
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <CalendarDays className="h-4 w-4 text-indigo-600" />
          <select
            value={week}
            onChange={(e) => selectWeek(Number(e.target.value))}
            className="flex-1 sm:max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-slate-900"
          >
            {Array.from({ length: LISE_TOTAL_WEEKS }, (_, i) => i + 1).map((w) => (
              <option key={w} value={w}>
                {w}. Hafta — {getLiseTier(w).label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {Array.from({ length: LISE_TOTAL_WEEKS }, (_, i) => i + 1).map((w) => {
            const active = w === week;
            return (
              <button
                key={w}
                onClick={() => selectWeek(w)}
                className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                  active
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {w}
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 Category Tabs */}
      <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setPick(null); }}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 px-3.5 py-2 text-xs sm:text-sm font-bold transition ${
                active
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
              }`}
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg text-white ${t.color}`}>
                <Icon className="h-3.5 w-3.5" />
              </span>
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Main Content Card */}
      {tab === "ai" ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          {tierMeta.tier < 3 ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-700">
                  <Sparkles className="h-3.5 w-3.5" /> Yapay Zekâ Mantığına Giriş
                </span>
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Akıllı Sınıflandırıcı: Sıcak mı, Normal mi?
              </h2>
              <p className="text-sm text-slate-600">
                Bilgisayarlar karar verirken eşik değerleri kullanır. Kaydırıcıyı hareket ettirip yapay zekâ kararını izle!
              </p>
              <div className="rounded-2xl bg-slate-950 p-6 text-center space-y-3">
                <p className="font-mono text-4xl font-extrabold text-cyan-300">{temp} °C</p>
                <input type="range" min={10} max={45} value={temp} onChange={(e) => setTemp(Number(e.target.value))} className="w-full max-w-md accent-violet-500" />
                <div>
                  <span className={`inline-block rounded-xl px-5 py-2 text-sm font-extrabold ${temp >= 28 ? "bg-rose-500/20 text-rose-300 border border-rose-500/40" : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"}`}>
                    {temp >= 28 ? "Karar: SICAK → Klimayı Aç (1)" : "Karar: NORMAL → Bekle (0)"}
                  </span>
                </div>
              </div>
              <div className="flex justify-end">
                <button onClick={() => { markSolved(`ai-${week}`, 100); nextTabOrWeek(); }} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
                  Anladım, Sonraki Kategori <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (() => {
            const targetGate: "AND" | "OR" = week % 2 === 0 ? "OR" : "AND";
            const expectedTable =
              targetGate === "AND"
                ? ([[0, 0, 0], [0, 1, 0], [1, 0, 0], [1, 1, 1]] as const)
                : ([[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 1]] as const);
            const matchedRows = expectedTable.filter(
              ([ix1, ix2, exp]) => (sigmoid(w1 * ix1 + w2 * ix2 + bias) >= 0.5 ? 1 : 0) === exp
            ).length;
            const gateLearned = matchedRows === 4;

            return (
              <div className="space-y-5">
                <div className="rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-bold text-violet-900">
                  🎯 <strong>Görev:</strong> Ağırlıkları (<code>w₁, w₂</code>) ve <code>bias</code> değerini ayarlayarak aşağıdaki 4 satırda <strong>{targetGate} ({targetGate === "AND" ? "VE" : "VEYA"})</strong> kapısını nörona öğret! ({matchedRows}/4 doğru)
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="space-y-4">
                    <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                      <Activity className="h-5 w-5 text-violet-600" /> Canlı Yapay Nöron (Perceptron)
                    </h2>
                    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs">
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>w₁</span><span className="text-indigo-600">{w1.toFixed(1)}</span></span>
                        <input type="range" min={-3} max={3} step={0.2} value={w1} onChange={(e) => setW1(Number(e.target.value))} className="w-full accent-indigo-600" />
                      </label>
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>w₂</span><span className="text-indigo-600">{w2.toFixed(1)}</span></span>
                        <input type="range" min={-3} max={3} step={0.2} value={w2} onChange={(e) => setW2(Number(e.target.value))} className="w-full accent-indigo-600" />
                      </label>
                      <label className="block space-y-1">
                        <span className="flex justify-between font-bold text-slate-700"><span>bias</span><span className="text-amber-600">{bias.toFixed(1)}</span></span>
                        <input type="range" min={-4} max={4} step={0.2} value={bias} onChange={(e) => setBias(Number(e.target.value))} className="w-full accent-amber-500" />
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setX1((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border-2 py-2 font-mono text-xs font-bold ${x1 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600"}`}>x₁ = {x1}</button>
                      <button onClick={() => setX2((v) => (v === 1 ? 0 : 1))} className={`flex-1 rounded-xl border-2 py-2 font-mono text-xs font-bold ${x2 ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-600"}`}>x₂ = {x2}</button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="rounded-2xl bg-slate-950 p-4 text-center space-y-1 font-mono text-white">
                      <p className="text-xs text-slate-400">z = ({w1.toFixed(1)}·{x1}) + ({w2.toFixed(1)}·{x2}) + ({bias.toFixed(1)}) = {z}</p>
                      <p className="text-lg font-extrabold text-cyan-300">σ(z) = {(yHat * 100).toFixed(1)}% → Çıkış: {prediction}</p>
                    </div>
                    <table className="w-full overflow-hidden rounded-xl border border-slate-200 text-center font-mono text-xs">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr><th className="py-1.5">x₁</th><th className="py-1.5">x₂</th><th className="py-1.5">Hedef ({targetGate})</th><th className="py-1.5">Nöron</th><th className="py-1.5">Durum</th></tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {expectedTable.map(([a1, a2, exp]) => {
                          const pred = sigmoid(w1 * a1 + w2 * a2 + bias) >= 0.5 ? 1 : 0;
                          const ok = pred === exp;
                          return (
                            <tr key={`${a1}-${a2}`} className={ok ? "bg-emerald-50/70 text-emerald-900" : "bg-rose-50/60 text-rose-800"}>
                              <td className="py-1.5">{a1}</td>
                              <td className="py-1.5">{a2}</td>
                              <td className="py-1.5 font-bold">{exp}</td>
                              <td className="py-1.5 font-bold">{pred}</td>
                              <td className="py-1.5">{ok ? "✓" : "✗"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {gateLearned ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-extrabold text-emerald-900">
                    <span>✓ Tebrikler! Nöron {targetGate} kapısını 4/4 öğrendi! (+300 XP)</span>
                    <button
                      onClick={() => { markSolved(`ai-${week}`, 300); nextTabOrWeek(); }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                    >
                      Sonraki Kategori <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      onClick={nextTabOrWeek}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Şimdilik Atla <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ) : tab === "data" ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">{weekData.data.title}</h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Veri Bilimi</span>
          </div>

          {/* Live SVG Bar Chart */}
          <div className="rounded-2xl bg-slate-950 p-5">
            <svg viewBox="0 0 360 160" className="w-full h-44 sm:h-52">
              {weekData.data.values.map((v, i) => {
                const max = Math.max(...weekData.data.values);
                const h = Math.max(18, (v / max) * 105);
                return (
                  <g key={weekData.data.labels[i]}>
                    <rect x={28 + i * 64} y={130 - h} width="38" height={h} rx="8" fill={v === max ? "#10B981" : "#6366F1"} />
                    <text x={47 + i * 64} y={124 - h} textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="800" fontFamily="monospace">{v}</text>
                    <text x={47 + i * 64} y={148} textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="700">{weekData.data.labels[i]}</text>
                  </g>
                );
              })}
            </svg>
          </div>

          <p className="text-sm sm:text-base font-bold text-slate-800">{weekData.data.prompt}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {weekData.data.options.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  setPick(opt);
                  if (opt === weekData.data.answer) markSolved(weekData.data.id, tierMeta.tier * 100);
                }}
                className={`rounded-2xl border-2 py-3 text-sm font-extrabold transition ${
                  pick === opt
                    ? opt === weekData.data.answer
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-rose-600 bg-rose-600 text-white"
                    : "border-slate-200 bg-white text-slate-900 hover:border-emerald-400"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {pick === weekData.data.answer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-900">
              <span>✓ {weekData.data.explain}</span>
              <button onClick={nextTabOrWeek} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white">
                Sonraki Kategori <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : activeQ ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">{activeQ.tag}</span>
              <h2 className="text-lg font-extrabold text-slate-900">{activeQ.title}</h2>
            </div>
            <span className="text-xs font-bold text-slate-500">{week}. Hafta</span>
          </div>

          <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-xs sm:text-sm text-indigo-900 flex items-start gap-2">
            <Terminal className="h-4 w-4 mt-0.5 shrink-0 text-indigo-600" />
            <span><strong>Kısa Bilgi:</strong> {activeQ.lesson}</span>
          </div>

          {activeQ.code && (
            <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 font-mono text-xs sm:text-sm text-emerald-300 leading-relaxed shadow-inner">
              {activeQ.code.join("\n")}
            </pre>
          )}

          <p className="text-sm sm:text-base font-bold text-slate-900">{activeQ.prompt}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeQ.options.map((opt) => (
              <button
                key={opt}
                onClick={() => {
                  setPick(opt);
                  if (opt === activeQ.answer) markSolved(activeQ.id, tierMeta.tier * 100);
                }}
                className={`rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold transition ${
                  pick === opt
                    ? opt === activeQ.answer
                      ? "border-emerald-600 bg-emerald-600 text-white"
                      : "border-rose-600 bg-rose-600 text-white"
                    : "border-slate-200 bg-white text-slate-900 hover:border-indigo-400 hover:bg-indigo-50"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>

          {pick === activeQ.answer && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs sm:text-sm font-bold text-emerald-900">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" /> {activeQ.explain} (+{tierMeta.tier * 100} XP)
              </span>
              <button onClick={nextTabOrWeek} className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white">
                Sonraki Kategori <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          {pick && pick !== activeQ.answer && (
            <p className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-bold text-rose-700">
              ✗ Olmadı, üstteki kısa bilgiyi okuyup tekrar dene!
            </p>
          )}
        </div>
      ) : null}

      {/* Weekly Engineering Leaderboard */}
      <WeeklyLeaderboard week={week} refreshKey={scoreRefresh} showCta />
    </div>
  );
}
