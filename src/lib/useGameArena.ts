"use client";

import { useEffect, useRef, useState } from "react";
import { getActiveStudent } from "@/lib/platformStore";
import {
  BASIC_LEVEL_TARGET,
  isGameArenaUnlocked,
  markGameArenaUnlocked,
  recordArenaWin,
  type ArenaTier,
} from "@/lib/arenaStore";

export interface UseGameArenaOptions<T extends { id: number }> {
  gameKey: string;
  returnPath: string;
  allItems: T[];
  solvedIds: number[];
  onSolve?: (id: number) => void;
  /** Optional custom generator for Seviye Arenası; if omitted, deterministically picks/mutates from difficulty bands of allItems */
  generateArenaItem?: (tier: ArenaTier, seed: number, allItems: T[]) => T;
}

export function pickTierBandItem<T>(tier: ArenaTier, seed: number, allItems: T[]): T {
  const n = allItems.length;
  if (n === 0) throw new Error("Empty items list");
  // Split pool into 4 progressive difficulty bands
  const band =
    tier === "kolay"
      ? allItems.slice(0, Math.max(4, Math.ceil(n * 0.35)))
      : tier === "orta"
      ? allItems.slice(Math.floor(n * 0.25), Math.max(8, Math.ceil(n * 0.65)))
      : tier === "zor"
      ? allItems.slice(Math.floor(n * 0.5), Math.max(12, Math.ceil(n * 0.88)))
      : allItems.slice(Math.floor(n * 0.68));
  const pool = band.length > 0 ? band : allItems;
  // LCG hash so consecutive seeds never repeat the same item
  const hash = Math.abs((seed * 2654435761) >>> 0);
  const picked = pool[hash % pool.length];
  return picked;
}

export function useGameArena<T extends { id: number }>({
  gameKey,
  returnPath,
  allItems,
  solvedIds,
  onSolve,
  generateArenaItem,
}: UseGameArenaOptions<T>) {
  const basicItems = allItems.slice(0, BASIC_LEVEL_TARGET);
  const [mode, setMode] = useState<"basic" | "infinite">("basic");
  const [tier, setTier] = useState<ArenaTier>("kolay");
  const [infSeed, setInfSeed] = useState(1);
  const [infSolved, setInfSolved] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [modalSignal, setModalSignal] = useState(0);

  const basicDoneCount = basicItems.filter((item) => solvedIds.includes(item.id)).length;
  const firstUnsolvedIdx = basicItems.findIndex((item) => !solvedIds.includes(item.id));
  const maxUnlockedIdx = firstUnsolvedIdx === -1 ? basicItems.length - 1 : firstUnsolvedIdx;

  const [idx, setIdx] = useState(0);
  const syncedInitialIdx = useRef(false);

  // Once solvedIds hydrates from localStorage, jump to the student's current frontier level (so refresh never resets to Level 1)
  useEffect(() => {
    if (!syncedInitialIdx.current && solvedIds.length > 0) {
      syncedInitialIdx.current = true;
      setIdx(maxUnlockedIdx);
    }
  }, [solvedIds.length, maxUnlockedIdx]);

  useEffect(() => {
    const sync = () => {
      const hasStudent = Boolean(getActiveStudent());
      setLoggedIn(hasStudent);
      try {
        const params = new URLSearchParams(window.location.search);
        const wantsArena = params.get("arena") === "1";
        if (hasStudent && (wantsArena || isGameArenaUnlocked(gameKey))) {
          setMode("infinite");
        }
      } catch {
        // ignore
      }
    };
    sync();
    window.addEventListener("rk-auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("rk-auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [gameKey]);

  const currentItem: T =
    mode === "infinite"
      ? generateArenaItem
        ? generateArenaItem(tier, infSeed, allItems)
        : pickTierBandItem(tier, infSeed, allItems)
      : basicItems[Math.min(idx, basicItems.length - 1)] ?? basicItems[0];

  const selectBasicIdx = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx > maxUnlockedIdx) return false;
    setIdx(nextIdx);
    return true;
  };

  const handleWin = () => {
    if (mode === "infinite") {
      setInfSolved((n) => n + 1);
      recordArenaWin(gameKey, tier);
    } else {
      onSolve?.(currentItem.id);
      if (idx >= basicItems.length - 1 || basicDoneCount + 1 >= BASIC_LEVEL_TARGET) {
        markGameArenaUnlocked(gameKey);
      }
    }
  };

  const handleNext = (onReset?: () => void) => {
    if (mode === "infinite") {
      setInfSeed((s) => s + 1);
      onReset?.();
    } else if (idx < basicItems.length - 1) {
      setIdx(idx + 1);
      onReset?.();
    } else {
      markGameArenaUnlocked(gameKey);
      setModalSignal((s) => s + 1);
    }
  };

  const nextLabel =
    mode === "infinite"
      ? "Yeni Oyun"
      : idx < basicItems.length - 1
      ? "Sonraki Bölüm"
      : "Seviye Arenası'na Geç";

  const barProps = {
    gameKey,
    returnPath,
    mode,
    onModeChange: (m: "basic" | "infinite") => setMode(m),
    tier,
    onTierChange: (t: ArenaTier) => {
      setTier(t);
      setInfSeed((s) => s + 1);
    },
    basicDoneCount,
    basicTotal: BASIC_LEVEL_TARGET,
    infiniteSolvedCount: infSolved,
    externalModalSignal: modalSignal,
  };

  return {
    basicItems,
    mode,
    setMode,
    tier,
    setTier,
    infSeed,
    setInfSeed,
    infSolved,
    loggedIn,
    idx,
    setIdx,
    maxUnlockedIdx,
    currentItem,
    selectBasicIdx,
    handleWin,
    handleNext,
    nextLabel,
    barProps,
    isBlockedByGate: mode === "infinite" && !loggedIn,
  };
}
