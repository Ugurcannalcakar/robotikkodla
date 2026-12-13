"use client";

import { useEffect, useState } from "react";
import { Award, Flame, Sparkles, X, Zap } from "lucide-react";
import {
  BADGES,
  BadgeDef,
  GamificationState,
  getLevelInfo,
  loadGamification,
} from "@/lib/gamification";

interface GamificationHUDProps {
  refreshKey?: number;
  celebration?: { text: string; id: number } | null;
}

export function GamificationHUD({ refreshKey = 0, celebration = null }: GamificationHUDProps) {
  const [state, setState] = useState<GamificationState | null>(null);
  const [open, setOpen] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setState(loadGamification());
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
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-lg text-white shadow-sm ${info.current.color}`}
          >
            {info.current.icon}
          </div>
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

        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-extrabold text-orange-700"
            title="Günlük giriş serin"
          >
            <Flame className="h-3.5 w-3.5 text-orange-500" />
            {state.dailyStreak} Gün
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-800 hover:bg-amber-100 transition"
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

      {/* Badges & Level Modal */}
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
