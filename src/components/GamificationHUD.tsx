"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Award, Flame, Gift, Palette, PenTool, RotateCcw, Sparkles, X, Zap } from "lucide-react";
import { RobotAvatar } from "@/components/RobotAvatar";
import {
  BADGES,
  BadgeDef,
  GamificationState,
  SHOP_ITEMS,
  completeDailySurprise,
  getLevelInfo,
  getTodaySurpriseQuestion,
  loadGamification,
  playLevelUpFanfare,
  playSuccessChime,
  playWrongSoft,
  purchaseOrEquipItem,
  solveMistake,
} from "@/lib/gamification";

interface GamificationHUDProps {
  refreshKey?: number;
  celebration?: { text: string; id: number } | null;
}

export function GamificationHUD({ refreshKey = 0, celebration = null }: GamificationHUDProps) {
  const [state, setState] = useState<GamificationState | null>(null);
  const [open, setOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [dailyPick, setDailyPick] = useState<string | null>(null);
  const [mistakeOpen, setMistakeOpen] = useState(false);
  const [mistakePick, setMistakePick] = useState<string | null>(null);
  const [todayStr, setTodayStr] = useState("");
  const [shopMsg, setShopMsg] = useState<string | null>(null);
  const [showBurst, setShowBurst] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setState(loadGamification());
    setTodayStr(new Date().toISOString().slice(0, 10));
  }, [refreshKey]);

  useEffect(() => {
    if (!celebration) return;
    setToast(celebration.text);
    setShowBurst(true);
    const t1 = setTimeout(() => setShowBurst(false), 1800);
    const t2 = setTimeout(() => setToast(null), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [celebration]);

  if (!state) return null;
  const info = getLevelInfo(state.xp);

  return (
    <>
      {/* Compact HUD Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-white px-4 py-2.5 shadow-sm">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => { setDailyOpen(true); setDailyPick(null); }}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold transition ${
              state.dailyChallengeDate === todayStr && todayStr !== ""
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-300 bg-rose-50 text-rose-700 animate-pulse hover:bg-rose-100"
            }`}
          >
            <Gift className="h-3.5 w-3.5" />
            {state.dailyChallengeDate === todayStr && todayStr !== "" ? "Günün ✓" : "Günün +250"}
          </button>
          {state.mistakes.length > 0 && (
            <button
              type="button"
              onClick={() => { setMistakeOpen(true); setMistakePick(null); }}
              className="inline-flex items-center gap-1 rounded-full border border-purple-300 bg-purple-50 px-3 py-1 text-xs font-extrabold text-purple-700 hover:bg-purple-100 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Hata ({state.mistakes.length})
            </button>
          )}
          <Link
            href="/uretim-kosesi"
            className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-extrabold text-teal-700 hover:bg-teal-100 transition"
          >
            <PenTool className="h-3.5 w-3.5" />
            Üretim
          </Link>
          <button
            type="button"
            onClick={() => { setShopOpen(true); setShopMsg(null); }}
            title="Robotunu özelleştir!"
            className="rounded-xl border-2 border-indigo-200 bg-indigo-50 p-0.5 hover:scale-105 transition"
          >
            <RobotAvatar config={state.avatar} size="sm" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                {info.current.name}
              </span>
              <span className="text-[11px] font-bold text-indigo-600">{state.xp} XP</span>
            </div>
            <div className="mt-1 h-1.5 w-32 sm:w-44 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-amber-400 transition-all duration-500"
                style={{ width: `${info.progress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-orange-700"
            title="Günlük giriş serin"
          >
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {state.dailyStreak} Gün
          </span>
          <button
            type="button"
            onClick={() => { setDailyOpen(true); setDailyPick(null); }}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold transition ${
              state.dailyChallengeDate === todayStr && todayStr !== ""
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-rose-300 bg-rose-50 text-rose-700 animate-pulse hover:bg-rose-100"
            }`}
          >
            <Gift className="h-3.5 w-3.5" />
            {state.dailyChallengeDate === todayStr && todayStr !== "" ? "Günün ✓" : "Günün +250"}
          </button>
          {state.mistakes.length > 0 && (
            <button
              type="button"
              onClick={() => { setMistakeOpen(true); setMistakePick(null); }}
              className="inline-flex items-center gap-1 rounded-full border border-purple-300 bg-purple-50 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-purple-700 hover:bg-purple-100 transition"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Hata ({state.mistakes.length})
            </button>
          )}
          <Link
            href="/uretim-kosesi"
            className="inline-flex items-center gap-1 rounded-full border border-teal-200 bg-teal-50 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-teal-700 hover:bg-teal-100 transition"
          >
            <PenTool className="h-3.5 w-3.5" />
            Üretim
          </Link>
          <button
            type="button"
            onClick={() => { setShopOpen(true); setShopMsg(null); }}
            className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 transition"
          >
            <Palette className="h-3.5 w-3.5" />
            Robotum
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-extrabold text-amber-800 hover:bg-amber-100 transition"
          >
            <Award className="h-3.5 w-3.5 text-amber-600" />
            Rozetler ({state.badges.length}/{BADGES.length})
          </button>
        </div>
      </div>

      {/* Confetti Burst + Toast */}
      {showBurst && (
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {["🎉", "⭐", "✨", "🔥", "🎊", "💫", "⚡", "🏆"].map((emoji, i) => (
            <span
              key={emoji}
              className="absolute top-1/3 animate-bounce text-3xl sm:text-4xl"
              style={{
                left: `${10 + i * 11}%`,
                animationDelay: `${(i % 4) * 90}ms`,
              }}
            >
              {emoji}
            </span>
          ))}
        </div>
      )}
      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-extrabold text-white shadow-2xl border border-amber-400">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>{toast}</span>
        </div>
      )}

      {/* Daily Surprise Modal */}
      {dailyOpen && (() => {
        const dq = getTodaySurpriseQuestion();
        const doneToday = state.dailyChallengeDate === todayStr && todayStr !== "";
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setDailyOpen(false)}>
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 mb-1">
                    🎁 Günün Sürpriz Sorusu (+250 XP)
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">{dq.prompt}</h3>
                </div>
                <button type="button" onClick={() => setDailyOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              {doneToday ? (
                <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-center text-sm font-bold text-emerald-800">
                  ✓ Bugünün sürpriz bonusunu zaten kazandın! Yarın yeni soru burada olacak.
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {dq.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setDailyPick(opt);
                        if (opt === dq.answer) {
                          const next = completeDailySurprise();
                          setState(next);
                          playLevelUpFanfare();
                          setShowBurst(true);
                          setToast("🎁 Günün Sorusu! +250 XP Kazandın!");
                          setTimeout(() => setShowBurst(false), 1800);
                          setTimeout(() => setToast(null), 3000);
                        } else {
                          playWrongSoft();
                        }
                      }}
                      className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                        dailyPick === opt
                          ? opt === dq.answer
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-rose-600 bg-rose-600 text-white"
                          : "border-slate-200 bg-white text-slate-900 hover:border-rose-400"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              )}
              {dailyPick && dailyPick !== dq.answer && (
                <p className="text-xs font-bold text-rose-600">✗ Tekrar dene!</p>
              )}
            </div>
          </div>
        );
      })()}

      {/* Mistake Box Modal */}
      {mistakeOpen && state.mistakes.length > 0 && (() => {
        const m = state.mistakes[0];
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setMistakeOpen(false)}>
            <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl space-y-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-start justify-between">
                <div>
                  <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 mb-1">
                    🔁 Hata Kutusu • {m.category} (+50 XP)
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">{m.prompt}</h3>
                </div>
                <button type="button" onClick={() => setMistakeOpen(false)} className="h-9 w-9 inline-flex items-center justify-center rounded-full bg-slate-100 text-slate-600"><X className="h-4 w-4" /></button>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {m.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setMistakePick(opt);
                      if (opt === m.answer) {
                        const next = solveMistake(m.prompt);
                        setState(next);
                        setMistakePick(null);
                        playSuccessChime();
                        setToast("✓ Telafi tamamlandı! +50 XP");
                        setTimeout(() => setToast(null), 2500);
                        if (next.mistakes.length === 0) setMistakeOpen(false);
                      } else {
                        playWrongSoft();
                      }
                    }}
                    className={`rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition ${
                      mistakePick === opt && opt !== m.answer
                        ? "border-rose-600 bg-rose-600 text-white"
                        : "border-slate-200 bg-white text-slate-900 hover:border-purple-400"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Badges & Level Modal */}
      {shopOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setShopOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Palette className="h-5 w-5 text-indigo-600" /> Robot Atölyem
                </h3>
                <p className="text-xs text-slate-500">
                  Kazandığın XP ile robotuna yeni görünüm aç! (Mevcut: <strong>{state.xp} XP</strong>)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShopOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-amber-50 p-4">
              <RobotAvatar config={state.avatar} size="lg" />
              {shopMsg && (
                <p className="mt-2 rounded-full bg-white px-3 py-1 text-xs font-extrabold text-indigo-700 shadow-sm">
                  {shopMsg}
                </p>
              )}
            </div>

            {(["color", "hat", "glasses"] as const).map((slot) => (
              <div key={slot} className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  {slot === "color" ? "Renk" : slot === "hat" ? "Anten / Şapka" : "Gözlük"}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SHOP_ITEMS.filter((it) => it.slot === slot).map((item) => {
                    const owned = state.unlockedItems.includes(item.id) || item.cost === 0;
                    const equipped = state.avatar[slot] === item.value;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          const res = purchaseOrEquipItem(item);
                          setState(res.state);
                          setShopMsg(res.message);
                          if (res.ok) playSuccessChime();
                        }}
                        className={`rounded-xl border-2 px-3 py-2 text-xs font-extrabold transition ${
                          equipped
                            ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                            : owned
                              ? "border-slate-200 bg-white text-slate-800 hover:border-indigo-400"
                              : state.xp >= item.cost
                                ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                                : "border-slate-200 bg-slate-50 text-slate-400"
                        }`}
                      >
                        {item.label}
                        <span className="block text-[10px] font-bold">
                          {equipped ? "✓ Takılı" : owned ? "Tak" : `${item.cost} XP`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <Award className="h-5 w-5 text-amber-500" /> Rozet Koleksiyonum
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Toplam {state.totalSolved} görev çözüldü • En iyi seri: {state.bestStreak}x
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BADGES.map((b: BadgeDef) => {
                const unlocked = state.badges.includes(b.id);
                return (
                  <div
                    key={b.id}
                    className={`flex flex-col items-center rounded-2xl border-2 p-3 text-center transition ${
                      unlocked
                        ? "border-amber-300 bg-amber-50"
                        : "border-slate-200 bg-slate-50 opacity-50 grayscale"
                    }`}
                  >
                    <span className="text-3xl mb-1">{b.icon}</span>
                    <p className="text-[11px] font-extrabold text-slate-900">{b.title}</p>
                    <p className="text-[10px] text-slate-600 leading-tight mt-0.5">{b.desc}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-indigo-50 border border-indigo-200 px-3.5 py-2.5 text-xs font-semibold text-indigo-800 flex items-center gap-2">
              <Zap className="h-4 w-4 shrink-0 text-indigo-600" />
              {info.next
                ? `Sonraki seviye (${info.next.icon} ${info.next.name}) için ${info.next.minXp - state.xp} XP kaldı!`
                : "Tebrikler! En yüksek seviye olan Robotik Efsanesi oldun!"}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
