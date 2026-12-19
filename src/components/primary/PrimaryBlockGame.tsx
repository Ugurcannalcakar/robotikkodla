"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, GripVertical, Lightbulb, Lock, Play, Repeat, RotateCcw, Star, Trash2 } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import {
  InfiniteModeBar,
  isArenaPermanentlyUnlocked,
  markArenaUnlocked,
  recordArenaWin,
  type InfiniteTier,
} from "@/components/InfiniteModeBar";
import { getActiveStudent } from "@/lib/platformStore";
import {
  GemSprite,
  GoalFlagSprite,
  RobotSprite,
  WallSprite,
} from "@/components/GameSprites";

type Cmd = "FWD" | "LEFT" | "RIGHT";
type Heading = 0 | 1 | 2 | 3; // 0: right, 1: down, 2: left, 3: up
type RepeatCount = 1 | 2 | 3 | 4 | 5 | 6;
type BlockItem = { id: string; cmd: Cmd; repeat: RepeatCount };

interface BlockLevel {
  id: number;
  title: string;
  story: string;
  start: { x: number; y: number; h: Heading };
  goal: { x: number; y: number };
  walls: { x: number; y: number }[];
  gems: { x: number; y: number }[];
  maxBlocks: number;
  allowLoops: boolean;
}

const LEVELS: BlockLevel[] = [
  { id: 1, title: "1. İlk Hareket", story: "Robotu 3 adım ileri götürerek bayrağa ulaştır!", start: { x: 0, y: 2, h: 0 }, goal: { x: 3, y: 2 }, walls: [], gems: [], maxBlocks: 5, allowLoops: false },
  { id: 2, title: "2. Sağa Dönüş", story: "İleri git, sağa dön ve bayrağı yakala!", start: { x: 0, y: 0, h: 0 }, goal: { x: 2, y: 2 }, walls: [{ x: 1, y: 1 }], gems: [{ x: 2, y: 0 }], maxBlocks: 6, allowLoops: false },
  { id: 3, title: "3. Döngüye Giriş", story: "Tekrarla (3x) bloğu kullanarak tek hamlede hedefe git!", start: { x: 0, y: 1, h: 0 }, goal: { x: 3, y: 1 }, walls: [], gems: [{ x: 2, y: 1 }], maxBlocks: 3, allowLoops: true },
  { id: 4, title: "4. Elmas Koridoru", story: "Önce elması al, sonra sola dönüp yukarı çık!", start: { x: 0, y: 3, h: 0 }, goal: { x: 2, y: 1 }, walls: [{ x: 0, y: 1 }, { x: 1, y: 1 }], gems: [{ x: 2, y: 3 }], maxBlocks: 5, allowLoops: true },
  { id: 5, title: "5. L Şekli", story: "Sadece 2x ve 3x döngüleri birleştirerek yolu tamamla!", start: { x: 0, y: 3, h: 3 }, goal: { x: 3, y: 0 }, walls: [{ x: 1, y: 2 }, { x: 2, y: 2 }], gems: [{ x: 0, y: 0 }], maxBlocks: 4, allowLoops: true },
  { id: 6, title: "6. Taşların Arasından", story: "Engellere çarpmadan tüm elmasları topla!", start: { x: 0, y: 2, h: 0 }, goal: { x: 4, y: 2 }, walls: [{ x: 2, y: 2 }], gems: [{ x: 2, y: 1 }], maxBlocks: 8, allowLoops: true },
  { id: 7, title: "7. Kare Turu", story: "Döngü kullanarak köşeden köşeye ilerle!", start: { x: 0, y: 0, h: 0 }, goal: { x: 4, y: 4 }, walls: [{ x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }], gems: [{ x: 4, y: 0 }], maxBlocks: 6, allowLoops: true },
  { id: 8, title: "8. Dar Köprü", story: "Üstteki köprüden geçerek karşıya ulaş!", start: { x: 0, y: 3, h: 3 }, goal: { x: 4, y: 3 }, walls: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }, { x: 2, y: 4 }], gems: [{ x: 2, y: 0 }], maxBlocks: 7, allowLoops: true },
  { id: 9, title: "9. Zikzak Uzmanı", story: "Kıvrımlı koridorda doğru dönüşleri planla!", start: { x: 0, y: 4, h: 0 }, goal: { x: 4, y: 0 }, walls: [{ x: 1, y: 3 }, { x: 3, y: 1 }], gems: [{ x: 2, y: 4 }, { x: 2, y: 0 }], maxBlocks: 8, allowLoops: true },
  { id: 10, title: "10. Usta Kodlayıcı", story: "Tüm elmasları topla ve bayrağa ulaş!", start: { x: 0, y: 0, h: 0 }, goal: { x: 4, y: 4 }, walls: [{ x: 2, y: 1 }, { x: 1, y: 3 }, { x: 3, y: 3 }], gems: [{ x: 4, y: 0 }, { x: 0, y: 2 }], maxBlocks: 9, allowLoops: true },
  { id: 11, title: "11. Orman Girişi", story: "Ağaçların etrafından dolanarak bayrağa ulaş!", start: { x: 0, y: 4, h: 3 }, goal: { x: 3, y: 1 }, walls: [{ x: 1, y: 2 }, { x: 1, y: 3 }], gems: [{ x: 0, y: 1 }], maxBlocks: 7, allowLoops: true },
  { id: 12, title: "12. İkili Elmas", story: "Üst sıradaki elması alıp sağ alta in!", start: { x: 0, y: 0, h: 0 }, goal: { x: 4, y: 3 }, walls: [{ x: 2, y: 2 }, { x: 3, y: 2 }], gems: [{ x: 4, y: 0 }], maxBlocks: 6, allowLoops: true },
  { id: 13, title: "13. Kısa Yol", story: "En az blokla düz koridoru geç!", start: { x: 4, y: 2, h: 2 }, goal: { x: 0, y: 2 }, walls: [{ x: 2, y: 1 }, { x: 2, y: 3 }], gems: [{ x: 2, y: 2 }], maxBlocks: 4, allowLoops: true },
  { id: 14, title: "14. Şato Kapısı", story: "Sol taraftan dolanıp şatoya gir!", start: { x: 2, y: 4, h: 3 }, goal: { x: 2, y: 0 }, walls: [{ x: 2, y: 2 }, { x: 1, y: 2 }], gems: [{ x: 3, y: 2 }], maxBlocks: 8, allowLoops: true },
  { id: 15, title: "15. Ters U", story: "Sağdan yukarı çıkıp sola dön!", start: { x: 0, y: 4, h: 0 }, goal: { x: 0, y: 0 }, walls: [{ x: 0, y: 2 }, { x: 1, y: 2 }, { x: 2, y: 2 }], gems: [{ x: 4, y: 2 }], maxBlocks: 7, allowLoops: true },
  { id: 16, title: "16. Altın Köşe", story: "Köşedeki elması kapıp merkeze dön!", start: { x: 1, y: 1, h: 0 }, goal: { x: 2, y: 2 }, walls: [{ x: 1, y: 2 }, { x: 2, y: 1 }], gems: [{ x: 4, y: 1 }], maxBlocks: 8, allowLoops: true },
  { id: 17, title: "17. Merdiven", story: "Basamakları sırayla çıkarak zirveye ulaş!", start: { x: 0, y: 4, h: 0 }, goal: { x: 3, y: 1 }, walls: [{ x: 0, y: 1 }, { x: 1, y: 0 }, { x: 3, y: 4 }], gems: [{ x: 1, y: 3 }, { x: 2, y: 2 }], maxBlocks: 10, allowLoops: true },
  { id: 18, title: "18. Tünel Koşusu", story: "Orta tünelden geçip sağ köşeye git!", start: { x: 0, y: 0, h: 1 }, goal: { x: 4, y: 4 }, walls: [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 3, y: 3 }, { x: 3, y: 4 }], gems: [{ x: 2, y: 2 }], maxBlocks: 8, allowLoops: true },
  { id: 19, title: "19. Gezgin Robot", story: "Güneye in, doğuya dön ve hedefe ulaş!", start: { x: 1, y: 0, h: 1 }, goal: { x: 4, y: 3 }, walls: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 3, y: 2 }], gems: [{ x: 1, y: 3 }], maxBlocks: 6, allowLoops: true },
  { id: 20, title: "20. Ada Turu", story: "Ortadaki duvarın etrafından dolaş!", start: { x: 0, y: 2, h: 0 }, goal: { x: 4, y: 2 }, walls: [{ x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }], gems: [{ x: 2, y: 0 }], maxBlocks: 9, allowLoops: true },
  { id: 21, title: "21. Sürat Pisti", story: "İki kez 2x ileri bloğuyla bitişe uç!", start: { x: 0, y: 3, h: 0 }, goal: { x: 4, y: 3 }, walls: [{ x: 1, y: 2 }, { x: 3, y: 2 }], gems: [{ x: 2, y: 3 }], maxBlocks: 4, allowLoops: true },
  { id: 22, title: "22. Uzay Limanı", story: "Yukarı çıkıp roket pistine in!", start: { x: 4, y: 4, h: 3 }, goal: { x: 1, y: 1 }, walls: [{ x: 3, y: 3 }, { x: 2, y: 3 }, { x: 2, y: 2 }], gems: [{ x: 4, y: 1 }], maxBlocks: 6, allowLoops: true },
  { id: 23, title: "23. Kalkan Hattı", story: "Engellerin üstünden dolaşarak bayrağa git!", start: { x: 0, y: 4, h: 3 }, goal: { x: 4, y: 4 }, walls: [{ x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }], gems: [{ x: 2, y: 3 }], maxBlocks: 7, allowLoops: true },
  { id: 24, title: "24. Çift Dönüş", story: "Önce sola, sonra yukarı, sonra sağa planla!", start: { x: 3, y: 4, h: 2 }, goal: { x: 3, y: 0 }, walls: [{ x: 2, y: 2 }, { x: 3, y: 2 }], gems: [{ x: 0, y: 2 }], maxBlocks: 8, allowLoops: true },
  { id: 25, title: "25. Büyük Şampiyon", story: "Son bölüm! Labirenti geç ve kupayı al!", start: { x: 0, y: 4, h: 0 }, goal: { x: 4, y: 0 }, walls: [{ x: 1, y: 3 }, { x: 2, y: 2 }, { x: 3, y: 1 }, { x: 0, y: 1 }], gems: [{ x: 4, y: 4 }, { x: 2, y: 0 }], maxBlocks: 9, allowLoops: true },
];

const CMD_LABEL: Record<Cmd, string> = {
  FWD: "İleri Git",
  LEFT: "Sola Dön",
  RIGHT: "Sağa Dön",
};

const HEADING_ARROW: Record<Heading, string> = {
  0: "➡️",
  1: "⬇️",
  2: "⬅️",
  3: "⬆️",
};

const HEADING_NAME: Record<Heading, string> = {
  0: "Sağa (→)",
  1: "Aşağı (↓)",
  2: "Sola (←)",
  3: "Yukarı (↑)",
};

const BASIC_LIMIT = 15;
const STARS_KEY = "rk_primary_block_stars_v1";

function seededRand(seed: number) {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hasBlockPath(
  start: { x: number; y: number },
  goal: { x: number; y: number },
  walls: { x: number; y: number }[]
): number {
  const blocked = new Set(walls.map((w) => `${w.x},${w.y}`));
  const visited = new Set<string>([`${start.x},${start.y}`]);
  const queue: { x: number; y: number; d: number }[] = [{ ...start, d: 0 }];
  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.x === goal.x && cur.y === goal.y) return cur.d;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5 && !blocked.has(key) && !visited.has(key)) {
        visited.add(key);
        queue.push({ x: nx, y: ny, d: cur.d + 1 });
      }
    }
  }
  return -1;
}

function generateInfiniteBlockLevel(tier: InfiniteTier, seed: number): BlockLevel {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  const rng = seededRand(((seed * 1664525) ^ (tierSalt * 2654435761)) >>> 0);
  const cfg =
    tier === "kolay"
      ? { walls: 2, gems: 1, minDist: 3, maxBlocks: 8, allowLoops: true, label: "Kolay" }
      : tier === "orta"
      ? { walls: 4, gems: 1, minDist: 4, maxBlocks: 9, allowLoops: true, label: "Orta" }
      : tier === "zor"
      ? { walls: 6, gems: 2, minDist: 5, maxBlocks: 11, allowLoops: true, label: "Zor" }
      : { walls: 8, gems: 3, minDist: 6, maxBlocks: 12, allowLoops: true, label: "Ultra Zor" };

  for (let attempt = 0; attempt < 80; attempt++) {
    const start = {
      x: Math.floor(rng() * 5),
      y: Math.floor(rng() * 5),
      h: Math.floor(rng() * 4) as Heading,
    };
    const goal = { x: Math.floor(rng() * 5), y: Math.floor(rng() * 5) };
    if (start.x === goal.x && start.y === goal.y) continue;
    const manhattan = Math.abs(start.x - goal.x) + Math.abs(start.y - goal.y);
    if (manhattan < cfg.minDist) continue;

    const walls: { x: number; y: number }[] = [];
    const used = new Set<string>([`${start.x},${start.y}`, `${goal.x},${goal.y}`]);
    let tries = 0;
    while (walls.length < cfg.walls && tries < 60) {
      tries++;
      const wx = Math.floor(rng() * 5);
      const wy = Math.floor(rng() * 5);
      const k = `${wx},${wy}`;
      if (!used.has(k)) {
        used.add(k);
        walls.push({ x: wx, y: wy });
      }
    }

    const dist = hasBlockPath(start, goal, walls);
    if (dist < cfg.minDist) continue;

    const gems: { x: number; y: number }[] = [];
    let gTries = 0;
    while (gems.length < cfg.gems && gTries < 40) {
      gTries++;
      const gx = Math.floor(rng() * 5);
      const gy = Math.floor(rng() * 5);
      const k = `${gx},${gy}`;
      if (!used.has(k) && hasBlockPath(start, { x: gx, y: gy }, walls) > 0) {
        used.add(k);
        gems.push({ x: gx, y: gy });
      }
    }

    return {
      id: 10000 + seed,
      title: `Seviye Arenası • ${cfg.label} #${seed}`,
      story: `${cfg.label} Arena görevi: Engelleri aş, ${gems.length} elması topla ve bayrağa ulaş!`,
      start,
      goal,
      walls,
      gems,
      maxBlocks: cfg.maxBlocks,
      allowLoops: cfg.allowLoops,
    };
  }

  return {
    ...LEVELS[14],
    id: 10000 + seed,
    title: `Seviye Arenası • ${cfg.label} #${seed}`,
  };
}

const GAME_KEY = "primary_blocks";
const RETURN_PATH = "/ilkokul?game=blocks&arena=1";

interface PrimaryBlockGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PrimaryBlockGame({ solvedIds = [], onSolve }: PrimaryBlockGameProps) {
  const basicLevels = useMemo(() => LEVELS.slice(0, BASIC_LIMIT), []);
  const [mode, setMode] = useState<"basic" | "infinite">("basic");
  const [tier, setTier] = useState<InfiniteTier>("kolay");
  const [infSeed, setInfSeed] = useState(1);
  const [infSolved, setInfSolved] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [modalSignal, setModalSignal] = useState(0);

  const firstUnsolvedIdx = basicLevels.findIndex((l) => !solvedIds.includes(l.id));
  const maxUnlockedIdx = firstUnsolvedIdx === -1 ? basicLevels.length - 1 : firstUnsolvedIdx;

  const [idx, setIdx] = useState(0);
  const [syncedInitial, setSyncedInitial] = useState(false);

  useEffect(() => {
    if (!syncedInitial && solvedIds.length > 0) {
      setSyncedInitial(true);
      setIdx(maxUnlockedIdx);
      const frontier = basicLevels[maxUnlockedIdx] ?? basicLevels[0];
      if (mode === "basic") {
        setPos({ x: frontier.start.x, y: frontier.start.y, h: frontier.start.h });
      }
    }
  }, [solvedIds.length, maxUnlockedIdx, syncedInitial, basicLevels, mode]);

  const level = useMemo(
    () => (mode === "basic" ? basicLevels[idx] : generateInfiniteBlockLevel(tier, infSeed)),
    [mode, basicLevels, idx, tier, infSeed]
  );
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [repeat, setRepeat] = useState<RepeatCount>(1);
  const [pos, setPos] = useState({ x: level.start.x, y: level.start.y, h: level.start.h });
  const [collected, setCollected] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "crash" | "miss">("idle");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [failCount, setFailCount] = useState(0);
  const [lastEarnedStars, setLastEarnedStars] = useState<1 | 2 | 3>(3);
  const [starMap, setStarMap] = useState<Record<number, number>>({});

  useEffect(() => {
    const initialSeed = 1 + Math.floor(Math.random() * 899);
    setInfSeed(initialSeed);
    const syncAuth = () => {
      const hasStudent = Boolean(getActiveStudent());
      setLoggedIn(hasStudent);
      const params = new URLSearchParams(window.location.search);
      const wantsArena = params.get("arena") === "1";
      if (hasStudent && (wantsArena || isArenaPermanentlyUnlocked(GAME_KEY))) {
        setMode("infinite");
        const generated = generateInfiniteBlockLevel("kolay", initialSeed);
        setPos({ x: generated.start.x, y: generated.start.y, h: generated.start.h });
      }
    };
    syncAuth();
    window.addEventListener("rk-auth-changed", syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("rk-auth-changed", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STARS_KEY);
      if (raw) setStarMap(JSON.parse(raw) as Record<number, number>);
    } catch {
      // ignore
    }
  }, []);

  const resetBoardFor = (next: BlockLevel) => {
    setBlocks([]);
    setRepeat(1);
    setPos({ x: next.start.x, y: next.start.y, h: next.start.h });
    setCollected([]);
    setRunning(false);
    setStatus("idle");
    setActiveId(null);
    setFailCount(0);
  };

  const moveBlock = (from: number, to: number) => {
    if (running || from === to || to < 0 || to >= blocks.length) return;
    setBlocks((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const loadLevel = (i: number) => {
    if (i > maxUnlockedIdx) return;
    const next = basicLevels[i];
    setIdx(i);
    resetBoardFor(next);
  };

  const nextInfiniteLevel = (nextTier: InfiniteTier = tier, nextSeed: number = infSeed + 1) => {
    const generated = generateInfiniteBlockLevel(nextTier, nextSeed);
    setTier(nextTier);
    setInfSeed(nextSeed);
    resetBoardFor(generated);
  };

  const addBlock = (cmd: Cmd) => {
    if (running || blocks.length >= level.maxBlocks) return;
    setBlocks((prev) => [...prev, { id: `${Date.now()}-${Math.random()}`, cmd, repeat: level.allowLoops ? repeat : 1 }]);
    setRepeat(1);
    setStatus("idle");
  };

  const run = async () => {
    if (running || blocks.length === 0) return;
    setRunning(true);
    setStatus("idle");
    let cur = { x: level.start.x, y: level.start.y, h: level.start.h };
    const got = new Set<string>();
    setPos(cur);
    setCollected([]);

    for (const b of blocks) {
      setActiveId(b.id);
      for (let k = 0; k < b.repeat; k++) {
        await new Promise((r) => setTimeout(r, 340));
        if (b.cmd === "LEFT") {
          cur = { ...cur, h: ((cur.h + 3) % 4) as Heading };
        } else if (b.cmd === "RIGHT") {
          cur = { ...cur, h: ((cur.h + 1) % 4) as Heading };
        } else {
          const dx = cur.h === 0 ? 1 : cur.h === 2 ? -1 : 0;
          const dy = cur.h === 1 ? 1 : cur.h === 3 ? -1 : 0;
          const nx = cur.x + dx;
          const ny = cur.y + dy;
          if (nx < 0 || nx >= 5 || ny < 0 || ny >= 5 || level.walls.some((w) => w.x === nx && w.y === ny)) {
            setStatus("crash");
            setFailCount((f) => f + 1);
            setActiveId(null);
            setRunning(false);
            return;
          }
          cur = { ...cur, x: nx, y: ny };
          if (level.gems.some((g) => g.x === nx && g.y === ny)) {
            got.add(`${nx},${ny}`);
            setCollected(Array.from(got));
          }
        }
        setPos({ ...cur });
      }
    }

    setActiveId(null);
    if (cur.x === level.goal.x && cur.y === level.goal.y) {
      const allGems = level.gems.every((g) => got.has(`${g.x},${g.y}`));
      const earned: 1 | 2 | 3 =
        failCount === 0 && allGems && blocks.length <= Math.max(2, level.maxBlocks - 1)
          ? 3
          : failCount <= 1
          ? 2
          : 1;
      setLastEarnedStars(earned);
      if (mode === "basic") {
        setStarMap((prev) => {
          const next = { ...prev, [level.id]: Math.max(prev[level.id] ?? 0, earned) };
          try {
            localStorage.setItem(STARS_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        onSolve?.(level.id);
        if (idx === basicLevels.length - 1) {
          markArenaUnlocked(GAME_KEY);
        }
      } else {
        setInfSolved((c) => c + 1);
        recordArenaWin(GAME_KEY, tier);
      }
      setStatus("won");
    } else {
      setFailCount((f) => f + 1);
      setStatus("miss");
    }
    setRunning(false);
  };

  const smartHint = (() => {
    const dx = level.goal.x - level.start.x;
    const dy = level.goal.y - level.start.y;
    const horiz = dx > 0 ? "sağda" : dx < 0 ? "solda" : "aynı sütunda";
    const vert = dy > 0 ? "aşağıda" : dy < 0 ? "yukarıda" : "aynı satırda";
    return `Robot başlangıçta ${HEADING_NAME[level.start.h]} yönüne bakıyor. Bayrak ${horiz} ve ${vert}.${
      level.allowLoops ? " Aynı yönde birden fazla adım için 2x/3x döngü bloğunu kullan!" : ""
    }`;
  })();

  const basicCompletedCount = solvedIds.filter((id) => id <= BASIC_LIMIT).length;

  return (
    <div className="space-y-4">
      <InfiniteModeBar
        gameKey={GAME_KEY}
        returnPath={RETURN_PATH}
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          if (m === "basic") {
            resetBoardFor(basicLevels[idx]);
          } else {
            nextInfiniteLevel(tier, infSeed);
          }
        }}
        tier={tier}
        onTierChange={(t) => nextInfiniteLevel(t, infSeed + 1)}
        basicTotal={BASIC_LIMIT}
        basicDoneCount={basicCompletedCount}
        infiniteSolvedCount={infSolved}
        externalModalSignal={modalSignal}
      />

      {mode === "infinite" && !loggedIn ? null : (
      <>
      {mode === "basic" && (
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {basicLevels.map((l, i) => {
          const locked = i > maxUnlockedIdx;
          const earned = starMap[l.id] ?? (solvedIds.includes(l.id) ? 3 : 0);
          return (
            <button
              key={l.id}
              disabled={locked}
              onClick={() => loadLevel(i)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                locked
                  ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-65"
                  : i === idx
                  ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                  : solvedIds.includes(l.id)
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600"
              }`}
            >
              {locked ? (
                <Lock className="h-3 w-3" />
              ) : solvedIds.includes(l.id) ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : null}
              <span>{l.title}</span>
              {earned > 0 && (
                <span className="inline-flex items-center text-amber-500">
                  {Array.from({ length: earned }).map((_, s) => (
                    <Star key={s} className="h-3 w-3 fill-amber-400 text-amber-500" />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-sm">
        {/* 5x5 Board */}
        <div className="flex flex-col items-center space-y-3">
          <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 text-center w-full">
            {level.story}
          </p>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2 bg-gradient-to-br from-slate-100 via-sky-50/70 to-emerald-50/80 p-3 sm:p-3.5 rounded-3xl border-2 border-slate-200/90 shadow-inner w-full max-w-[380px]">
            {Array.from({ length: 25 }).map((_, i) => {
              const x = i % 5;
              const y = Math.floor(i / 5);
              const isRobot = pos.x === x && pos.y === y;
              const isGoal = level.goal.x === x && level.goal.y === y;
              const isWall = level.walls.some((w) => w.x === x && w.y === y);
              const hasGem = level.gems.some((g) => g.x === x && g.y === y) && !collected.includes(`${x},${y}`);
              return (
                <div
                  key={i}
                  className={`relative flex aspect-square items-center justify-center rounded-2xl p-1 transition-all duration-200 ${
                    isRobot
                      ? "bg-sky-100 border-2 border-sky-400 shadow-[0_4px_12px_rgba(2,132,199,0.22)] scale-[1.04]"
                      : isGoal
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-700 shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]"
                      : isWall
                      ? "bg-slate-600/20 p-0.5"
                      : "bg-white/95 border border-slate-200/90 shadow-[inset_0_-3px_0_rgba(15,23,42,0.06)]"
                  }`}
                >
                  {isRobot ? (
                    <RobotSprite
                      heading={pos.h}
                      mood={status === "won" ? "happy" : status === "crash" ? "dizzy" : "normal"}
                      className="h-full w-full p-0.5"
                    />
                  ) : isGoal ? (
                    <GoalFlagSprite className="h-full w-full p-0.5" />
                  ) : isWall ? (
                    <WallSprite className="h-full w-full" />
                  ) : hasGem ? (
                    <GemSprite className="h-4/5 w-4/5 animate-pulse" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                  )}
                </div>
              );
            })}
          </div>

          {status === "won" && (
            <div className="w-full space-y-2.5">
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-2.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-6 w-6 transition-transform ${
                        n <= lastEarnedStars
                          ? "fill-amber-400 text-amber-500 scale-110"
                          : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-extrabold text-amber-900">
                  {lastEarnedStars === 3
                    ? "Mükemmel! 3 Yıldız — Az blokla hatasız çözüm!"
                    : lastEarnedStars === 2
                    ? "Harika! 2 Yıldız — 3 yıldız için daha az blokla dene!"
                    : "Başardın! 1 Yıldız — Tekrar deneyip yıldızını artır!"}
                </span>
              </div>
              <FeedbackBanner
                status="right"
                message="Görev tamam! Robot bayrağa ulaştı!"
                onNext={
                  mode === "infinite"
                    ? () => nextInfiniteLevel(tier, infSeed + 1)
                    : idx < basicLevels.length - 1
                    ? () => loadLevel(idx + 1)
                    : () => {
                        markArenaUnlocked(GAME_KEY);
                        setModalSignal((s) => s + 1);
                      }
                }
                nextLabel={
                  mode === "infinite"
                    ? "Yeni Oyun"
                    : idx < basicLevels.length - 1
                    ? "Sonraki Bölüm"
                    : "Seviye Arenası'na Geç"
                }
              />
            </div>
          )}
          {failCount >= 2 && status !== "won" && (
            <div className="w-full flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-900">
              <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
              <div>
                <strong className="font-extrabold">Akıllı Rehber İpucu:</strong>{" "}
                {smartHint}
              </div>
            </div>
          )}
          {status === "crash" && (
            <div className="w-full">
              <FeedbackBanner status="wrong" message="Duvara çarptı! Bloklarını düzenleyip tekrar dene." />
            </div>
          )}
          {status === "miss" && (
            <div className="w-full">
              <FeedbackBanner status="wrong" message="Bayrağa ulaşamadı, birkaç blok daha ekleyelim!" />
            </div>
          )}
        </div>

        {/* Visual Block Builder */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900">Blok Paleti</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => addBlock("FWD")}
                className="rounded-2xl border-b-4 border-sky-800 bg-sky-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-sky-500 active:translate-y-0.5 active:border-b-0 transition"
              >
                + İleri Git
              </button>
              <button
                onClick={() => addBlock("LEFT")}
                className="rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-500 active:translate-y-0.5 active:border-b-0 transition"
              >
                + Sola Dön
              </button>
              <button
                onClick={() => addBlock("RIGHT")}
                className="rounded-2xl border-b-4 border-violet-800 bg-violet-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-violet-500 active:translate-y-0.5 active:border-b-0 transition"
              >
                + Sağa Dön
              </button>
            </div>

            {level.allowLoops && (
              <div className="flex items-center gap-2">
                <Repeat className="h-4 w-4 text-amber-600" />
                <span className="text-xs font-bold text-slate-700">Döngü seç:</span>
                {([1, 2, 3, 4, 5, 6] as const).map((n) => (
                  <button
                    key={n}
                    onClick={() => setRepeat(n)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold border ${
                      repeat === n ? "bg-amber-500 border-amber-600 text-slate-950" : "bg-amber-50 border-amber-200 text-amber-900"
                    }`}
                  >
                    {n}x
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex-1 rounded-2xl bg-slate-950 p-3 space-y-1.5 min-h-[180px] max-h-[260px] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 w-fit">
                Başlatıldığında ({blocks.length}/{level.maxBlocks} blok)
              </div>
              {blocks.length > 1 && (
                <span className="text-[10px] font-semibold text-slate-400">
                  Sürükle veya ↑↓ ile sırala
                </span>
              )}
            </div>
            {blocks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Blok ekleyerek algoritmanı oluştur!</p>
            ) : (
              blocks.map((b, i) => (
                <div
                  key={b.id}
                  draggable={!running}
                  onDragStart={() => setDragIdx(i)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) moveBlock(dragIdx, i);
                    setDragIdx(null);
                  }}
                  onDragEnd={() => setDragIdx(null)}
                  className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-xs font-bold text-white cursor-grab active:cursor-grabbing transition ${
                    activeId === b.id ? "ring-2 ring-cyan-300 scale-[1.01]" : ""
                  } ${dragIdx === i ? "opacity-50" : ""} ${
                    b.repeat > 1
                      ? "bg-amber-600 border-b-2 border-amber-800"
                      : "bg-sky-600 border-b-2 border-sky-800"
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GripVertical className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    <span className="truncate">
                      {i + 1}. {b.repeat > 1 ? `Tekrarla ${b.repeat}x → ` : ""}
                      {CMD_LABEL[b.cmd]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={running || i === 0}
                      onClick={() => moveBlock(i, i - 1)}
                      className="rounded bg-white/15 p-1 hover:bg-white/25 disabled:opacity-30"
                      title="Yukarı taşı"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={running || i === blocks.length - 1}
                      onClick={() => moveBlock(i, i + 1)}
                      className="rounded bg-white/15 p-1 hover:bg-white/25 disabled:opacity-30"
                      title="Aşağı taşı"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => !running && setBlocks((prev) => prev.filter((x) => x.id !== b.id))}
                      className="rounded bg-rose-500/30 p-1 text-rose-100 hover:bg-rose-500"
                      title="Sil"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={run} disabled={running || blocks.length === 0} className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3 text-sm font-extrabold text-white hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 disabled:opacity-50 transition">
              <Play className="h-4 w-4 fill-white" /> Kodu Çalıştır
            </button>
            <button
              onClick={() => (mode === "basic" ? loadLevel(idx) : resetBoardFor(level))}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 border-b-4 bg-white px-4 py-3 text-sm font-extrabold text-slate-700 hover:bg-slate-50 active:translate-y-0.5 transition"
            >
              <RotateCcw className="h-4 w-4" /> Sıfırla
            </button>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
