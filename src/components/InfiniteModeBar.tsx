"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Sparkles, Swords, Target, Trophy, X } from "lucide-react";
import { getActiveStudent } from "@/lib/platformStore";
import { DIFFICULTY_XP } from "@/lib/gamification";
import {
  getGameArenaStats,
  isGameArenaUnlocked,
  markGameArenaUnlocked,
  recordArenaWin,
  type ArenaTier,
} from "@/lib/arenaStore";

export type InfiniteTier = ArenaTier;

export const INFINITE_TIERS: {
  id: InfiniteTier;
  label: string;
  rank: string;
  xp: number;
  activeClass: string;
  idleClass: string;
}[] = [
  {
    id: "kolay",
    label: "Kolay",
    rank: "Çırak",
    xp: DIFFICULTY_XP.kolay,
    activeClass: "border-emerald-600 bg-emerald-600 text-white shadow-sm",
    idleClass: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400",
  },
  {
    id: "orta",
    label: "Orta",
    rank: "Kaşif",
    xp: DIFFICULTY_XP.orta,
    activeClass: "border-sky-600 bg-sky-600 text-white shadow-sm",
    idleClass: "border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-400",
  },
  {
    id: "zor",
    label: "Zor",
    rank: "Usta",
    xp: DIFFICULTY_XP.zor,
    activeClass: "border-amber-500 bg-amber-500 text-white shadow-sm",
    idleClass: "border-amber-200 bg-amber-50 text-amber-900 hover:border-amber-400",
  },
  {
    id: "ultra",
    label: "Ultra Zor",
    rank: "Şampiyon",
    xp: DIFFICULTY_XP.ultra,
    activeClass: "border-violet-600 bg-violet-600 text-white shadow-sm",
    idleClass: "border-violet-200 bg-violet-50 text-violet-900 hover:border-violet-400",
  },
];

export { recordArenaWin };

export function markArenaUnlocked(gameKey: string) {
  markGameArenaUnlocked(gameKey);
}

export function isArenaPermanentlyUnlocked(gameKey: string): boolean {
  return isGameArenaUnlocked(gameKey);
}

interface InfiniteModeBarProps {
  gameKey: string;
  returnPath: string;
  mode: "basic" | "infinite";
  onModeChange: (mode: "basic" | "infinite") => void;
  tier: InfiniteTier;
  onTierChange: (tier: InfiniteTier) => void;
  basicDoneCount: number;
  basicTotal?: number;
  infiniteSolvedCount: number;
  externalModalSignal?: number;
}

export function InfiniteModeBar({
  gameKey,
  returnPath,
  mode,
  onModeChange,
  tier,
  onTierChange,
  basicDoneCount,
  basicTotal = 15,
  infiniteSolvedCount,
  externalModalSignal = 0,
}: InfiniteModeBarProps) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [permanentlyUnlocked, setPermanentlyUnlocked] = useState(false);
  const [savedArenaPlays, setSavedArenaPlays] = useState(0);
  const [modalType, setModalType] = useState<null | "needBasic" | "needLogin" | "celebrate">(null);
  const prevDoneRef = useRef<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const hasStudent = Boolean(getActiveStudent());
      setLoggedIn(hasStudent);
      const unlocked = isArenaPermanentlyUnlocked(gameKey) || basicDoneCount >= basicTotal;
      setPermanentlyUnlocked(unlocked);
      setSavedArenaPlays(getGameArenaStats(gameKey).arenaPlays);
    };
    sync();
    window.addEventListener("rk-auth-changed", sync);
    window.addEventListener("rk-arena-stats-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("rk-auth-changed", sync);
      window.removeEventListener("rk-arena-stats-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [gameKey, basicDoneCount, basicTotal]);

  // One-time unlock persist & celebration popup the moment the user finishes 15/15
  useEffect(() => {
    if (basicDoneCount >= basicTotal) {
      markArenaUnlocked(gameKey);
      if (prevDoneRef.current !== null && prevDoneRef.current < basicTotal) {
        setModalType(getActiveStudent() ? "celebrate" : "needLogin");
      }
    }
    prevDoneRef.current = basicDoneCount;
  }, [gameKey, basicDoneCount, basicTotal]);

  const basicCompleted = permanentlyUnlocked || basicDoneCount >= basicTotal;
  const canEnterArena = basicCompleted && loggedIn;

  useEffect(() => {
    if (externalModalSignal > 0) {
      if (!basicCompleted) {
        setModalType("needBasic");
      } else if (!loggedIn) {
        setModalType("needLogin");
      } else {
        onModeChange("infinite");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalModalSignal]);

  const handleArenaClick = () => {
    if (!basicCompleted) {
      setModalType("needBasic");
      return;
    }
    if (!loggedIn) {
      setModalType("needLogin");
      return;
    }
    onModeChange("infinite");
  };

  const loginHref = `/ogretmen-paneli?mode=student&returnTo=${encodeURIComponent(returnPath)}`;
  const pct = Math.min(100, Math.round((Math.min(basicDoneCount, basicTotal) / basicTotal) * 100));

  return (
    <>
      <div className="rounded-3xl border border-slate-200 bg-white p-3 sm:p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-2xl border border-slate-200 bg-slate-50 p-1 gap-1">
            <button
              type="button"
              onClick={() => onModeChange("basic")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                mode === "basic"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              Temel Parkur ({Math.min(basicDoneCount, basicTotal)}/{basicTotal})
              {basicCompleted && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
            </button>
            <button
              type="button"
              onClick={handleArenaClick}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
                mode === "infinite" && canEnterArena
                  ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-indigo-700"
              }`}
            >
              <Swords className="h-3.5 w-3.5" />
              Seviye Arenası (4 Zorluk)
              {!canEnterArena && <Lock className="h-3 w-3 opacity-75" />}
            </button>
          </div>

          {mode === "infinite" && canEnterArena && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-extrabold text-amber-900">
              <Trophy className="h-3.5 w-3.5 text-amber-500" />
              Toplam Arena: {Math.max(savedArenaPlays, infiniteSolvedCount)} Oyun
            </span>
          )}
        </div>

        {mode === "infinite" && canEnterArena && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {INFINITE_TIERS.map((t) => {
              const active = tier === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onTierChange(t.id)}
                  className={`flex flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition ${
                    active ? t.activeClass : t.idleClass
                  }`}
                >
                  <span className="text-xs font-black">{t.label}</span>
                  <span className={`text-[10px] font-bold ${active ? "text-white/90" : "opacity-75"}`}>
                    {t.rank} • +{t.xp} XP
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Prominent Pop-up Modal */}
      {modalType && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
          onClick={() => setModalType(null)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 sm:p-7 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalType(null)}
              aria-label="Kapat"
              className="absolute right-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
            >
              <X className="h-5 w-5" />
            </button>

            {modalType === "needBasic" ? (
              <>
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
                    <Lock className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    Önce Temel Parkur&apos;u Tamamla!
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    <strong>Seviye Arenası</strong>&apos;ndaki Kolay, Orta, Zor ve Ultra Zor seviyelerini açmak için önce{" "}
                    <strong>{basicTotal} bölümlük Temel Parkur</strong>&apos;u sırayla tamamlaman gerekiyor.
                  </p>
                </div>

                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-amber-950">
                    <span>Temel Parkur İlerlemen</span>
                    <span>
                      {Math.min(basicDoneCount, basicTotal)} / {basicTotal} Bölüm
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-amber-200/70">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-semibold text-amber-800">
                    15 bölümü bir kez tamamladığında Seviye Arenası hesabında kalıcı olarak açılır!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setModalType(null);
                    onModeChange("basic");
                  }}
                  className="w-full rounded-2xl bg-slate-900 px-5 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-slate-800 transition"
                >
                  Temel Parkur&apos;a Devam Et →
                </button>
              </>
            ) : modalType === "celebrate" ? (
              <>
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
                    <Trophy className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    Tebrikler! Temel Parkur Tamamlandı!
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    15 bölümün tamamını başarıyla bitirdin! Artık <strong>Seviye Arenası</strong>&apos;nda{" "}
                    <strong>Kolay, Orta, Zor ve Ultra Zor</strong> seviyelerinde sınırsız yarışabilirsin.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  {INFINITE_TIERS.map((t) => (
                    <div
                      key={t.id}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold ${t.idleClass}`}
                    >
                      {t.label} • <span className="opacity-75">+{t.xp} XP</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setModalType(null);
                      onModeChange("infinite");
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 transition"
                  >
                    <Swords className="h-4 w-4" />
                    Seviye Arenası&apos;na Gir →
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                  >
                    Temel Parkur&apos;da Kal
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center text-center space-y-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg">
                    <Sparkles className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">
                    Seviye Arenası İçin Giriş Yap!
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Harika! Temel Parkur&apos;u tamamladın. <strong>Kolay, Orta, Zor ve Ultra Zor</strong> seviyelerinde sınırsız yeni oyun açmak için öğrenci hesabınla giriş yap veya hemen kayıt ol.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  {INFINITE_TIERS.map((t) => (
                    <div
                      key={t.id}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold ${t.idleClass}`}
                    >
                      {t.label} • <span className="opacity-75">{t.rank}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  <Link
                    href={loginHref}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-md hover:from-indigo-700 hover:to-violet-700 transition"
                  >
                    <Sparkles className="h-4 w-4" />
                    Giriş Yap / Kayıt Ol →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 transition"
                  >
                    Şimdilik Kapat
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}

interface BasicLevelStripProps<T extends { id: number }> {
  items: T[];
  activeIdx: number;
  maxUnlockedIdx: number;
  solvedIds: number[];
  onSelect: (idx: number) => void;
  getLabel?: (item: T) => string;
  accent?: "sky" | "emerald" | "amber" | "purple" | "rose" | "indigo" | "teal" | "cyan" | "orange";
}

const ACCENT_ACTIVE: Record<NonNullable<BasicLevelStripProps<{ id: number }>["accent"]>, string> = {
  sky: "border-sky-500 bg-sky-100 text-sky-950",
  emerald: "border-emerald-500 bg-emerald-100 text-emerald-950",
  amber: "border-amber-500 bg-amber-100 text-amber-950",
  purple: "border-purple-500 bg-purple-100 text-purple-950",
  rose: "border-rose-500 bg-rose-100 text-rose-950",
  indigo: "border-indigo-500 bg-indigo-100 text-indigo-950",
  teal: "border-teal-500 bg-teal-100 text-teal-950",
  cyan: "border-cyan-500 bg-cyan-100 text-cyan-950",
  orange: "border-orange-500 bg-orange-100 text-orange-950",
};

export function BasicLevelStrip<T extends { id: number }>({
  items,
  activeIdx,
  maxUnlockedIdx,
  solvedIds,
  onSelect,
  getLabel,
  accent = "sky",
}: BasicLevelStripProps<T>) {
  return (
    <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
      {items.map((item, i) => {
        const locked = i > maxUnlockedIdx;
        const solved = solvedIds.includes(item.id);
        return (
          <button
            key={item.id}
            type="button"
            disabled={locked}
            onClick={() => !locked && onSelect(i)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold transition ${
              locked
                ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-65"
                : i === activeIdx
                ? ACCENT_ACTIVE[accent]
                : solved
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {locked ? (
              <Lock className="h-3 w-3" />
            ) : solved ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : null}
            {getLabel ? getLabel(item) : String(item.id)}
          </button>
        );
      })}
    </div>
  );
}
