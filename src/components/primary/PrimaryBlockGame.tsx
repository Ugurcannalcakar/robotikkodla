"use client";

import { useState } from "react";
import { CheckCircle2, Play, Repeat, RotateCcw, Trash2 } from "lucide-react";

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

interface PrimaryBlockGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function PrimaryBlockGame({ solvedIds = [], onSolve }: PrimaryBlockGameProps) {
  const [idx, setIdx] = useState(0);
  const level = LEVELS[idx];
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [repeat, setRepeat] = useState<RepeatCount>(1);
  const [pos, setPos] = useState({ x: level.start.x, y: level.start.y, h: level.start.h });
  const [collected, setCollected] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState<"idle" | "won" | "crash" | "miss">("idle");
  const [activeId, setActiveId] = useState<string | null>(null);

  const loadLevel = (i: number) => {
    const next = LEVELS[i];
    setIdx(i);
    setBlocks([]);
    setRepeat(1);
    setPos({ x: next.start.x, y: next.start.y, h: next.start.h });
    setCollected([]);
    setRunning(false);
    setStatus("idle");
    setActiveId(null);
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
      setStatus("won");
      onSolve?.(level.id);
    } else {
      setStatus("miss");
    }
    setRunning(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {LEVELS.map((l, i) => (
          <button
            key={l.id}
            onClick={() => loadLevel(i)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx
                ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                : solvedIds.includes(l.id)
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(l.id) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {l.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 rounded-3xl border border-emerald-200 bg-white p-4 sm:p-6 shadow-sm">
        {/* 5x5 Board */}
        <div className="flex flex-col items-center space-y-3">
          <p className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 text-center w-full">
            {level.story}
          </p>

          <div className="grid grid-cols-5 gap-1.5 sm:gap-2 bg-slate-100 p-3 rounded-2xl border border-slate-200 w-full max-w-[360px]">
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
                  className={`flex aspect-square items-center justify-center rounded-xl border text-2xl sm:text-3xl ${
                    isRobot
                      ? "bg-indigo-600 border-indigo-700 text-white shadow"
                      : isGoal
                      ? "bg-emerald-500 border-emerald-600 text-white"
                      : isWall
                      ? "bg-slate-700 border-slate-800"
                      : "bg-white border-slate-200"
                  }`}
                >
                  {isRobot ? HEADING_ARROW[pos.h] : isGoal ? "🏁" : isWall ? "🧱" : hasGem ? "💎" : ""}
                </div>
              );
            })}
          </div>

          {status === "won" && (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800">
              <span>🎉 Görev Tamam!</span>
              {idx < LEVELS.length - 1 && (
                <button onClick={() => loadLevel(idx + 1)} className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white">
                  Sonraki →
                </button>
              )}
            </div>
          )}
          {status === "crash" && <p className="text-xs font-bold text-rose-600">💥 Duvara çarptı! Bloklarını kontrol et.</p>}
          {status === "miss" && <p className="text-xs font-bold text-amber-700">Bayrağa ulaşamadı, tekrar dene!</p>}
        </div>

        {/* Visual Block Builder */}
        <div className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Blok Paleti</h3>
            <div className="grid grid-cols-3 gap-2">
              <button onClick={() => addBlock("FWD")} className="rounded-xl bg-blue-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-blue-700">
                + İleri Git
              </button>
              <button onClick={() => addBlock("LEFT")} className="rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-indigo-700">
                + Sola Dön
              </button>
              <button onClick={() => addBlock("RIGHT")} className="rounded-xl bg-purple-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-purple-700">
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
            <div className="rounded-lg bg-amber-500 px-3 py-1 text-[11px] font-bold text-slate-950 w-fit">
              Başlatıldığında ({blocks.length}/{level.maxBlocks} blok)
            </div>
            {blocks.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">Blok ekleyerek algoritmanı oluştur!</p>
            ) : (
              blocks.map((b, i) => (
                <div
                  key={b.id}
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-bold text-white ${
                    activeId === b.id ? "ring-2 ring-cyan-300" : ""
                  } ${b.repeat > 1 ? "bg-amber-600" : "bg-blue-600"}`}
                >
                  <span>
                    {i + 1}. {b.repeat > 1 ? `Tekrarla ${b.repeat}x → ` : ""}
                    {CMD_LABEL[b.cmd]}
                  </span>
                  <button onClick={() => !running && setBlocks((prev) => prev.filter((x) => x.id !== b.id))} className="text-rose-200 hover:text-white">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="flex gap-2">
            <button onClick={run} disabled={running || blocks.length === 0} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50">
              <Play className="h-4 w-4 fill-white" /> Çalıştır
            </button>
            <button onClick={() => loadLevel(idx)} className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">
              <RotateCcw className="h-4 w-4" /> Sıfırla
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
