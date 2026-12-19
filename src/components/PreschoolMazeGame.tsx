"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Play,
  Repeat,
  RotateCcw,
  Star,
  Volume2,
} from "lucide-react";

type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
type Command = { dir: Direction; count: 1 | 2 };

interface Level {
  id: number;
  title: string;
  hint: string;
  size: number;
  start: { x: number; y: number };
  target: { x: number; y: number };
  obstacles: { x: number; y: number }[];
  stars: { x: number; y: number }[];
  allowRepeat: boolean;
  maxCmds: number;
}

import { speakTr } from "@/lib/preschoolAudio";
import { getActiveStudent } from "@/lib/platformStore";
import { FeedbackBanner } from "./FeedbackBanner";
import {
  InfiniteModeBar,
  isArenaPermanentlyUnlocked,
  markArenaUnlocked,
  recordArenaWin,
  type InfiniteTier,
} from "./InfiniteModeBar";
import {
  GoalFlagSprite,
  GoldStarSprite,
  RobotSprite,
  WallSprite,
} from "./GameSprites";

const BASE_LEVELS: Level[] = [
  {
    id: 1,
    title: "1. İlk Adım",
    hint: "Robotu sağdaki yıldıza götür!",
    size: 4,
    start: { x: 0, y: 1 },
    target: { x: 2, y: 1 },
    obstacles: [],
    stars: [],
    allowRepeat: false,
    maxCmds: 6,
  },
  {
    id: 2,
    title: "2. İlk Dönüş",
    hint: "Önce sağa git, sonra yukarı çık!",
    size: 4,
    start: { x: 0, y: 2 },
    target: { x: 2, y: 0 },
    obstacles: [],
    stars: [{ x: 2, y: 2 }],
    allowRepeat: false,
    maxCmds: 8,
  },
  {
    id: 3,
    title: "3. Taşlardan Kaç",
    hint: "Taşlara çarpmadan yıldıza ulaş!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 3, y: 0 },
    obstacles: [
      { x: 1, y: 3 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
    stars: [{ x: 0, y: 0 }],
    allowRepeat: false,
    maxCmds: 10,
  },
  {
    id: 4,
    title: "4. Hazine Avı",
    hint: "Önce yıldızları topla, sonra hedefe git!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 3, y: 3 },
    obstacles: [
      { x: 1, y: 3 },
      { x: 2, y: 3 },
    ],
    stars: [
      { x: 0, y: 1 },
      { x: 3, y: 1 },
    ],
    allowRepeat: false,
    maxCmds: 10,
  },
  {
    id: 5,
    title: "5. 2x Tekrar Zamanı",
    hint: "Aynı yönü 2 kez gitmek için 2x butonunu kullan!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 2, y: 1 },
    obstacles: [{ x: 0, y: 1 }],
    stars: [{ x: 2, y: 3 }],
    allowRepeat: true,
    maxCmds: 6,
  },
  {
    id: 6,
    title: "6. Büyük Macera",
    hint: "2x Tekrar ile engelleri aş ve hedefe ulaş!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 3, y: 0 },
    obstacles: [
      { x: 1, y: 2 },
      { x: 2, y: 1 },
      { x: 0, y: 0 },
    ],
    stars: [
      { x: 2, y: 3 },
      { x: 3, y: 2 },
    ],
    allowRepeat: true,
    maxCmds: 8,
  },
  {
    id: 7,
    title: "7. Zikzak Yolu",
    hint: "Taşların arasından zikzak çizerek geç!",
    size: 4,
    start: { x: 0, y: 0 },
    target: { x: 3, y: 3 },
    obstacles: [
      { x: 1, y: 0 },
      { x: 0, y: 2 },
      { x: 2, y: 2 },
    ],
    stars: [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
    ],
    allowRepeat: true,
    maxCmds: 10,
  },
  {
    id: 8,
    title: "8. Köprü Geçişi",
    hint: "Üstteki açık köprüyü bul ve karşıya geç!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 3, y: 3 },
    obstacles: [
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ],
    stars: [
      { x: 1, y: 0 },
      { x: 3, y: 0 },
    ],
    allowRepeat: true,
    maxCmds: 10,
  },
  {
    id: 9,
    title: "9. Çift Döngü",
    hint: "Sadece 2x Tekrar ile köşeden köşeye git!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 2, y: 1 },
    obstacles: [{ x: 1, y: 2 }],
    stars: [{ x: 0, y: 1 }],
    allowRepeat: true,
    maxCmds: 4,
  },
  {
    id: 10,
    title: "10. Usta Robot",
    hint: "Tüm yıldızları toplayıp bayrağa ulaş!",
    size: 4,
    start: { x: 0, y: 3 },
    target: { x: 3, y: 0 },
    obstacles: [
      { x: 1, y: 1 },
      { x: 2, y: 2 },
      { x: 3, y: 3 },
    ],
    stars: [
      { x: 0, y: 1 },
      { x: 2, y: 0 },
      { x: 3, y: 2 },
    ],
    allowRepeat: true,
    maxCmds: 12,
  },
];

const EXTRA_TITLES = [
  "11. Orman Yolu", "12. Yıldız Köprüsü", "13. Kutu Labirenti", "14. Hızlı Adım", "15. Gizli Geçit",
  "16. Robot Koşusu", "17. Dönemeç", "18. Uzay Üssü", "19. Kristal Yolu", "20. Mini Şampiyon",
  "21. Ay Yürüyüşü", "22. Altın Rota", "23. Süper Döngü", "24. Büyük Sınav", "25. Efsane Robot",
];

const EXTRA_LEVELS: Level[] = EXTRA_TITLES.map((title, i) => {
  const id = 11 + i;
  const start = i % 2 === 0 ? { x: 0, y: 3 } : { x: 0, y: 0 };
  const target = i % 2 === 0 ? { x: 3, y: 0 } : { x: 3, y: 3 };
  const obsSets = [
    [{ x: 1, y: 1 }, { x: 2, y: 2 }],
    [{ x: 1, y: 2 }, { x: 2, y: 1 }],
    [{ x: 0, y: 1 }, { x: 2, y: 0 }],
    [{ x: 1, y: 3 }, { x: 2, y: 1 }],
    [{ x: 2, y: 2 }, { x: 3, y: 1 }],
  ];
  const rawObs = obsSets[i % obsSets.length].filter(
    (o) => !(o.x === start.x && o.y === start.y) && !(o.x === target.x && o.y === target.y)
  );
  const starPool = [
    { x: 1, y: 0 }, { x: 2, y: 3 }, { x: 3, y: 2 }, { x: 0, y: 2 },
  ].filter(
    (s) =>
      !(s.x === start.x && s.y === start.y) &&
      !(s.x === target.x && s.y === target.y) &&
      !rawObs.some((o) => o.x === s.x && o.y === s.y)
  );
  return {
    id,
    title,
    hint:
      id === 15
        ? "15. Temel Bölüm Finali! Tüm yıldızları toplayıp bayrağa ulaş!"
        : i % 3 === 0
        ? "2x Tekrar ile hedefe ulaş!"
        : "Engellerden kaç ve yıldızları topla!",
    size: 4,
    start,
    target,
    obstacles: rawObs,
    stars: starPool.slice(0, 2),
    allowRepeat: true,
    maxCmds: 12,
  };
});

const LEVELS: Level[] = [...BASE_LEVELS, ...EXTRA_LEVELS];

const dirLabels: Record<Direction, string> = {
  UP: "Yukarı",
  DOWN: "Aşağı",
  LEFT: "Sola",
  RIGHT: "Sağa",
};

function speakTurkish(text: string) {
  speakTr(text);
}

interface PreschoolMazeGameProps {
  completedLevels?: number[];
  onCompleteLevel?: (levelId: number) => void;
}

const MAZE_STARS_KEY = "rk_preschool_maze_stars_v1";

function hasMazePath(
  size: number,
  start: { x: number; y: number },
  target: { x: number; y: number },
  obstacles: { x: number; y: number }[]
): boolean {
  const blocked = new Set(obstacles.map((o) => `${o.x},${o.y}`));
  const seen = new Set<string>([`${start.x},${start.y}`]);
  const q = [start];
  while (q.length > 0) {
    const cur = q.shift()!;
    if (cur.x === target.x && cur.y === target.y) return true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const key = `${nx},${ny}`;
      if (nx >= 0 && nx < size && ny >= 0 && ny < size && !blocked.has(key) && !seen.has(key)) {
        seen.add(key);
        q.push({ x: nx, y: ny });
      }
    }
  }
  return false;
}

function generateInfiniteMaze(tier: InfiniteTier, seed: number): Level {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const size = tier === "zor" || tier === "ultra" ? 5 : 4;
  const obsCount = tier === "kolay" ? 2 : tier === "orta" ? 4 : tier === "zor" ? 6 : 8;
  const starCount = tier === "kolay" ? 1 : tier === "ultra" ? 3 : 2;
  const cornerPairs = [
    { start: { x: 0, y: size - 1 }, target: { x: size - 1, y: 0 } },
    { start: { x: 0, y: 0 }, target: { x: size - 1, y: size - 1 } },
    { start: { x: size - 1, y: size - 1 }, target: { x: 0, y: 0 } },
    { start: { x: size - 1, y: 0 }, target: { x: 0, y: size - 1 } },
  ];
  const pair = tier === "kolay" ? cornerPairs[0] : cornerPairs[Math.floor(rand() * cornerPairs.length)];
  const start = pair.start;
  const target = pair.target;

  const obstacles: { x: number; y: number }[] = [];
  for (let tries = 0; tries < 90 && obstacles.length < obsCount; tries++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    if ((x === start.x && y === start.y) || (x === target.x && y === target.y)) continue;
    if (obstacles.some((o) => o.x === x && o.y === y)) continue;
    const nextObs = [...obstacles, { x, y }];
    if (hasMazePath(size, start, target, nextObs)) {
      obstacles.push({ x, y });
    }
  }

  const stars: { x: number; y: number }[] = [];
  for (let tries = 0; tries < 70 && stars.length < starCount; tries++) {
    const x = Math.floor(rand() * size);
    const y = Math.floor(rand() * size);
    if ((x === start.x && y === start.y) || (x === target.x && y === target.y)) continue;
    if (obstacles.some((o) => o.x === x && o.y === y)) continue;
    if (stars.some((st) => st.x === x && st.y === y)) continue;
    if (hasMazePath(size, start, { x, y }, obstacles)) {
      stars.push({ x, y });
    }
  }

  const tierTitle =
    tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  return {
    id: 1000 + seed,
    title: `Seviye Arenası • ${tierTitle} #${seed}`,
    hint: `Engellere çarpmadan ${stars.length} yıldızı topla ve bayrağa ulaş! (${tierTitle})`,
    size,
    start,
    target,
    obstacles,
    stars,
    allowRepeat: tier !== "kolay",
    maxCmds: tier === "ultra" ? 16 : tier === "zor" ? 14 : 10,
  };
}

const GAME_KEY = "preschool_maze";
const RETURN_PATH = "/okul-oncesi?game=maze&arena=1";

export function PreschoolMazeGame({
  completedLevels = [],
  onCompleteLevel,
}: PreschoolMazeGameProps) {
  const basicLevels = LEVELS.slice(0, 15);
  const [mode, setMode] = useState<"basic" | "infinite">("basic");
  const [tier, setTier] = useState<InfiniteTier>("kolay");
  const [infSeed, setInfSeed] = useState(1);
  const [infSolved, setInfSolved] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [modalSignal, setModalSignal] = useState(0);

  const firstUnsolvedIdx = basicLevels.findIndex((l) => !completedLevels.includes(l.id));
  const maxUnlockedIdx = firstUnsolvedIdx === -1 ? basicLevels.length - 1 : firstUnsolvedIdx;

  const [levelIdx, setLevelIdx] = useState(0);
  const [syncedInitial, setSyncedInitial] = useState(false);

  useEffect(() => {
    if (!syncedInitial && completedLevels.length > 0) {
      setSyncedInitial(true);
      setLevelIdx(maxUnlockedIdx);
      const frontier = basicLevels[maxUnlockedIdx] ?? basicLevels[0];
      if (mode === "basic") setRobotPos(frontier.start);
    }
  }, [completedLevels.length, maxUnlockedIdx, syncedInitial, basicLevels, mode]);

  const level =
    mode === "infinite"
      ? generateInfiniteMaze(tier, infSeed)
      : basicLevels[levelIdx] ?? basicLevels[0];

  const [commands, setCommands] = useState<Command[]>([]);
  const [robotPos, setRobotPos] = useState(level.start);
  const [collected, setCollected] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "crashed" | "incomplete">("idle");
  const [repeatNext, setRepeatNext] = useState(false);
  const [failCount, setFailCount] = useState(0);
  const [earnedStars, setEarnedStars] = useState<1 | 2 | 3>(3);
  const [starMap, setStarMap] = useState<Record<number, number>>({});

  useEffect(() => {
    const startSeed = 1 + Math.floor(Math.random() * 899);
    setInfSeed(startSeed);
    const hasStudent = Boolean(getActiveStudent());
    setLoggedIn(hasStudent);
    const params = new URLSearchParams(window.location.search);
    const wantsArena = params.get("arena") === "1";
    const permUnlocked = isArenaPermanentlyUnlocked(GAME_KEY);
    if (hasStudent && (wantsArena || permUnlocked)) {
      setMode("infinite");
      const next = generateInfiniteMaze("kolay", startSeed);
      setRobotPos(next.start);
    }
    try {
      const raw = localStorage.getItem(MAZE_STARS_KEY);
      if (raw) setStarMap(JSON.parse(raw) as Record<number, number>);
    } catch {
      // ignore
    }
  }, []);

  const resetBoardForLevel = (next: Level) => {
    setCommands([]);
    setRobotPos(next.start);
    setCollected([]);
    setStatus("idle");
    setIsRunning(false);
    setRepeatNext(false);
    setFailCount(0);
  };

  const selectLevel = (idx: number) => {
    if (idx > maxUnlockedIdx) return;
    const next = basicLevels[idx];
    setLevelIdx(idx);
    resetBoardForLevel(next);
    speakTurkish(`${next.title}. ${next.hint}`);
  };

  const nextInfiniteLevel = (nextTier: InfiniteTier = tier, nextSeed: number = infSeed + 1) => {
    setTier(nextTier);
    setInfSeed(nextSeed);
    const next = generateInfiniteMaze(nextTier, nextSeed);
    resetBoardForLevel(next);
  };

  const addCommand = (dir: Direction) => {
    if (isRunning || commands.length >= level.maxCmds) return;
    const count: 1 | 2 = repeatNext ? 2 : 1;
    setCommands((prev) => [...prev, { dir, count }]);
    setRepeatNext(false);
    speakTurkish(count === 2 ? `İki kez ${dirLabels[dir]}` : dirLabels[dir]);
  };

  const resetGame = () => {
    setCommands([]);
    setRobotPos(level.start);
    setCollected([]);
    setStatus("idle");
    setIsRunning(false);
    setRepeatNext(false);
  };

  const runCommands = async () => {
    if (commands.length === 0 || isRunning) return;
    setIsRunning(true);
    setStatus("idle");
    let current = { ...level.start };
    const got = new Set<string>();
    setRobotPos(current);
    setCollected([]);

    const steps: Direction[] = [];
    commands.forEach((c) => {
      for (let i = 0; i < c.count; i++) steps.push(c.dir);
    });

    for (const dir of steps) {
      await new Promise((r) => setTimeout(r, 420));
      const next = { ...current };
      if (dir === "UP") next.y -= 1;
      if (dir === "DOWN") next.y += 1;
      if (dir === "LEFT") next.x -= 1;
      if (dir === "RIGHT") next.x += 1;

      const out = next.x < 0 || next.x >= level.size || next.y < 0 || next.y >= level.size;
      const hit = level.obstacles.some((o) => o.x === next.x && o.y === next.y);

      if (out || hit) {
        setStatus("crashed");
        setFailCount((f) => f + 1);
        speakTurkish("Eyvah! Engele çarptık, tekrar deneyelim.");
        setIsRunning(false);
        return;
      }

      current = next;
      setRobotPos(current);

      if (level.stars.some((s) => s.x === current.x && s.y === current.y)) {
        got.add(`${current.x},${current.y}`);
        setCollected(Array.from(got));
        speakTurkish("Yıldız topladın!");
      }

      if (current.x === level.target.x && current.y === level.target.y) {
        const allStars = level.stars.every((s) => got.has(`${s.x},${s.y}`));
        const stars: 1 | 2 | 3 =
          failCount === 0 && allStars ? 3 : failCount <= 1 ? 2 : 1;
        setEarnedStars(stars);
        setStarMap((prev) => {
          const next = { ...prev, [level.id]: Math.max(prev[level.id] ?? 0, stars) };
          try {
            localStorage.setItem(MAZE_STARS_KEY, JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        setStatus("won");
        speakTurkish("Harika! Bölümü başarıyla tamamladın!");
        if (mode === "infinite") {
          setInfSolved((n) => n + 1);
          recordArenaWin(GAME_KEY, tier);
        } else {
          onCompleteLevel?.(level.id);
          if (levelIdx === basicLevels.length - 1) {
            markArenaUnlocked(GAME_KEY);
          }
        }
        setIsRunning(false);
        return;
      }
    }

    setStatus("incomplete");
    setFailCount((f) => f + 1);
    speakTurkish("Hedefe biraz kaldı, birkaç ok daha ekleyelim.");
    setIsRunning(false);
  };

  return (
    <div className="space-y-5">
      <InfiniteModeBar
        gameKey={GAME_KEY}
        returnPath={RETURN_PATH}
        mode={mode}
        onModeChange={(nextMode) => {
          setMode(nextMode);
          if (nextMode === "infinite") {
            const next = generateInfiniteMaze(tier, infSeed);
            resetBoardForLevel(next);
          } else {
            resetBoardForLevel(basicLevels[levelIdx] ?? basicLevels[0]);
          }
        }}
        tier={tier}
        onTierChange={(nextTier) => nextInfiniteLevel(nextTier, infSeed + 1)}
        basicDoneCount={completedLevels.filter((id) => id <= 15).length}
        basicTotal={15}
        infiniteSolvedCount={infSolved}
        externalModalSignal={modalSignal}
      />

      {mode === "infinite" && !loggedIn ? null : (
      <>
      {mode === "basic" && (
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-white p-2.5 shadow-xs">
        <button
          onClick={() => levelIdx > 0 && selectLevel(levelIdx - 1)}
          disabled={levelIdx === 0}
          className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-amber-900 hover:bg-amber-200 disabled:opacity-40 shrink-0"
        >
          ← Önceki
        </button>

        <select
          value={levelIdx}
          onChange={(e) => selectLevel(Number(e.target.value))}
          className="flex-1 min-w-0 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs sm:text-sm font-extrabold text-amber-950 focus:outline-none"
        >
          {basicLevels.map((l, idx) => {
            const locked = idx > maxUnlockedIdx;
            const st = starMap[l.id] ?? (completedLevels.includes(l.id) ? 3 : 0);
            return (
              <option key={l.id} value={idx} disabled={locked}>
                {locked ? "🔒 " : completedLevels.includes(l.id) ? "✓ " : ""}
                {l.title}
                {st > 0 ? ` (${"★".repeat(st)})` : ""}
              </option>
            );
          })}
        </select>

        <button
          onClick={() => levelIdx < maxUnlockedIdx && selectLevel(levelIdx + 1)}
          disabled={levelIdx >= maxUnlockedIdx}
          className="rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-white hover:bg-amber-600 disabled:opacity-40 shrink-0"
        >
          Sonraki →
        </button>
      </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 rounded-3xl border border-amber-200 bg-white p-4 sm:p-8 shadow-sm">
        {/* Grid */}
        <div className="flex flex-col items-center justify-center">
          <p className="mb-3 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-bold text-amber-800 border border-amber-200 text-center">
            {level.hint}
          </p>

          <div
            className={`grid ${
              level.size === 5 ? "grid-cols-5" : "grid-cols-4"
            } gap-2 sm:gap-2.5 bg-gradient-to-br from-emerald-100/90 via-teal-50 to-sky-100/80 p-3.5 sm:p-4 rounded-3xl border-2 border-emerald-200/90 shadow-inner w-full max-w-[360px] sm:max-w-[440px]`}
          >
            {Array.from({ length: level.size * level.size }).map((_, idx) => {
              const x = idx % level.size;
              const y = Math.floor(idx / level.size);
              const isRobot = robotPos.x === x && robotPos.y === y;
              const isTarget = level.target.x === x && level.target.y === y;
              const isObstacle = level.obstacles.some((o) => o.x === x && o.y === y);
              const hasStar =
                level.stars.some((s) => s.x === x && s.y === y) &&
                !collected.includes(`${x},${y}`);

              return (
                <div
                  key={`${x}-${y}`}
                  className={`relative flex aspect-square items-center justify-center rounded-2xl p-1.5 transition-all duration-200 ${
                    isRobot
                      ? "bg-sky-100 border-2 border-sky-400 shadow-[0_4px_12px_rgba(2,132,199,0.22)] scale-[1.03]"
                      : isTarget
                      ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-700 shadow-[inset_0_-3px_0_rgba(0,0,0,0.18)]"
                      : isObstacle
                      ? "bg-slate-600/20 p-0.5"
                      : "bg-white/95 border border-emerald-200/80 shadow-[inset_0_-3px_0_rgba(15,23,42,0.06)]"
                  }`}
                >
                  {isRobot ? (
                    <RobotSprite
                      mood={status === "won" ? "happy" : status === "crashed" ? "dizzy" : "normal"}
                      className="h-full w-full p-0.5"
                    />
                  ) : isTarget ? (
                    <GoalFlagSprite className="h-full w-full p-1" />
                  ) : isObstacle ? (
                    <WallSprite className="h-full w-full" />
                  ) : hasStar ? (
                    <GoldStarSprite className="h-4/5 w-4/5 animate-pulse" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-200/70" />
                  )}
                </div>
              );
            })}
          </div>

          {status === "won" && (
            <div className="mt-4 w-full space-y-2.5">
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-6 w-6 ${
                        n <= earnedStars ? "fill-amber-400 text-amber-500" : "text-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-extrabold text-amber-900">
                  {earnedStars === 3
                    ? "Mükemmel! 3 Yıldız — Hatasız çözüm!"
                    : earnedStars === 2
                    ? "Harika! 2 Yıldız — Tüm yıldızlarla 3 yıldız kazan!"
                    : "Başardın! 1 Yıldız — Tekrar deneyip yıldızını artır!"}
                </span>
              </div>
              <FeedbackBanner
                status="right"
                message="Doğru! Bölümü tamamladın!"
                onNext={
                  mode === "infinite"
                    ? () => nextInfiniteLevel(tier, infSeed + 1)
                    : levelIdx < basicLevels.length - 1
                    ? () => selectLevel(levelIdx + 1)
                    : () => {
                        markArenaUnlocked(GAME_KEY);
                        setModalSignal((s) => s + 1);
                      }
                }
                nextLabel={
                  mode === "infinite"
                    ? "Yeni Oyun"
                    : levelIdx < basicLevels.length - 1
                    ? "Sonraki Bölüm"
                    : "Seviye Arenası'na Geç"
                }
              />
            </div>
          )}
          {status === "crashed" && (
            <div className="mt-4 w-full">
              <FeedbackBanner status="wrong" message="Yanlış! Engele çarptı, tekrar deneyelim." />
            </div>
          )}
          {status === "incomplete" && (
            <div className="mt-4 w-full">
              <FeedbackBanner status="wrong" message="Hedefe ulaşamadı, birkaç ok daha ekleyelim." />
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-slate-900">1. Yön Komutlarını Seç</h3>
              <button
                onClick={() => speakTurkish(level.hint)}
                className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 hover:bg-amber-200"
              >
                <Volume2 className="h-3.5 w-3.5" /> Dinle
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <button
                onClick={() => addCommand("UP")}
                disabled={isRunning}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-sky-300 border-b-4 bg-sky-50 p-4 text-sky-900 font-extrabold hover:bg-sky-100 active:translate-y-0.5 active:border-b-2 transition"
              >
                <ArrowUp className="h-7 w-7 text-sky-600" />
                <span className="text-xs">Yukarı</span>
              </button>
              <button
                onClick={() => addCommand("DOWN")}
                disabled={isRunning}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-emerald-300 border-b-4 bg-emerald-50 p-4 text-emerald-900 font-extrabold hover:bg-emerald-100 active:translate-y-0.5 active:border-b-2 transition"
              >
                <ArrowDown className="h-7 w-7 text-emerald-600" />
                <span className="text-xs">Aşağı</span>
              </button>
              <button
                onClick={() => addCommand("LEFT")}
                disabled={isRunning}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-violet-300 border-b-4 bg-violet-50 p-4 text-violet-900 font-extrabold hover:bg-violet-100 active:translate-y-0.5 active:border-b-2 transition"
              >
                <ArrowLeft className="h-7 w-7 text-violet-600" />
                <span className="text-xs">Sola</span>
              </button>
              <button
                onClick={() => addCommand("RIGHT")}
                disabled={isRunning}
                className="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-amber-300 border-b-4 bg-amber-50 p-4 text-amber-900 font-extrabold hover:bg-amber-100 active:translate-y-0.5 active:border-b-2 transition"
              >
                <ArrowRight className="h-7 w-7 text-amber-600" />
                <span className="text-xs">Sağa</span>
              </button>
            </div>

            {level.allowRepeat && (
              <button
                onClick={() => {
                  setRepeatNext(!repeatNext);
                  speakTurkish(repeatNext ? "Tekrar kapatıldı" : "İki kez tekrar seçildi. Şimdi bir yön seç.");
                }}
                className={`mt-3 w-full inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition ${
                  repeatNext
                    ? "border-purple-600 bg-purple-600 text-white shadow-md"
                    : "border-purple-200 bg-purple-50 text-purple-800 hover:bg-purple-100"
                }`}
              >
                <Repeat className="h-5 w-5" />
                {repeatNext ? "2x TEKRAR AKTİF — Şimdi bir yön seç!" : "2x Tekrar (Sonraki oku 2 kez yap)"}
              </button>
            )}
          </div>

          {/* Command Queue */}
          <div>
            <h3 className="text-sm font-bold text-slate-700 mb-2">
              2. Komut Sırası ({commands.length}/{level.maxCmds})
            </h3>
            <div className="min-h-[56px] flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
              {commands.length === 0 ? (
                <span className="text-xs text-slate-400">Henüz komut eklenmedi...</span>
              ) : (
                commands.map((c, i) => (
                  <button
                    key={i}
                    onClick={() => !isRunning && setCommands((prev) => prev.filter((_, idx) => idx !== i))}
                    title="Silmek için tıkla"
                    className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-bold text-white ${
                      c.count === 2 ? "bg-purple-600" : "bg-indigo-600"
                    }`}
                  >
                    {i + 1}. {c.count === 2 ? "2× " : ""}
                    {dirLabels[c.dir]}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={runCommands}
              disabled={isRunning || commands.length === 0}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-6 py-4 text-base font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              <Play className="h-5 w-5 fill-white" />
              Başlat
            </button>
            <button
              onClick={resetGame}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white px-5 py-4 text-base font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-5 w-5" />
              Sıfırla
            </button>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
