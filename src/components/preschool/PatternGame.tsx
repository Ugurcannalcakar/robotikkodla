"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Lock, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { getActiveStudent } from "@/lib/platformStore";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";
import {
  InfiniteModeBar,
  isArenaPermanentlyUnlocked,
  markArenaUnlocked,
  recordArenaWin,
  type InfiniteTier,
} from "@/components/InfiniteModeBar";

interface PatternPuzzle {
  id: number;
  title: string;
  sequence: string[];
  options: string[];
  answer: string;
}

const PUZZLES: PatternPuzzle[] = [
  { id: 1, title: "1. Renk (AB)", sequence: ["🔴", "🔵", "🔴", "🔵"], options: ["🔴", "🟡", "🟢"], answer: "🔴" },
  { id: 2, title: "2. Şeker (AAB)", sequence: ["⭐", "⭐", "❤️", "⭐", "⭐"], options: ["⭐", "❤️", "🌙"], answer: "❤️" },
  { id: 3, title: "3. Meyve (ABC)", sequence: ["🍎", "🍌", "🍇", "🍎", "🍌"], options: ["🍎", "🍌", "🍇"], answer: "🍇" },
  { id: 4, title: "4. Robot (ABB)", sequence: ["🤖", "⚡", "⚡", "🤖", "⚡"], options: ["🤖", "⚡", "🔋"], answer: "⚡" },
  { id: 5, title: "5. Gökyüzü", sequence: ["☀️", "🌙", "⭐", "☀️", "🌙"], options: ["☀️", "🌙", "⭐"], answer: "⭐" },
  { id: 6, title: "6. Hayvanlar", sequence: ["🐱", "🐶", "🐱", "🐶"], options: ["🐱", "🐶", "🐸"], answer: "🐱" },
  { id: 7, title: "7. Araçlar", sequence: ["🚗", "🚌", "✈️", "🚗", "🚌"], options: ["🚗", "🚌", "✈️"], answer: "✈️" },
  { id: 8, title: "8. Hava Durumu", sequence: ["🌧️", "🌧️", "🌈", "🌧️", "🌧️"], options: ["🌧️", "🌈", "❄️"], answer: "🌈" },
  { id: 9, title: "9. Müzik Ritmi", sequence: ["🥁", "🎵", "🎵", "🥁", "🎵"], options: ["🥁", "🎵", "🎸"], answer: "🎵" },
  { id: 10, title: "10. Şekiller", sequence: ["🔺", "🟦", "🟢", "🔺", "🟦"], options: ["🔺", "🟦", "🟢"], answer: "🟢" },
  { id: 11, title: "11. Deniz", sequence: ["🐠", "🐙", "🐠", "🐙"], options: ["🐠", "🐙", "🐳"], answer: "🐠" },
  { id: 12, title: "12. Çiçekler", sequence: ["🌻", "🌹", "🌹", "🌻", "🌹"], options: ["🌻", "🌹", "🌷"], answer: "🌹" },
  { id: 13, title: "13. Kış", sequence: ["❄️", "❄️", "⛄", "❄️", "❄️"], options: ["❄️", "⛄", "🧤"], answer: "⛄" },
  { id: 14, title: "14. Spor", sequence: ["⚽", "🏀", "🎾", "⚽", "🏀"], options: ["⚽", "🏀", "🎾"], answer: "🎾" },
  { id: 15, title: "15. Uzay", sequence: ["🚀", "🪐", "🚀", "🪐"], options: ["🚀", "🪐", "☄️"], answer: "🚀" },
  { id: 16, title: "16. Kahvaltı", sequence: ["🥚", "🍞", "🧀", "🥚", "🍞"], options: ["🥚", "🍞", "🧀"], answer: "🧀" },
  { id: 17, title: "17. Böcekler", sequence: ["🐝", "🦋", "🦋", "🐝", "🦋"], options: ["🐝", "🦋", "🐞"], answer: "🦋" },
  { id: 18, title: "18. Enerji", sequence: ["🔋", "💡", "🔋", "💡"], options: ["🔋", "💡", "🔌"], answer: "🔋" },
  { id: 19, title: "19. Doğa", sequence: ["🌳", "🌳", "🍃", "🌳", "🌳"], options: ["🌳", "🍃", "🍄"], answer: "🍃" },
  { id: 20, title: "20. Tatlılar", sequence: ["🍦", "🍰", "🍩", "🍦", "🍰"], options: ["🍦", "🍰", "🍩"], answer: "🍩" },
  { id: 21, title: "21. Okul", sequence: ["📚", "✏️", "📚", "✏️"], options: ["📚", "✏️", "🎒"], answer: "📚" },
  { id: 22, title: "22. Gezegen", sequence: ["🌍", "🌕", "🌕", "🌍", "🌕"], options: ["🌍", "🌕", "⭐"], answer: "🌕" },
  { id: 23, title: "23. Oyuncak", sequence: ["🧸", "🎈", "🎈", "🧸", "🎈"], options: ["🧸", "🎈", "🎲"], answer: "🎈" },
  { id: 24, title: "24. Kodlama", sequence: ["⚙️", "💻", "🤖", "⚙️", "💻"], options: ["⚙️", "💻", "🤖"], answer: "🤖" },
  { id: 25, title: "25. Şampiyon", sequence: ["🥉", "🥈", "🥇", "🥉", "🥈"], options: ["🥉", "🥈", "🥇"], answer: "🥇" },
];

interface PatternGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

const TOKEN_POOL = ["🍎", "⭐", "🔴", "🔵", "🟢", "🟡", "🟣", "🔺", "🔷", "🌙", "☀️", "☁️", "🚀", "🚗", "💡", "🔋", "🌸", "🌳", "🎈", "🤖", "🍓", "🍌", "⚽", "🎵"];

function generateInfinitePattern(tier: InfiniteTier, seed: number): PatternPuzzle {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const pickIdx = (max: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s % max;
  };
  const pool = [...TOKEN_POOL];
  const chosen: string[] = [];
  for (let i = 0; i < 4; i++) {
    const k = pickIdx(pool.length);
    chosen.push(pool.splice(k, 1)[0]);
  }
  const [a, b, c, d] = chosen;
  const variant = pickIdx(4);

  if (tier === "kolay") {
    if (variant === 0) return { id: 1000 + seed, title: `Seviye Arenası • Kolay (AB) #${seed}`, sequence: [a, b, a, b], options: [a, b, c], answer: a };
    if (variant === 1) return { id: 1000 + seed, title: `Seviye Arenası • Kolay (AB) #${seed}`, sequence: [a, b, a], options: [a, b, c], answer: b };
    if (variant === 2) return { id: 1000 + seed, title: `Seviye Arenası • Kolay (AB) #${seed}`, sequence: [a, b, a, b, a], options: [a, b, c], answer: b };
    return { id: 1000 + seed, title: `Seviye Arenası • Kolay (AA-B) #${seed}`, sequence: [a, a, b, a, a], options: [a, b, c], answer: b };
  }
  if (tier === "orta") {
    if (variant === 0) return { id: 1000 + seed, title: `Seviye Arenası • Orta (AAB) #${seed}`, sequence: [a, a, b, a, a], options: [a, b, c], answer: b };
    if (variant === 1) return { id: 1000 + seed, title: `Seviye Arenası • Orta (ABB) #${seed}`, sequence: [a, b, b, a, b], options: [a, b, c], answer: b };
    if (variant === 2) return { id: 1000 + seed, title: `Seviye Arenası • Orta (AABB) #${seed}`, sequence: [a, a, b, b, a], options: [a, b, c], answer: a };
    return { id: 1000 + seed, title: `Seviye Arenası • Orta (ABC) #${seed}`, sequence: [a, b, c, a, b], options: [a, b, c], answer: c };
  }
  if (tier === "zor") {
    if (variant === 0) return { id: 1000 + seed, title: `Seviye Arenası • Zor (ABC) #${seed}`, sequence: [a, b, c, a, b, c], options: [a, b, c, d], answer: a };
    if (variant === 1) return { id: 1000 + seed, title: `Seviye Arenası • Zor (AABC) #${seed}`, sequence: [a, a, b, c, a, a], options: [a, b, c, d], answer: b };
    if (variant === 2) return { id: 1000 + seed, title: `Seviye Arenası • Zor (ABBC) #${seed}`, sequence: [a, b, b, c, a, b], options: [a, b, c, d], answer: b };
    return { id: 1000 + seed, title: `Seviye Arenası • Zor (ABAC) #${seed}`, sequence: [a, b, a, c, a, b], options: [a, b, c, d], answer: a };
  }
  if (variant === 0) return { id: 1000 + seed, title: `Seviye Arenası • Ultra Zor (ABAC) #${seed}`, sequence: [a, b, a, c, a, b, a], options: [a, b, c, d], answer: c };
  if (variant === 1) return { id: 1000 + seed, title: `Seviye Arenası • Ultra Zor (ABCD) #${seed}`, sequence: [a, b, c, d, a, b, c], options: [a, b, c, d], answer: d };
  if (variant === 2) return { id: 1000 + seed, title: `Seviye Arenası • Ultra Zor (ABCB) #${seed}`, sequence: [a, b, c, b, a, b], options: [a, b, c, d], answer: c };
  return { id: 1000 + seed, title: `Seviye Arenası • Ultra Zor (AABB-C) #${seed}`, sequence: [a, a, b, b, c, a, a], options: [a, b, c, d], answer: b };
}

const GAME_KEY = "preschool_pattern";
const RETURN_PATH = "/okul-oncesi?game=pattern&arena=1";

export function PatternGame({ solvedIds = [], onSolve }: PatternGameProps) {
  const basicPuzzles = PUZZLES.slice(0, 15);
  const [mode, setMode] = useState<"basic" | "infinite">("basic");
  const [tier, setTier] = useState<InfiniteTier>("kolay");
  const [infSeed, setInfSeed] = useState(1);
  const [infSolved, setInfSolved] = useState(0);
  const [loggedIn, setLoggedIn] = useState(false);
  const [modalSignal, setModalSignal] = useState(0);

  const firstUnsolvedIdx = basicPuzzles.findIndex((p) => !solvedIds.includes(p.id));
  const maxUnlockedIdx = firstUnsolvedIdx === -1 ? basicPuzzles.length - 1 : firstUnsolvedIdx;

  const [idx, setIdx] = useState(0);
  const [syncedInitial, setSyncedInitial] = useState(false);

  useEffect(() => {
    if (!syncedInitial && solvedIds.length > 0) {
      setSyncedInitial(true);
      setIdx(maxUnlockedIdx);
    }
  }, [solvedIds.length, maxUnlockedIdx, syncedInitial]);

  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const puzzle =
    mode === "infinite"
      ? generateInfinitePattern(tier, infSeed)
      : basicPuzzles[idx] ?? basicPuzzles[0];
  const [shuffledOpts, setShuffledOpts] = useState<string[]>(puzzle.options);

  useEffect(() => {
    setInfSeed(1 + Math.floor(Math.random() * 899));
    const hasStudent = Boolean(getActiveStudent());
    setLoggedIn(hasStudent);
    const params = new URLSearchParams(window.location.search);
    const wantsArena = params.get("arena") === "1";
    if (hasStudent && (wantsArena || isArenaPermanentlyUnlocked(GAME_KEY))) {
      setMode("infinite");
    }
  }, []);

  useEffect(() => {
    const arr = [...puzzle.options];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setShuffledOpts(arr);
  }, [idx, mode, tier, infSeed]);

  const choose = (opt: string) => {
    setPickedOpt(opt);
    if (opt === puzzle.answer) {
      setFeedback("right");
      speakTr("Harika! Doğru örüntüyü buldun!");
      if (mode === "infinite") {
        setInfSolved((n) => n + 1);
        recordArenaWin(GAME_KEY, tier);
      } else {
        onSolve?.(puzzle.id);
        if (idx === basicPuzzles.length - 1) {
          markArenaUnlocked(GAME_KEY);
        }
      }
    } else {
      setFeedback("wrong");
      speakTr("Hmm, bir daha bakalım. Sıradaki hangisi olmalı?");
    }
  };

  return (
    <div className="rounded-3xl border border-emerald-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar
        gameKey={GAME_KEY}
        returnPath={RETURN_PATH}
        mode={mode}
        onModeChange={(m) => {
          setMode(m);
          setFeedback("idle");
          setPickedOpt(null);
        }}
        tier={tier}
        onTierChange={(t) => {
          setTier(t);
          setInfSeed((s) => s + 1);
          setFeedback("idle");
          setPickedOpt(null);
        }}
        basicDoneCount={solvedIds.filter((id) => id <= 15).length}
        basicTotal={15}
        infiniteSolvedCount={infSolved}
        externalModalSignal={modalSignal}
      />

      {mode === "infinite" && !loggedIn ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {mode === "basic" ? (
        <div className="flex gap-1.5 overflow-x-auto max-w-full pb-1">
          {basicPuzzles.map((p, i) => {
            const locked = i > maxUnlockedIdx;
            return (
              <button
                key={p.id}
                disabled={locked}
                onClick={() => {
                  if (locked) return;
                  setIdx(i);
                  setFeedback("idle");
                  setPickedOpt(null);
                }}
                className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-1.5 text-xs font-bold ${
                  locked
                    ? "border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed opacity-65"
                    : i === idx
                    ? "border-emerald-500 bg-emerald-100 text-emerald-950"
                    : solvedIds.includes(p.id)
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-slate-200 bg-white text-slate-600"
                }`}
              >
                {locked ? (
                  <Lock className="h-3 w-3" />
                ) : solvedIds.includes(p.id) ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : null}
                {p.id}
              </button>
            );
          })}
        </div>
        ) : <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası Aktif</span>}
        <button
          onClick={() => speakTr("Sıradaki şekil hangisi olmalı? Aşağıdan seç!")}
          className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <p className="text-center text-sm font-bold text-emerald-800">{puzzle.title}</p>

      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 rounded-3xl bg-slate-50 border-2 border-slate-200/80 p-4 sm:p-6">
        {puzzle.sequence.map((item, i) => (
          <div key={i} className="flex h-[72px] w-[72px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl bg-white border-2 border-slate-200 border-b-4 text-4xl sm:text-5xl shadow-xs p-2">
            <GameToken value={item} className="h-12 w-12 sm:h-16 sm:w-16" />
          </div>
        ))}
        <div className="flex h-[72px] w-[72px] sm:h-24 sm:w-24 items-center justify-center rounded-2xl border-4 border-dashed border-emerald-400 bg-emerald-50 text-4xl sm:text-5xl font-extrabold text-emerald-600 p-2">
          {feedback === "right" ? (
            <GameToken value={puzzle.answer} className="h-12 w-12 sm:h-16 sm:w-16" />
          ) : (
            "?"
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        {shuffledOpts.map((opt) => {
          const isPicked = pickedOpt === opt;
          const isRight = isPicked && feedback === "right";
          const isWrong = isPicked && feedback === "wrong";
          return (
            <button
              key={opt}
              onClick={() => choose(opt)}
              className={`relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-3xl border-2 border-b-4 text-6xl shadow-sm active:translate-y-0.5 transition p-3 ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50"
              }`}
            >
              <GameToken value={opt} className="h-16 w-16 sm:h-20 sm:w-20" />
              {isRight && <span className="absolute right-2 top-1 text-lg font-extrabold">✓</span>}
              {isWrong && <span className="absolute right-2 top-1 text-lg font-extrabold">✗</span>}
            </button>
          );
        })}
      </div>

      {feedback === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Örüntüyü buldun!"
          onNext={
            mode === "infinite"
              ? () => {
                  setInfSeed((s) => s + 1);
                  setFeedback("idle");
                  setPickedOpt(null);
                }
              : idx < basicPuzzles.length - 1
              ? () => {
                  setIdx(idx + 1);
                  setFeedback("idle");
                  setPickedOpt(null);
                }
              : () => {
                  markArenaUnlocked(GAME_KEY);
                  setModalSignal((s) => s + 1);
                }
          }
          nextLabel={
            mode === "infinite"
              ? "Yeni Oyun"
              : idx < basicPuzzles.length - 1
              ? "Sonraki Bölüm"
              : "Seviye Arenası'na Geç"
          }
        />
      )}
      {feedback === "wrong" && (
        <FeedbackBanner status="wrong" message="Yanlış! Tekrar deneyelim." />
      )}
      </>
      )}
    </div>
  );
}
