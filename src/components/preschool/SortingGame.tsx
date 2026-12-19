"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";
import type { ArenaTier } from "@/lib/arenaStore";

const ARENA_SORT_BANK: {
  title: string;
  labelA: string;
  emojiA: string;
  labelB: string;
  emojiB: string;
  itemsA: [string, string][];
  itemsB: [string, string][];
}[] = [
  {
    title: "Meyve / Sebze", labelA: "Meyve", emojiA: "🍎", labelB: "Sebze", emojiB: "🥦",
    itemsA: [["🍎", "Elma"], ["🍓", "Çilek"], ["🍌", "Muz"], ["🍇", "Üzüm"], ["🍉", "Karpuz"], ["🍊", "Portakal"]],
    itemsB: [["🥕", "Havuç"], ["🥦", "Brokoli"], ["🌽", "Mısır"], ["🍅", "Domates"], ["🥒", "Salatalık"], ["🧅", "Soğan"]],
  },
  {
    title: "Uçan / Yüzen", labelA: "Uçar", emojiA: "☁️", labelB: "Yüzer", emojiB: "🌊",
    itemsA: [["✈️", "Uçak"], ["🦅", "Kartal"], ["🚁", "Helikopter"], ["🦋", "Kelebek"], ["🐝", "Arı"], ["🚀", "Roket"]],
    itemsB: [["🚢", "Gemi"], ["🐠", "Balık"], ["🐳", "Balina"], ["🐬", "Yunus"], ["🐙", "Ahtapot"], ["🦈", "Köpek Balığı"]],
  },
  {
    title: "Canlı / Robotik", labelA: "Canlı", emojiA: "🌱", labelB: "Robotik", emojiB: "🤖",
    itemsA: [["🐱", "Kedi"], ["🐶", "Köpek"], ["🌻", "Çiçek"], ["🌳", "Ağaç"], ["🦋", "Kelebek"], ["🦁", "Aslan"]],
    itemsB: [["🤖", "Robot"], ["🔋", "Pil"], ["💻", "Bilgisayar"], ["⚙️", "Dişli"], ["📷", "Kamera"], ["💡", "LED"]],
  },
  {
    title: "Sıcak / Soğuk", labelA: "Sıcak", emojiA: "🔥", labelB: "Soğuk", emojiB: "❄️",
    itemsA: [["☀️", "Güneş"], ["🔥", "Ateş"], ["🍵", "Çay"], ["🌋", "Yanardağ"], ["🍲", "Çorba"], ["🕯️", "Mum"]],
    itemsB: [["🍦", "Dondurma"], ["⛄", "Kardan Adam"], ["❄️", "Kar"], ["🧊", "Buz"], ["🐧", "Penguen"], ["🧤", "Eldiven"]],
  },
  {
    title: "Kara / Deniz", labelA: "Karada", emojiA: "🌳", labelB: "Denizde", emojiB: "🌊",
    itemsA: [["🦁", "Aslan"], ["🐘", "Fil"], ["🦊", "Tilki"], ["🐰", "Tavşan"], ["🐻", "Ayı"], ["🐴", "At"]],
    itemsB: [["🐳", "Balina"], ["🐙", "Ahtapot"], ["🐠", "Balık"], ["🦀", "Yengeç"], ["🐬", "Yunus"], ["🐢", "Deniz Kaplumbağası"]],
  },
  {
    title: "Doğal / Yapay", labelA: "Doğal", emojiA: "🌲", labelB: "Yapay", emojiB: "💻",
    itemsA: [["🍎", "Elma"], ["🌊", "Deniz"], ["🌲", "Ağaç"], ["☀️", "Güneş"], ["🌻", "Çiçek"], ["🌙", "Ay"]],
    itemsB: [["📱", "Telefon"], ["🚗", "Araba"], ["💻", "Laptop"], ["🤖", "Robot"], ["🪑", "Sandalye"], ["🔦", "Fener"]],
  },
  {
    title: "Pilli / Pillsiz", labelA: "Pilli", emojiA: "🔋", labelB: "Pilsiz", emojiB: "📚",
    itemsA: [["💻", "Laptop"], ["🔦", "Fener"], ["🤖", "Robot"], ["📱", "Telefon"], ["🎮", "Kumanda"], ["⌚", "Akıllı Saat"]],
    itemsB: [["📚", "Kitap"], ["🪑", "Sandalye"], ["✏️", "Kalem"], ["⚽", "Top"], ["🧦", "Çorap"], ["🥄", "Kaşık"]],
  },
  {
    title: "Sensör / Hareket", labelA: "Algılar", emojiA: "👀", labelB: "Hareket Eder", emojiB: "⚙️",
    itemsA: [["📷", "Kamera"], ["🎤", "Mikrofon"], ["🌡️", "Termometre"], ["👀", "Mesafe Sensörü"], ["🔦", "Işık Sensörü"], ["🧭", "Pusula"]],
    itemsB: [["🚀", "Roket"], ["🚗", "Araba"], ["🚁", "Dron"], ["🚂", "Tren"], ["🚲", "Bisiklet"], ["⛵", "Gemi"]],
  },
];

function generateArenaSorting(tier: ArenaTier, seed: number): SortGame {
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

  const targetCount = tier === "kolay" ? 4 : tier === "orta" ? 6 : tier === "zor" ? 8 : 10;
  const cat = ARENA_SORT_BANK[rnd() % ARENA_SORT_BANK.length];
  const half = targetCount / 2;
  const aItems: SortItem[] = shuffleLocal(cat.itemsA)
    .slice(0, half)
    .map(([emoji, label]) => ({ emoji, label, group: "A" }));
  const bItems: SortItem[] = shuffleLocal(cat.itemsB)
    .slice(0, half)
    .map(([emoji, label]) => ({ emoji, label, group: "B" }));
  const items = shuffleLocal([...aItems, ...bItems]);
  const tName = tier === "kolay" ? "Kolay" : tier === "orta" ? "Orta" : tier === "zor" ? "Zor" : "Ultra Zor";
  return {
    id: 10000 + seed,
    title: `${tName} • ${cat.title} (${targetCount} Kart)`,
    labelA: cat.labelA,
    emojiA: cat.emojiA,
    labelB: cat.labelB,
    emojiB: cat.emojiB,
    items,
  };
}

interface SortItem {
  emoji: string;
  label: string;
  group: "A" | "B";
}

interface SortGame {
  id: number;
  title: string;
  labelA: string;
  labelB: string;
  emojiA: string;
  emojiB: string;
  items: SortItem[];
}

const mk = (
  id: number,
  title: string,
  labelA: string,
  emojiA: string,
  labelB: string,
  emojiB: string,
  items: [string, string, "A" | "B"][]
): SortGame => ({
  id,
  title: `${id}. ${title}`,
  labelA,
  emojiA,
  labelB,
  emojiB,
  items: items.map(([emoji, label, group]) => ({ emoji, label, group })),
});

const GAMES: SortGame[] = [
  mk(1, "Meyve / Sebze", "Meyve", "🍎", "Sebze", "🥦", [["🍓", "Çilek", "A"], ["🥕", "Havuç", "B"], ["🍌", "Muz", "A"], ["🌽", "Mısır", "B"]]),
  mk(2, "Uçan / Yüzen", "Uçar", "☁️", "Yüzer", "🌊", [["✈️", "Uçak", "A"], ["🚢", "Gemi", "B"], ["🦅", "Kartal", "A"], ["🐠", "Balık", "B"]]),
  mk(3, "Sıcak / Soğuk", "Sıcak", "🔥", "Soğuk", "❄️", [["☀️", "Güneş", "A"], ["🍦", "Dondurma", "B"], ["🍵", "Çay", "A"], ["⛄", "Kardan Adam", "B"]]),
  mk(4, "Gündüz / Gece", "Gündüz", "🌞", "Gece", "🌙", [["🕶️", "Gözlük", "A"], ["⭐", "Yıldız", "B"], ["🌈", "Gökkuşağı", "A"], ["🦉", "Baykuş", "B"]]),
  mk(5, "Kara / Deniz", "Karada", "🌳", "Denizde", "🌊", [["🦁", "Aslan", "A"], ["🐳", "Balina", "B"], ["🐘", "Fil", "A"], ["🐙", "Ahtapot", "B"]]),
  mk(6, "Tatlı / Ekşi", "Tatlı", "🍬", "Ekşi", "🍋", [["🍰", "Pasta", "A"], ["🍋", "Limon", "B"], ["🍯", "Bal", "A"], ["🥝", "Kivi", "B"]]),
  mk(7, "Kış / Yaz", "Kış", "❄️", "Yaz", "☀️", [["🧤", "Eldiven", "A"], ["🩳", "Şort", "B"], ["🧣", "Atkı", "A"], ["🏖️", "Plaj", "B"]]),
  mk(8, "Canlı / Robotik", "Canlı", "🌱", "Robotik", "🤖", [["🐱", "Kedi", "A"], ["🤖", "Robot", "B"], ["🌻", "Çiçek", "A"], ["🔋", "Pil", "B"]]),
  mk(9, "Yuvarlak / Köşeli", "Yuvarlak", "⚪", "Köşeli", "🟦", [["⚽", "Top", "A"], ["📦", "Kutu", "B"], ["🍊", "Portakal", "A"], ["📚", "Kitap", "B"]]),
  mk(10, "Hızlı / Yavaş", "Hızlı", "⚡", "Yavaş", "🐢", [["🚀", "Roket", "A"], ["🐌", "Salyangoz", "B"], ["🐆", "Çita", "A"], ["🐢", "Kaplumbağa", "B"]]),
  mk(11, "Sesli / Sessiz", "Sesli", "🔊", "Sessiz", "🤫", [["🥁", "Davul", "A"], ["📖", "Kitap", "B"], ["🎸", "Gitar", "A"], ["🛏️", "Yastık", "B"]]),
  mk(12, "Büyük / Küçük", "Büyük", "🐘", "Küçük", "🐜", [["🐳", "Balina", "A"], ["🐝", "Arı", "B"], ["🏠", "Ev", "A"], ["🐞", "Uğur Böceği", "B"]]),
  mk(13, "Mutfak / Okul", "Mutfak", "🍳", "Okul", "🎒", [["🥄", "Kaşık", "A"], ["✏️", "Kalem", "B"], ["🍽️", "Tabak", "A"], ["📏", "Cetvel", "B"]]),
  mk(14, "Doğal / Yapay", "Doğal", "🌲", "Yapay", "💻", [["🍎", "Elma", "A"], ["📱", "Telefon", "B"], ["🌊", "Deniz", "A"], ["🚗", "Araba", "B"]]),
  mk(15, "Yerde / Havada", "Yerde", "🛣️", "Havada", "☁️", [["🚂", "Tren", "A"], ["🚁", "Helikopter", "B"], ["🚲", "Bisiklet", "A"], ["🎈", "Balon", "B"]]),
  mk(16, "Sağlıklı / Abur Cubur", "Sağlıklı", "🥗", "Abur Cubur", "🍟", [["🥦", "Brokoli", "A"], ["🍩", "Donut", "B"], ["🍎", "Elma", "A"], ["🍭", "Şeker", "B"]]),
  mk(17, "Işık Verir / Vermez", "Işıklı", "💡", "Işıksız", "🧱", [["☀️", "Güneş", "A"], ["🪑", "Sandalye", "B"], ["🔦", "Fener", "A"], ["🧤", "Eldiven", "B"]]),
  mk(18, "Islak / Kuru", "Islak", "💧", "Kuru", "🏜️", [["🌧️", "Yağmur", "A"], ["🍞", "Ekmek", "B"], ["🏊", "Havuz", "A"], ["📄", "Kağıt", "B"]]),
  mk(19, "Sert / Yumuşak", "Sert", "🧱", "Yumuşak", "🧸", [["🔨", "Çekiç", "A"], ["☁️", "Bulut", "B"], ["🔑", "Anahtar", "A"], ["🛏️", "Yastık", "B"]]),
  mk(20, "Kırmızı / Mavi", "Kırmızı", "🔴", "Mavi", "🔵", [["🍓", "Çilek", "A"], ["🐳", "Balina", "B"], ["❤️", "Kalp", "A"], ["🧊", "Buz", "B"]]),
  mk(21, "Yüzgeçli / Kanatlı", "Yüzgeçli", "🐠", "Kanatlı", "🦅", [["🐬", "Yunus", "A"], ["🦋", "Kelebek", "B"], ["🦈", "Köpek Balığı", "A"], ["🦉", "Baykuş", "B"]]),
  mk(22, "Pilli / Pillsiz", "Pilli", "🔋", "Pilsiz", "🧸", [["💻", "Laptop", "A"], ["📚", "Kitap", "B"], ["🔦", "Fener", "A"], ["🪑", "Sandalye", "B"]]),
  mk(23, "Ağaç / Çiçek", "Ağaç", "🌳", "Çiçek", "🌸", [["🌲", "Çam", "A"], ["🌹", "Gül", "B"], ["🌴", "Palmiye", "A"], ["🌻", "Ayçiçeği", "B"]]),
  mk(24, "Müzik / Spor", "Müzik", "🎵", "Spor", "⚽", [["🎹", "Piyano", "A"], ["🏀", "Basketbol", "B"], ["🎺", "Trompet", "A"], ["🎾", "Tenis", "B"]]),
  mk(25, "Sensör / Motor", "Algılar", "👀", "Hareket Eder", "⚙️", [["📷", "Kamera", "A"], ["🚀", "Roket", "B"], ["🎤", "Mikrofon", "A"], ["🚗", "Araba", "B"]]),
];

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface SortingGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function SortingGame({ solvedIds = [], onSolve }: SortingGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_sorting",
    returnPath: "/okul-oncesi?game=sorting&arena=1",
    allItems: GAMES,
    solvedIds,
    onSolve,
    generateArenaItem: (tier, seed) => generateArenaSorting(tier, seed),
  });
  const game = arena.currentItem;
  const [items, setItems] = useState<SortItem[]>(() => shuffleItems(game.items));
  const [itemIdx, setItemIdx] = useState(0);
  const [feedback, setFeedback] = useState<"idle" | "right" | "wrong">("idle");

  useEffect(() => {
    setItems(shuffleItems(game.items));
    setItemIdx(0);
    setFeedback("idle");
  }, [game.id, arena.mode, arena.tier, arena.infSeed]);

  const done = itemIdx >= items.length;
  const current = !done ? items[itemIdx] : null;

  const selectGame = (i: number) => {
    arena.selectBasicIdx(i);
  };

  const guess = (group: "A" | "B") => {
    if (!current) return;
    if (current.group === group) {
      setFeedback("right");
      speakTr("Doğru sepete koydun!");
      const nextIdx = itemIdx + 1;
      setTimeout(() => {
        setItemIdx(nextIdx);
        setFeedback("idle");
        if (nextIdx >= items.length) {
          speakTr("Hepsini doğru ayırdın, harikasın!");
          arena.handleWin();
        }
      }, 450);
    } else {
      setFeedback("wrong");
      speakTr("Bu diğer sepete ait, tekrar dene!");
    }
  };

  return (
    <div className="rounded-3xl border border-rose-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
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
            onSelect={selectGame}
            getLabel={(g) => g.title}
            accent="rose"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {game.title}</span>
        )}
        <button
          onClick={() => speakTr(current ? `${current.label} hangi sepete gitmeli?` : "Harikasın!")}
          className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      {!done && current ? (
        <div className="flex flex-col items-center space-y-6">
          <div className="flex flex-col items-center rounded-3xl border-2 border-slate-200 border-b-4 bg-slate-50 px-12 py-6 shadow-sm">
            <div className="text-7xl flex items-center justify-center">
              <GameToken value={current.emoji} className="h-20 w-20" />
            </div>
            <span className="mt-2 text-lg font-extrabold text-slate-900">{current.label}</span>
            <span className="text-xs font-bold text-slate-500">{itemIdx + 1} / {items.length}</span>
          </div>

          <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
            <button
              onClick={() => guess("A")}
              className="flex flex-col items-center justify-center rounded-3xl border-2 border-amber-300 border-b-4 bg-amber-50 p-6 hover:bg-amber-100 active:translate-y-0.5 active:border-b-2 transition"
            >
              <div className="text-4xl mb-1.5 flex items-center justify-center">
                <GameToken value={game.emojiA} className="h-12 w-12" />
              </div>
              <span className="text-lg font-extrabold text-amber-900">{game.labelA}</span>
            </button>
            <button
              onClick={() => guess("B")}
              className="flex flex-col items-center justify-center rounded-3xl border-2 border-indigo-300 border-b-4 bg-indigo-50 p-6 hover:bg-indigo-100 active:translate-y-0.5 active:border-b-2 transition"
            >
              <div className="text-4xl mb-1.5 flex items-center justify-center">
                <GameToken value={game.emojiB} className="h-12 w-12" />
              </div>
              <span className="text-lg font-extrabold text-indigo-900">{game.labelB}</span>
            </button>
          </div>

          {feedback === "right" && <FeedbackBanner status="right" message="Doğru sepete koydun!" />}
          {feedback === "wrong" && <FeedbackBanner status="wrong" message="Bu diğer sepete ait, tekrar dene!" />}
        </div>
      ) : (
        <div className="space-y-4 py-4">
          <FeedbackBanner
            status="right"
            message="Harika! Hepsini doğru sepete ayırdın!"
            onNext={() => arena.handleNext()}
            nextLabel={arena.nextLabel}
          />
          <div className="flex justify-center">
            <button
              onClick={() => {
                setItems(shuffleItems(game.items));
                setItemIdx(0);
                setFeedback("idle");
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" /> Tekrar Oyna
            </button>
          </div>
        </div>
      )}
      </>
      )}
    </div>
  );
}
