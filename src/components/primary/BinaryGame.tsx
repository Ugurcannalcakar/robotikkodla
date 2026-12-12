"use client";

import { useState } from "react";
import { CheckCircle2, Lightbulb } from "lucide-react";

const WEIGHTS = [8, 4, 2, 1];
const TARGETS = [1, 2, 3, 4, 5, 6, 7, 9, 10, 13];

interface BinaryGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function BinaryGame({ solvedIds = [], onSolve }: BinaryGameProps) {
  const [idx, setIdx] = useState(0);
  const [bits, setBits] = useState<[number, number, number, number]>([0, 0, 0, 0]);
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");

  const target = TARGETS[idx];
  const currentSum = bits.reduce((acc, b, i) => acc + b * WEIGHTS[i], 0);

  const loadLevel = (i: number) => {
    setIdx(i);
    setBits([0, 0, 0, 0]);
    setStatus("idle");
  };

  const toggleBit = (i: number) => {
    const next: [number, number, number, number] = [...bits] as [number, number, number, number];
    next[i] = next[i] === 0 ? 1 : 0;
    setBits(next);
    setStatus("idle");
  };

  const check = () => {
    if (currentSum === target) {
      setStatus("right");
      onSolve?.(idx + 1);
    } else {
      setStatus("wrong");
    }
  };

  return (
    <div className="rounded-3xl border border-violet-200 bg-white p-5 sm:p-8 shadow-sm space-y-6">
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {TARGETS.map((t, i) => (
          <button
            key={i}
            onClick={() => loadLevel(i)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
              i === idx
                ? "border-violet-500 bg-violet-100 text-violet-950"
                : solvedIds.includes(i + 1)
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {solvedIds.includes(i + 1) && <CheckCircle2 className="h-3.5 w-3.5" />}
            {i + 1}. Hedef: {t}
          </button>
        ))}
      </div>

      <div className="text-center space-y-1">
        <p className="text-sm font-semibold text-slate-600">
          Bilgisayarlar sadece <strong className="text-violet-700">0</strong> ve <strong className="text-violet-700">1</strong> kullanır! Ampulleri yakarak toplamı bul:
        </p>
        <p className="text-3xl font-extrabold text-violet-700">
          Hedef Sayı: {target}
        </p>
      </div>

      <div className="grid grid-cols-4 gap-3 max-w-md mx-auto">
        {WEIGHTS.map((w, i) => {
          const on = bits[i] === 1;
          return (
            <button
              key={w}
              onClick={() => toggleBit(i)}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 transition active:scale-95 ${
                on
                  ? "border-amber-400 bg-amber-100 text-amber-950 shadow-md"
                  : "border-slate-200 bg-slate-100 text-slate-500"
              }`}
            >
              <Lightbulb className={`h-8 w-8 mb-1 ${on ? "text-amber-500 fill-amber-400" : "text-slate-400"}`} />
              <span className="text-2xl font-mono font-extrabold">{bits[i]}</span>
              <span className="text-[11px] font-bold mt-1">+{w}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-sm font-bold text-slate-700">
          Şu anki toplam: <span className="font-mono text-lg text-indigo-700">{currentSum}</span>{" "}
          <span className="text-xs text-slate-400">({bits.join("")})</span>
        </p>
        <button
          onClick={check}
          className="rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-violet-700"
        >
          Kontrol Et
        </button>
      </div>

      {status === "right" && (
        <div className="flex items-center justify-center gap-3 rounded-xl bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-800">
          <span>🎉 Harika! {target} = {bits.join("")} (ikili kod)</span>
          {idx < TARGETS.length - 1 && (
            <button onClick={() => loadLevel(idx + 1)} className="rounded-lg bg-emerald-600 px-3 py-1 text-xs text-white">
              Sonraki →
            </button>
          )}
        </div>
      )}
      {status === "wrong" && (
        <p className="text-center text-sm font-bold text-rose-600">Toplam {currentSum} oldu, hedefimiz {target}. Tekrar dene!</p>
      )}
    </div>
  );
}
