"use client";

import { useEffect, useState } from "react";
import { Zap } from "lucide-react";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

interface LogicPuzzle {
  id: number;
  title: string;
  gate: string;
  expr: string;
  answer: 0 | 1;
}

const PUZZLES: LogicPuzzle[] = [
  { id: 1, title: "1. İlk VE", gate: "VE (AND)", expr: "1 VE 1 = ?", answer: 1 },
  { id: 2, title: "2. Kapalı VE", gate: "VE (AND)", expr: "1 VE 0 = ?", answer: 0 },
  { id: 3, title: "3. İlk VEYA", gate: "VEYA (OR)", expr: "1 VEYA 0 = ?", answer: 1 },
  { id: 4, title: "4. İki Sıfır VEYA", gate: "VEYA (OR)", expr: "0 VEYA 0 = ?", answer: 0 },
  { id: 5, title: "5. DEĞİL Tersine", gate: "DEĞİL (NOT)", expr: "DEĞİL(1) = ?", answer: 0 },
  { id: 6, title: "6. DEĞİL Sıfır", gate: "DEĞİL (NOT)", expr: "DEĞİL(0) = ?", answer: 1 },
  { id: 7, title: "7. Sol Sıfır VE", gate: "VE (AND)", expr: "0 VE 1 = ?", answer: 0 },
  { id: 8, title: "8. İki Bir VEYA", gate: "VEYA (OR)", expr: "1 VEYA 1 = ?", answer: 1 },
  { id: 9, title: "9. Çift Sıfır VE", gate: "VE (AND)", expr: "0 VE 0 = ?", answer: 0 },
  { id: 10, title: "10. Sağ Bir VEYA", gate: "VEYA (OR)", expr: "0 VEYA 1 = ?", answer: 1 },
  { id: 11, title: "11. Çift DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(DEĞİL(1)) = ?", answer: 1 },
  { id: 12, title: "12. Üçlü VE", gate: "VE (AND)", expr: "1 VE 1 VE 0 = ?", answer: 0 },
  { id: 13, title: "13. Üçlü VEYA", gate: "VEYA (OR)", expr: "0 VEYA 0 VEYA 1 = ?", answer: 1 },
  { id: 14, title: "14. VE Sonrası DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(1 VE 0) = ?", answer: 1 },
  { id: 15, title: "15. VEYA Sonrası DEĞİL", gate: "DEĞİL (NOT)", expr: "DEĞİL(1 VEYA 0) = ?", answer: 0 },
  { id: 16, title: "16. Karmalı 1", gate: "VE (AND)", expr: "(1 VEYA 0) VE 1 = ?", answer: 1 },
  { id: 17, title: "17. Karmalı 2", gate: "VEYA (OR)", expr: "(0 VE 1) VEYA 0 = ?", answer: 0 },
  { id: 18, title: "18. Çift Anahtar", gate: "VE (AND)", expr: "A=1, B=1 → A VE B = ?", answer: 1 },
  { id: 19, title: "19. Biri Açık", gate: "VEYA (OR)", expr: "A=0, B=1 → A VEYA B = ?", answer: 1 },
  { id: 20, title: "20. Biri Kapalı", gate: "VE (AND)", expr: "A=1, B=0 → A VE B = ?", answer: 0 },
  { id: 21, title: "21. Ters A", gate: "DEĞİL (NOT)", expr: "A=0 → DEĞİL(A) = ?", answer: 1 },
  { id: 22, title: "22. İkisi de 1", gate: "VE (AND)", expr: "(1 VE 1) VE (1 VE 1) = ?", answer: 1 },
  { id: 23, title: "23. Parantezli", gate: "VEYA (OR)", expr: "(0 VE 0) VEYA (1 VE 1) = ?", answer: 1 },
  { id: 24, title: "24. Değil Ters", gate: "DEĞİL (NOT)", expr: "DEĞİL(0 VEYA 0) = ?", answer: 1 },
  { id: 25, title: "25. Şampiyon Kapı", gate: "VE (AND)", expr: "(1 VEYA 0) VE DEĞİL(1) = ?", answer: 0 },
];

function evalBinaryOp(op: "VE" | "VEYA" | "XOR", a: number, b: number): 0 | 1 {
  if (op === "VE") return (a & b) as 0 | 1;
  if (op === "VEYA") return (a | b) as 0 | 1;
  return (a ^ b) as 0 | 1;
}

function generateArenaLogic(tier: ArenaTier, seed: number): LogicPuzzle {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const a = (rnd() % 2) as 0 | 1;
  const b = (rnd() % 2) as 0 | 1;
  const c = (rnd() % 2) as 0 | 1;
  const d = (rnd() % 2) as 0 | 1;
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";

  if (tier === "kolay") {
    const mode = rnd() % 3;
    if (mode === 0) return { id: 10000 + seed, title: `${tName} • VE Kapısı #${seed}`, gate: "VE (AND)", expr: `${a} VE ${b} = ?`, answer: evalBinaryOp("VE", a, b) };
    if (mode === 1) return { id: 10000 + seed, title: `${tName} • VEYA Kapısı #${seed}`, gate: "VEYA (OR)", expr: `${a} VEYA ${b} = ?`, answer: evalBinaryOp("VEYA", a, b) };
    return { id: 10000 + seed, title: `${tName} • DEĞİL Kapısı #${seed}`, gate: "DEĞİL (NOT)", expr: `DEĞİL(${a}) = ?`, answer: (a === 1 ? 0 : 1) as 0 | 1 };
  }

  if (tier === "orta") {
    const mode = rnd() % 4;
    if (mode === 0) {
      const op = rnd() % 2 === 0 ? "VE" : "VEYA";
      const inner = evalBinaryOp(op, a, b);
      return { id: 10000 + seed, title: `${tName} • Tersleme #${seed}`, gate: `DEĞİL + ${op}`, expr: `DEĞİL(${a} ${op} ${b}) = ?`, answer: (inner === 1 ? 0 : 1) as 0 | 1 };
    }
    if (mode === 1) {
      const op = rnd() % 2 === 0 ? "VE" : "VEYA";
      const ans = evalBinaryOp(op, evalBinaryOp(op, a, b), c);
      return { id: 10000 + seed, title: `${tName} • Üçlü ${op} #${seed}`, gate: `Üçlü ${op}`, expr: `${a} ${op} ${b} ${op} ${c} = ?`, answer: ans };
    }
    if (mode === 2) {
      return { id: 10000 + seed, title: `${tName} • XOR Kapısı #${seed}`, gate: "XOR (Farklıysa 1)", expr: `${a} XOR ${b} = ?`, answer: evalBinaryOp("XOR", a, b) };
    }
    const op = rnd() % 2 === 0 ? "VE" : "VEYA";
    const ans = evalBinaryOp(op, a === 1 ? 0 : 1, b);
    return { id: 10000 + seed, title: `${tName} • DEĞİL + ${op} #${seed}`, gate: `DEĞİL & ${op}`, expr: `DEĞİL(${a}) ${op} ${b} = ?`, answer: ans };
  }

  if (tier === "zor") {
    const ops: ("VE" | "VEYA" | "XOR")[] = ["VE", "VEYA", "XOR"];
    const g1 = ops[rnd() % 3];
    const g2 = ops[rnd() % 2];
    const negateC = rnd() % 2 === 0;
    const inner = evalBinaryOp(g1, a, b);
    const rhs = negateC ? ((c === 1 ? 0 : 1) as 0 | 1) : c;
    const ans = evalBinaryOp(g2, inner, rhs);
    return {
      id: 10000 + seed,
      title: `${tName} • Parantezli Devre #${seed}`,
      gate: `Bileşik (${g1} / ${g2})`,
      expr: negateC ? `(${a} ${g1} ${b}) ${g2} DEĞİL(${c}) = ?` : `(${a} ${g1} ${b}) ${g2} ${c} = ?`,
      answer: ans,
    };
  }

  // Ultra: 4-input nested logic circuits
  const ops: ("VE" | "VEYA" | "XOR")[] = ["VE", "VEYA", "XOR"];
  const g1 = ops[rnd() % 3];
  const g2 = ops[rnd() % 3];
  const gTop = ops[rnd() % 2];
  const invertAll = rnd() % 2 === 0;
  const left = evalBinaryOp(g1, a, b);
  const right = evalBinaryOp(g2, c, d);
  const combined = evalBinaryOp(gTop, left, right);
  const ans = (invertAll ? (combined === 1 ? 0 : 1) : combined) as 0 | 1;
  return {
    id: 10000 + seed,
    title: `${tName} • 4 Girişli Devre #${seed}`,
    gate: "4 Girişli Mantık Devresi",
    expr: invertAll
      ? `DEĞİL((${a} ${g1} ${b}) ${gTop} (${c} ${g2} ${d})) = ?`
      : `(${a} ${g1} ${b}) ${gTop} (${c} ${g2} ${d}) = ?`,
    answer: ans,
  };
}

interface LogicGateGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function LogicGateGame({ solvedIds = [], onSolve }: LogicGateGameProps) {
  const arena = useGameArena({
    gameKey: "primary_logic",
    returnPath: "/ilkokul?game=logic&arena=1",
    allItems: PUZZLES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaLogic(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedBit, setPickedBit] = useState<0 | 1 | null>(null);
  const p = arena.currentItem;

  useEffect(() => {
    setStatus("idle");
    setPickedBit(null);
  }, [p.id, arena.mode, arena.tier, arena.infSeed]);

  const pick = (v: 0 | 1) => {
    setPickedBit(v);
    if (v === p.answer) {
      setStatus("right");
      arena.handleWin();
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-fuchsia-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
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
              setPickedBit(null);
            }
          }}
          getLabel={(item) => item.title}
          accent="purple"
        />
      ) : (
        <p className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {p.title}</p>
      )}

      <div className="rounded-2xl bg-slate-900 p-6 text-center text-white space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-fuchsia-400">
          <Zap className="h-4 w-4" /> {p.gate}
        </div>
        <p className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-300">{p.expr}</p>
        <p className="text-xs text-slate-400">1 = AÇIK (Doğru) • 0 = KAPALI (Yanlış)</p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
        {([0, 1] as const).map((bit) => {
          const isPicked = pickedBit === bit;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={bit}
              onClick={() => pick(bit)}
              className={`flex flex-col items-center justify-center rounded-3xl border-4 p-6 active:scale-95 transition ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : bit === 0
                  ? "border-slate-300 bg-slate-100 text-slate-800 hover:border-fuchsia-400"
                  : "border-amber-300 bg-amber-50 text-amber-700 hover:border-fuchsia-400"
              }`}
            >
              <span className="text-4xl font-mono font-extrabold">{bit} {isRight && "✓"} {isWrong && "✗"}</span>
              <span className="text-xs font-bold mt-1">{bit === 0 ? "KAPALI" : "AÇIK"}</span>
            </button>
          );
        })}
      </div>

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message={`Doğru! Sonuç = ${p.answer}`}
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedBit(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message="Yanlış! VE ikisi de 1 ise 1, VEYA biri 1 ise 1 verir." />}
      </>
      )}
    </div>
  );
}
