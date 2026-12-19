"use client";

import { useEffect, useState } from "react";
import { Box } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface VarPuzzle {
  id: number;
  title: string;
  code: string;
  varName: string;
  options: number[];
  answer: number;
}

const PUZZLES: VarPuzzle[] = [
  { id: 1, title: "1. İlk Kutu", code: "x = 5\nx = x + 3", varName: "x", options: [8, 6, 9], answer: 8 },
  { id: 2, title: "2. Skor Kutusu", code: "skor = 10\nskor = skor + 5", varName: "skor", options: [12, 15, 20], answer: 15 },
  { id: 3, title: "3. Can Azaldı", code: "can = 5\ncan = can - 2", varName: "can", options: [3, 4, 2], answer: 3 },
  { id: 4, title: "4. İki Katı", code: "a = 4\na = a × 2", varName: "a", options: [6, 10, 8], answer: 8 },
  { id: 5, title: "5. Üzerine Yaz", code: "puan = 7\npuan = 20", varName: "puan", options: [27, 20, 7], answer: 20 },
  { id: 6, title: "6. İki Adım", code: "x = 2\nx = x + 4\nx = x + 1", varName: "x", options: [7, 6, 8], answer: 7 },
  { id: 7, title: "7. Kutu Toplama", code: "a = 3\nb = 5\ntoplam = a + b", varName: "toplam", options: [7, 9, 8], answer: 8 },
  { id: 8, title: "8. Çıkarma", code: "elma = 12\nelma = elma - 4", varName: "elma", options: [8, 9, 6], answer: 8 },
  { id: 9, title: "9. Hız Artışı", code: "hiz = 10\nhiz = hiz + 10\nhiz = hiz - 5", varName: "hiz", options: [15, 20, 25], answer: 15 },
  { id: 10, title: "10. Yarısı", code: "k = 18\nk = k ÷ 2", varName: "k", options: [6, 9, 10], answer: 9 },
  { id: 11, title: "11. Kopyala", code: "a = 9\nb = a\nb = b + 1", varName: "b", options: [10, 9, 11], answer: 10 },
  { id: 12, title: "12. Süre Sayacı", code: "sn = 0\nsn = sn + 15\nsn = sn + 15", varName: "sn", options: [25, 30, 35], answer: 30 },
  { id: 13, title: "13. Çarp ve Topla", code: "n = 3\nn = n × 3\nn = n + 1", varName: "n", options: [10, 9, 12], answer: 10 },
  { id: 14, title: "14. Altın Kutusu", code: "altin = 20\naltin = altin - 6\naltin = altin + 2", varName: "altin", options: [14, 16, 18], answer: 16 },
  { id: 15, title: "15. Pil Durumu", code: "pil = 100\npil = pil - 30", varName: "pil", options: [60, 70, 80], answer: 70 },
  { id: 16, title: "16. Mesafe", code: "cm = 50\ncm = cm ÷ 2\ncm = cm + 5", varName: "cm", options: [30, 25, 35], answer: 30 },
  { id: 17, title: "17. Sıfırlama", code: "sayac = 99\nsayac = 0\nsayac = sayac + 4", varName: "sayac", options: [103, 4, 0], answer: 4 },
  { id: 18, title: "18. Üç Kutu", code: "x = 2\ny = 3\nz = x × y", varName: "z", options: [6, 5, 8], answer: 6 },
  { id: 19, title: "19. Sıcaklık", code: "isi = 22\nisi = isi + 6\nisi = isi - 3", varName: "isi", options: [25, 28, 31], answer: 25 },
  { id: 20, title: "20. Takım Puanı", code: "p = 15\np = p + 10\np = p × 2", varName: "p", options: [35, 50, 40], answer: 50 },
  { id: 21, title: "21. Yıldızlar", code: "y = 8\ny = y + 7", varName: "y", options: [14, 15, 16], answer: 15 },
  { id: 22, title: "22. Geri Adım", code: "konum = 12\nkonum = konum - 5\nkonum = konum - 2", varName: "konum", options: [5, 7, 3], answer: 5 },
  { id: 23, title: "23. Kalan Sayı", code: "t = 14\nt = t - 4\nt = t ÷ 2", varName: "t", options: [10, 5, 7], answer: 5 },
  { id: 24, title: "24. Çift Artış", code: "m = 5\nm = m + m\nm = m + 3", varName: "m", options: [13, 10, 15], answer: 13 },
  { id: 25, title: "25. Şampiyon Kutu", code: "s = 4\ns = s × 5\ns = s - 8", varName: "s", options: [12, 16, 20], answer: 12 },
];

interface VariableBoxGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function generateArenaVar(tier: ArenaTier, seed: number): VarPuzzle {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const varNames = ["x", "skor", "enerji", "altin", "puan", "hiz", "pil", "adim"];
  const v = varNames[rnd() % varNames.length];
  const variant = rnd() % 3;
  const a = 3 + (rnd() % 12);
  const b = 2 + (rnd() % 9);
  const c = 1 + (rnd() % 6);
  let code = "";
  let varName = v;
  let answer = 0;
  let distractors: number[] = [];

  if (tier === "kolay") {
    if (variant === 0) {
      code = `${v} = ${a}\n${v} = ${v} + ${b}`;
      answer = a + b;
      distractors = [a + b + 1, Math.max(1, a + b - 2)];
    } else if (variant === 1) {
      const start = a + b + 2;
      code = `${v} = ${start}\n${v} = ${v} - ${b}`;
      answer = start - b;
      distractors = [start + b, Math.max(1, answer - 2)];
    } else {
      const fresh = 5 + (rnd() % 15);
      code = `${v} = ${a}\n${v} = ${fresh}`;
      answer = fresh;
      distractors = [a + fresh, a];
    }
  } else if (tier === "orta") {
    if (variant === 0) {
      const start = a + 5;
      code = `${v} = ${start}\n${v} = ${v} + ${b}\n${v} = ${v} - ${c}`;
      answer = start + b - c;
      distractors = [start + b + c, start + b, Math.max(1, answer - 2)];
    } else if (variant === 1) {
      const x0 = 2 + (rnd() % 8);
      const m = 2 + (rnd() % 2);
      code = `${v} = ${x0}\n${v} = ${v} × ${m}\n${v} = ${v} + ${c}`;
      answer = x0 * m + c;
      distractors = [(x0 + c) * m, x0 + m + c, answer + 2];
    } else {
      const half = 4 + (rnd() % 9);
      const even = half * 2;
      code = `${v} = ${even}\n${v} = ${v} ÷ 2\n${v} = ${v} + ${b}`;
      answer = half + b;
      distractors = [even + b, Math.max(1, half - b), answer + 2];
    }
  } else if (tier === "zor") {
    if (variant === 0) {
      const x0 = 2 + (rnd() % 7);
      const m = 2 + (rnd() % 3);
      code = `${v} = ${x0}\n${v} = ${v} × ${m}\n${v} = ${v} + ${b}\n${v} = ${v} - ${c}`;
      answer = x0 * m + b - c;
      distractors = [(x0 + b) * m - c, x0 * m + b, answer + 3, Math.max(1, answer - 2)];
    } else if (variant === 1) {
      const vA = 3 + (rnd() % 8);
      const vB = 4 + (rnd() % 8);
      varName = "toplam";
      code = `a = ${vA}\nb = ${vB}\na = a + ${c}\ntoplam = a + b`;
      answer = vA + c + vB;
      distractors = [vA + vB, vA + vB + c * 2, answer - 2];
    } else {
      const x0 = 4 + (rnd() % 6);
      code = `${v} = ${x0}\n${v} = ${v} + ${v}\n${v} = ${v} + ${b}`;
      answer = x0 * 2 + b;
      distractors = [x0 + b, (x0 + b) * 2, answer + 3];
    }
  } else {
    if (variant === 0) {
      const x0 = 3 + (rnd() % 6);
      const m = 2 + (rnd() % 3);
      code = `${v} = ${x0}\n${v} = ${v} + ${b}\n${v} = ${v} × ${m}\n${v} = ${v} - ${c}`;
      answer = (x0 + b) * m - c;
      distractors = [x0 + b * m - c, (x0 + b) * m + c, (x0 + b) * m];
    } else if (variant === 1) {
      const a0 = 4 + (rnd() % 6);
      const b0 = 2 + (rnd() % 5);
      varName = "sonuc";
      code = `a = ${a0}\nb = a + ${b0}\na = a × 2\nsonuc = a + b`;
      answer = a0 * 2 + (a0 + b0);
      distractors = [a0 + a0 + b0, a0 * 2 + b0, (a0 + b0) * 2];
    } else {
      const a0 = 5 + (rnd() % 8);
      const b0 = 10 + (rnd() % 9);
      varName = "b";
      code = `a = ${a0}\nb = ${b0}\na = b - a\nb = a × 2 + ${c}`;
      const a1 = b0 - a0;
      answer = a1 * 2 + c;
      distractors = [a0 * 2 + c, b0 - a0 + c, answer + 4];
    }
  }

  const optCount = tier === "zor" || tier === "ultra" ? 4 : 3;
  const set = new Set<number>([answer]);
  for (const d of distractors) {
    if (set.size >= optCount) break;
    if (d > 0 && d !== answer) set.add(d);
  }
  let guard = 0;
  while (set.size < optCount && guard < 40) {
    guard++;
    const delta = 1 + (rnd() % 5);
    const cand = rnd() % 2 === 0 ? answer + delta : Math.max(1, answer - delta);
    if (cand !== answer) set.add(cand);
  }
  const options = Array.from(set);
  for (let i = options.length - 1; i > 0; i--) {
    const j = rnd() % (i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }

  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `Seviye Arenası • ${tName} #${seed}`,
    code,
    varName,
    options,
    answer,
  };
}

export function VariableBoxGame({ solvedIds = [], onSolve }: VariableBoxGameProps) {
  const arena = useGameArena({
    gameKey: "primary_vars",
    returnPath: "/ilkokul?game=vars&arena=1",
    allItems: PUZZLES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaVar(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const p = arena.currentItem;
  const displayOptions =
    arena.mode === "infinite"
      ? p.options
      : p.options.map((_, o) => p.options[(p.id + o) % p.options.length]);

  useEffect(() => {
    setStatus("idle");
    setPickedOpt(null);
  }, [p.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (v: number) => {
    setPickedOpt(v);
    if (v === p.answer) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      {arena.mode === "basic" ? (
        <BasicLevelStrip
          items={arena.basicItems}
          activeIdx={arena.idx}
          maxUnlockedIdx={arena.maxUnlockedIdx}
          solvedIds={solvedIds}
          onSelect={(i) => {
            if (arena.selectBasicIdx(i)) {
              setStatus("idle");
              setPickedOpt(null);
            }
          }}
          getLabel={(item) => item.title}
          accent="teal"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ {p.title}</p>
      )}

      <div className="rounded-2xl bg-slate-900 p-5 text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-400">
          <Box className="h-4 w-4" /> DEĞİŞKEN KUTUSU
        </div>
        <pre className="font-mono text-base sm:text-lg text-cyan-300 whitespace-pre-wrap">{p.code}</pre>
      </div>

      <p className="text-center text-base sm:text-lg font-extrabold text-slate-900">
        Kod çalıştıktan sonra <span className="font-mono text-teal-700">{p.varName}</span> kutusunun içinde hangi sayı olur?
      </p>

      <div className="flex flex-wrap justify-center gap-4">
        {displayOptions.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={opt}
              onClick={() => pick(opt)}
              className={`flex h-20 w-28 items-center justify-center rounded-2xl border-4 text-2xl font-extrabold active:scale-95 transition shadow-sm ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 text-slate-900 hover:border-teal-400 hover:bg-teal-50"
              }`}
            >
              {opt} {isRight && "✓"} {isWrong && "✗"}
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! ${p.varName} = ${p.answer}`}
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedOpt(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! Satır satır tekrar takip et." />}
      </>
      )}
    </div>
  );
}
