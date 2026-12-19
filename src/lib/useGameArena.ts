"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

function tierSalt(tier: ArenaTier): number {
  return tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
}

function seededShuffleIndices(len: number, blockSeed: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  let s = (blockSeed * 1664525 + 1013904223) >>> 0;
  for (let i = len - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Picks an item from the tier's difficulty band using a block-shuffled deck so
 * every item in the band is visited before any repeats, and consecutive blocks
 * never repeat the boundary item back-to-back.
 */
export function pickTierBandItem<T>(tier: ArenaTier, seed: number, allItems: T[]): T {
  const n = allItems.length;
  if (n === 0) throw new Error("Empty items list");
  const band =
    tier === "kolay"
      ? allItems.slice(0, Math.max(4, Math.ceil(n * 0.35)))
      : tier === "orta"
      ? allItems.slice(Math.floor(n * 0.25), Math.max(8, Math.ceil(n * 0.65)))
      : tier === "zor"
      ? allItems.slice(Math.floor(n * 0.5), Math.max(12, Math.ceil(n * 0.88)))
      : allItems.slice(Math.floor(n * 0.68));
  const pool = band.length > 0 ? band : allItems;
  const len = pool.length;
  if (len === 1) return pool[0];

  const safeSeed = Math.max(0, Math.floor(Math.abs(seed)));
  const block = Math.floor(safeSeed / len);
  const posInBlock = safeSeed % len;
  const salt = tierSalt(tier);
  const deck = seededShuffleIndices(len, block * 7919 + salt);

  // Prevent boundary repeat between end of previous block and start of current block
  if (block > 0 && posInBlock === 0) {
    const prevDeck = seededShuffleIndices(len, (block - 1) * 7919 + salt);
    if (deck[0] === prevDeck[len - 1]) {
      [deck[0], deck[1]] = [deck[1], deck[0]];
    }
  }
  return pool[deck[posInBlock]];
}

function itemSignature(item: unknown): string {
  if (!item || typeof item !== "object") return String(item);
  const obj = item as Record<string, unknown>;
  const parts: string[] = [];
  for (const key of [
    "question",
    "q",
    "prompt",
    "problem",
    "symptom",
    "story",
    "rule",
    "situation",
    "expr",
    "code",
    "val",
    "target",
    "answer",
    "faultPart",
    "x",
    "y",
    "seq",
    "sequence",
    "steps",
    "pairs",
    "items",
    "buggy",
  ]) {
    if (obj[key] !== undefined) {
      parts.push(`${key}:${JSON.stringify(obj[key])}`);
    }
  }
  if (parts.length > 0) return parts.join("|");
  return `${String(obj.id ?? "")}|${String(obj.title ?? "")}`;
}

export function useGameArena<T extends { id: number }>({
  gameKey,
  returnPath,
  allItems,
  solvedIds,
  onSolve,
  generateArenaItem,
}: UseGameArenaOptions<T>) {
  const basicItems = useMemo(() => allItems.slice(0, BASIC_LEVEL_TARGET), [allItems]);
  const [mode, setMode] = useState<"basic" | "infinite">("basic");
  const [tier, setTier] = useState<ArenaTier>("kolay");
  const [infSeed, setInfSeed] = useState(1);
  const [infSolved, setInfSolved] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [modalSignal, setModalSignal] = useState(0);

  const recentSigsRef = useRef<string[]>([]);
  const seededOnMountRef = useRef(false);

  const basicDoneCount = basicItems.filter((item) => solvedIds.includes(item.id)).length;
  const firstUnsolvedIdx = basicItems.findIndex((item) => !solvedIds.includes(item.id));
  const maxUnlockedIdx = firstUnsolvedIdx === -1 ? basicItems.length - 1 : firstUnsolvedIdx;

  const [idx, setIdx] = useState(0);
  const syncedInitialIdx = useRef(false);

  // Randomize initial arena seed once on client mount so every session starts fresh
  useEffect(() => {
    if (!seededOnMountRef.current) {
      seededOnMountRef.current = true;
      setInfSeed(1 + Math.floor(Math.random() * 899));
    }
  }, []);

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

  const produceArena = (t: ArenaTier, s: number): T =>
    generateArenaItem ? generateArenaItem(t, s, allItems) : pickTierBandItem(t, s, allItems);

  const pickFreshSeed = (targetTier: ArenaTier, baseSeed: number): number => {
    const recent = recentSigsRef.current;
    for (let offset = 1; offset <= 16; offset++) {
      const candidateSeed = baseSeed + offset;
      const candidateItem = produceArena(targetTier, candidateSeed);
      const sig = itemSignature(candidateItem);
      if (!recent.includes(sig)) {
        return candidateSeed;
      }
    }
    return baseSeed + 1;
  };

  const currentItem: T = useMemo(() => {
    if (mode === "infinite") {
      return generateArenaItem
        ? generateArenaItem(tier, infSeed, allItems)
        : pickTierBandItem(tier, infSeed, allItems);
    }
    return basicItems[Math.min(idx, basicItems.length - 1)] ?? basicItems[0];
  }, [mode, tier, infSeed, idx, basicItems, allItems, generateArenaItem]);

  useEffect(() => {
    if (mode !== "infinite") return;
    const sig = itemSignature(currentItem);
    const list = recentSigsRef.current;
    if (list[list.length - 1] !== sig) {
      recentSigsRef.current = [...list.slice(-7), sig];
    }
  }, [mode, currentItem]);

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
      setInfSeed((s) => pickFreshSeed(tier, s));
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
    onModeChange: (m: "basic" | "infinite") => {
      setMode(m);
      if (m === "infinite") {
        setInfSeed((s) => pickFreshSeed(tier, s));
      }
    },
    tier,
    onTierChange: (t: ArenaTier) => {
      setTier(t);
      setInfSeed((s) => pickFreshSeed(t, s));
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
