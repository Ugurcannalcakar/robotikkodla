"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

const ODD_CATEGORIES: { name: string; hint: string; items: string[]; close?: string[] }[] = [
  { name: "Meyveler", hint: "Biri meyve değil!", items: ["🍎", "🍌", "🍓", "🍇", "🍉", "🍊", "🍐"], close: ["🥕", "🥦", "🌽", "🍅"] },
  { name: "Hayvanlar", hint: "Biri hayvan değil!", items: ["🐱", "🐶", "🐰", "🦁", "🐸", "🐼", "🦊"], close: ["🤖", "🧸", "🌻", "🌳"] },
  { name: "Araçlar", hint: "Biri ulaşım aracı değil!", items: ["🚗", "🚌", "🚂", "✈️", "🚢", "🚲", "🚁"], close: ["🚀", "🛸", "🛴", "🏠"] },
  { name: "Deniz Canlıları", hint: "Biri denizde yaşamaz!", items: ["🐠", "🐙", "🐳", "🦀", "🐬", "🦈", "🐢"], close: ["🦅", "🦁", "🐶", "🦋"] },
  { name: "Gökyüzü & Uzay", hint: "Biri gökyüzü/uzaya ait değil!", items: ["⭐", "🌙", "☀️", "🪐", "☄️", "🚀", "🌈"], close: ["💡", "🔦", "🎈", "⚽"] },
  { name: "Robotik & Teknoloji", hint: "Biri teknoloji/robotik parçası değil!", items: ["🤖", "🔋", "🔌", "💻", "⚙️", "💡", "📷"], close: ["🔨", "🔑", "🧲", "📚"] },
  { name: "Müzik Aletleri", hint: "Biri müzik aleti değil!", items: ["🥁", "🎸", "🎹", "🎺", "🎻", "🎷"], close: ["🎤", "🔊", "⚽", "🎨"] },
  { name: "Sebzeler", hint: "Biri sebze değil!", items: ["🥕", "🥦", "🌽", "🍅", "🥒", "🧅"], close: ["🍎", "🍓", "🍰", "🍩"] },
  { name: "Okul Eşyaları", hint: "Biri okul eşyası değil!", items: ["📚", "✏️", "🎒", "📏", "✂️", "🖍️"], close: ["💻", "🪑", "⚽", "🍎"] },
  { name: "Spor Topları", hint: "Biri spor topu değil!", items: ["⚽", "🏀", "🎾", "🏈", "🏐", "⚾"], close: ["🎈", "🔴", "🍊", "🌍"] },
  { name: "Tatlılar", hint: "Biri tatlı değil!", items: ["🍰", "🍩", "🍪", "🍦", "🍬", "🧁"], close: ["🍎", "🥕", "🍕", "🍞"] },
  { name: "Kış Eşyaları", hint: "Biri kışa ait değil!", items: ["⛄", "❄️", "🧤", "🧣", "🎿", "🧥"], close: ["🏖️", "🕶️", "🍉", "☀️"] },
];

function generateArenaOdd(tier: ArenaTier, seed: number): OddLevel {
  const tierSalt = tier === "kolay" ? 101 : tier === "orta" ? 313 : tier === "zor" ? 619 : 977;
  let s = ((seed * 1664525 + tierSalt * 2654435761) ^ 0x9e3779b9) >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
  const shuffleLocal = <T,>(arr: T[]): T[] => {
    const out = [...arr];
    for (let i = out.length - 1; i > 0; i--) {
      const j = rnd() % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };

  const totalCount = tier === "kolay" ? 3 : tier === "orta" ? 4 : tier === "zor" ? 5 : 6;
  const catIdx = rnd() % ODD_CATEGORIES.length;
  const cat = ODD_CATEGORIES[catIdx];
  const normalItems = shuffleLocal(cat.items).slice(0, totalCount - 1);

  let oddItem: string;
  if ((tier === "zor" || tier === "ultra") && cat.close && cat.close.length > 0) {
    const validClose = cat.close.filter((c) => !cat.items.includes(c));
    oddItem = validClose[rnd() % validClose.length] ?? "🧱";
  } else {
    const otherCats = ODD_CATEGORIES.filter((_, i) => i !== catIdx);
    const otherCat = otherCats[rnd() % otherCats.length];
    const validOthers = otherCat.items.filter((x) => !cat.items.includes(x));
    oddItem = validOthers[rnd() % validOthers.length] ?? "🧱";
  }

  const items = [...normalItems, oddItem];
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `${tName} • ${cat.name} (${totalCount} Kart)`,
    items,
    answerIdx: items.length - 1,
    hint: cat.hint,
  };
}

interface OddLevel {
  id: number;
  title: string;
  items: string[];
  answerIdx: number;
  hint: string;
}

const LEVELS: OddLevel[] = [
  { id: 1, title: "1. Meyveler", items: ["🍎", "🍎", "🚗", "🍎"], answerIdx: 2, hint: "Biri meyve değil!" },
  { id: 2, title: "2. Hayvanlar", items: ["🐱", "🐶", "🪑", "🐰"], answerIdx: 2, hint: "Biri canlı değil!" },
  { id: 3, title: "3. Gökyüzü", items: ["⭐", "🌙", "☀️", "🍕"], answerIdx: 3, hint: "Biri gökyüzünde olmaz!" },
  { id: 4, title: "4. Renkler", items: ["🔴", "🔴", "🔴", "🔵"], answerIdx: 3, hint: "Biri farklı renk!" },
  { id: 5, title: "5. Şekiller", items: ["🔺", "🟦", "🔺", "🔺"], answerIdx: 1, hint: "Biri farklı şekil!" },
  { id: 6, title: "6. Deniz", items: ["🐠", "🐙", "🐳", "✈️"], answerIdx: 3, hint: "Biri denizde yaşamaz!" },
  { id: 7, title: "7. Kış", items: ["⛄", "❄️", "🧤", "🏖️"], answerIdx: 3, hint: "Biri yaza ait!" },
  { id: 8, title: "8. Robotlar", items: ["🤖", "🔋", "🔌", "🌻"], answerIdx: 3, hint: "Biri robot parçası değil!" },
  { id: 9, title: "9. Sebzeler", items: ["🥕", "🥦", "🌽", "🍦"], answerIdx: 3, hint: "Biri sebze değil!" },
  { id: 10, title: "10. Araçlar", items: ["🚗", "🚌", "🚂", "🍎"], answerIdx: 3, hint: "Biri araç değil!" },
  { id: 11, title: "11. Müzik", items: ["🥁", "🎸", "🎹", "🧦"], answerIdx: 3, hint: "Biri müzik aleti değil!" },
  { id: 12, title: "12. Okul", items: ["📚", "✏️", "🎒", "🐶"], answerIdx: 3, hint: "Biri okul eşyası değil!" },
  { id: 13, title: "13. Uzay", items: ["🚀", "🪐", "☄️", "🍌"], answerIdx: 3, hint: "Biri uzayda olmaz!" },
  { id: 14, title: "14. Spor", items: ["⚽", "🏀", "🎾", "🛏️"], answerIdx: 3, hint: "Biri spor topu değil!" },
  { id: 15, title: "15. Çiçekler", items: ["🌻", "🌹", "🌷", "🔨"], answerIdx: 3, hint: "Biri çiçek değil!" },
  { id: 16, title: "16. Kıyafet", items: ["👕", "👖", "🧥", "🍉"], answerIdx: 3, hint: "Biri kıyafet değil!" },
  { id: 17, title: "17. Böcekler", items: ["🐝", "🦋", "🐞", "🚁"], answerIdx: 3, hint: "Biri böcek değil!" },
  { id: 18, title: "18. Yaz", items: ["🕶️", "🏖️", "🍉", "⛄"], answerIdx: 3, hint: "Biri kışa ait!" },
  { id: 19, title: "19. Işıklar", items: ["💡", "🔦", "🕯️", "🥦"], answerIdx: 3, hint: "Biri ışık vermez!" },
  { id: 20, title: "20. Tatlılar", items: ["🍰", "🍩", "🍪", "🧅"], answerIdx: 3, hint: "Biri tatlı değil!" },
  { id: 21, title: "21. Kuşlar", items: ["🦅", "🦉", "🐧", "🐟"], answerIdx: 3, hint: "Biri kuş değil!" },
  { id: 22, title: "22. Mobilya", items: ["🪑", "🛋️", "🛏️", "🌈"], answerIdx: 3, hint: "Biri mobilya değil!" },
  { id: 23, title: "23. Hava", items: ["🌧️", "⚡", "🌪️", "🍰"], answerIdx: 3, hint: "Biri hava olayı değil!" },
  { id: 24, title: "24. Kodlama", items: ["💻", "🤖", "⚙️", "🥕"], answerIdx: 3, hint: "Biri teknoloji değil!" },
  { id: 25, title: "25. Madalya", items: ["🥇", "🥈", "🥉", "🧱"], answerIdx: 3, hint: "Biri ödül değil!" },
];

interface OddOneOutGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

function shuffleOrder(len: number): number[] {
  const arr = Array.from({ length: len }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function OddOneOutGame({ solvedIds = [], onSolve }: OddOneOutGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_odd",
    returnPath: "/okul-oncesi?game=odd&arena=1",
    allItems: LEVELS,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaOdd(tier, seed),
  });
  const [status, setStatus] = useState<"idle" | "right" | "wrong">("idle");
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [order, setOrder] = useState<number[]>([0, 1, 2, 3]);
  const level = arena.currentItem;

  useEffect(() => {
    setOrder(shuffleOrder(level.items.length));
    setStatus("idle");
    setPickedIdx(null);
  }, [level.id, arena.mode, arena.tier, arena.infSeed, level.items.length]);

  const pick = (displayIdx: number) => {
    const safeOrder = order.length === level.items.length ? order : level.items.map((_, i) => i);
    const origIdx = safeOrder[displayIdx] ?? displayIdx;
    setPickedIdx(displayIdx);
    if (origIdx === level.answerIdx) {
      setStatus("right");
      speakTr("Harika! Farklı olanı hemen buldun!");
      arena.handleWin();
    } else {
      setStatus("wrong");
      speakTr("Tekrar bak! " + level.hint);
    }
  };

  return (
    <div className="rounded-3xl border border-teal-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
      <InfiniteModeBar {...arena.barProps} />

      {arena.isBlockedByGate ? null : (
      <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {arena.mode === "basic" ? (
          <BasicLevelStrip
            items={arena.basicItems}
            activeIdx={arena.idx}
            maxUnlockedIdx={arena.maxUnlockedIdx}
            solvedIds={solvedIds}
            onSelect={(i) => {
              if (arena.selectBasicIdx(i)) {
                setStatus("idle");
                setPickedIdx(null);
              }
            }}
            accent="teal"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {level.title}</span>
        )}
        <button
          onClick={() => speakTr(`Hangisi farklı? ${level.hint}`)}
          className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold text-teal-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <p className="text-center text-base font-bold text-slate-700">
        {level.title} — Hangisi <span className="text-teal-700 underline">farklı</span>?
      </p>

      {(() => {
        const safeOrder = order.length === level.items.length ? order : level.items.map((_, i) => i);
        return (
      <div
        className={`grid ${
          safeOrder.length <= 3
            ? "grid-cols-3 max-w-xl"
            : safeOrder.length >= 5
            ? "grid-cols-2 sm:grid-cols-3 max-w-2xl"
            : "grid-cols-2 sm:grid-cols-4 max-w-2xl"
        } gap-3.5 sm:gap-4 mx-auto`}
      >
        {safeOrder.map((origIdx, displayIdx) => {
          const item = level.items[origIdx];
          if (!item) return null;
          const isPicked = pickedIdx === displayIdx;
          const isRight = isPicked && status === "right";
          const isWrong = isPicked && status === "wrong";
          return (
            <button
              key={`${level.id}-${origIdx}-${displayIdx}`}
              onClick={() => pick(displayIdx)}
              className={`relative flex h-36 sm:h-40 items-center justify-center rounded-3xl border-2 border-b-4 text-7xl shadow-sm active:translate-y-0.5 transition p-3 ${
                isRight
                  ? "border-emerald-600 bg-emerald-500 text-white scale-105 shadow-lg"
                  : isWrong
                  ? "border-rose-600 bg-rose-500 text-white"
                  : "border-slate-200 bg-slate-50 hover:border-teal-400 hover:bg-teal-50"
              }`}
            >
              <GameToken value={item} className="h-20 w-20 sm:h-24 sm:w-24" />
              {isRight && <span className="absolute right-2 top-1 text-xl font-extrabold">✓</span>}
              {isWrong && <span className="absolute right-2 top-1 text-xl font-extrabold">✗</span>}
            </button>
          );
        })}
      </div>
        );
      })()}

      {status === "right" && (
        <FeedbackBanner
          status="right"
          message="Doğru! Farklı olanı buldun!"
          onNext={() =>
            arena.handleNext(() => {
              setStatus("idle");
              setPickedIdx(null);
            })
          }
          nextLabel={arena.nextLabel}
        />
      )}
      {status === "wrong" && <FeedbackBanner status="wrong" message={`Yanlış! ${level.hint}`} />}
      </>
      )}
    </div>
  );
}
