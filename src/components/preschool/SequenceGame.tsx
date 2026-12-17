"use client";

import { useEffect, useState } from "react";
import { RotateCcw, Volume2 } from "lucide-react";
import { speakTr } from "@/lib/preschoolAudio";
import { FeedbackBanner } from "@/components/FeedbackBanner";
import { GameToken } from "@/components/GameIcons";
import { BasicLevelStrip, InfiniteModeBar } from "@/components/InfiniteModeBar";
import { useGameArena } from "@/lib/useGameArena";

interface SequenceStep {
  id: string;
  emoji: string;
  label: string;
}

interface SequencePuzzle {
  id: number;
  title: string;
  correct: SequenceStep[];
}

function makePuzzle(id: number, title: string, steps: [string, string][]): SequencePuzzle {
  return {
    id,
    title: `${id}. ${title}`,
    correct: steps.map(([emoji, label], i) => ({ id: `${id}-${i}`, emoji, label })),
  };
}

const PUZZLES: SequencePuzzle[] = [
  makePuzzle(1, "Diş Fırçalama", [["🖌️", "Fırçayı al"], ["✨", "Macun sür"], ["😁", "Dişleri fırçala"], ["💧", "Ağzını çalkala"]]),
  makePuzzle(2, "Çiçek Yetiştirme", [["🌱", "Toprak koy"], ["🌰", "Tohum ek"], ["🚿", "Sula"], ["🌻", "Çiçek açsın"]]),
  makePuzzle(3, "Sandviç Yapma", [["🍞", "Ekmeği koy"], ["🧀", "Peynir ekle"], ["🍅", "Domates koy"], ["🥪", "Afiyetle ye"]]),
  makePuzzle(4, "Yağmurda Dışarı", [["🌧️", "Yağmuru gör"], ["🧥", "Yağmurluk giy"], ["🥾", "Çizme giy"], ["☂️", "Şemsiyeni aç"]]),
  makePuzzle(5, "Robotunu Şarj Et", [["❗", "Pil bitti"], ["🔌", "Şarja tak"], ["🔋", "Tam doldu"], ["🤖", "Oyna"]]),
  makePuzzle(6, "El Yıkama", [["🚰", "Musluğu aç"], ["🧼", "Sabunla"], ["💧", "Durula"], ["🧻", "Kurula"]]),
  makePuzzle(7, "Okula Hazırlık", [["⏰", "Uyan"], ["🍳", "Kahvaltı yap"], ["🎒", "Çantanı al"], ["🚌", "Servise bin"]]),
  makePuzzle(8, "Resim Çizme", [["📄", "Kağıdı koy"], ["🖍️", "Boya al"], ["🎨", "Resmini çiz"], ["🖼️", "Duvara as"]]),
  makePuzzle(9, "Kardan Adam", [["❄️", "Kar yağsın"], ["⚪", "Kar topu yap"], ["🥕", "Havuç burun"], ["⛄", "Şapka tak"]]),
  makePuzzle(10, "Yumurta Pişirme", [["🥚", "Yumurta al"], ["🍳", "Tavaya kır"], ["🔥", "Pişir"], ["🍽️", "Tabağa koy"]]),
  makePuzzle(11, "Uyku Zamanı", [["🌙", "Gece olsun"], ["👕", "Pijama giy"], ["📖", "Masal dinle"], ["😴", "İyi uykular"]]),
  makePuzzle(12, "Meyve Salatası", [["🛒", "Meyve al"], ["💧", "Yıka"], ["🔪", "Doğra"], ["🥣", "Karıştırıp ye"]]),
  makePuzzle(13, "Doğum Günü", [["🎂", "Pasta yap"], ["🕯️", "Mum dik"], ["💨", "Üfle"], ["🎁", "Hediye aç"]]),
  makePuzzle(14, "Uzaya Yolculuk", [["👨‍🚀", "Kıyafet giy"], ["🚀", "Rokete bin"], ["🔥", "Fırlat"], ["🌕", "Ay'a in"]]),
  makePuzzle(15, "Pazar Alışverişi", [["📝", "Liste yap"], ["🛍️", "Markete git"], ["🍎", "Meyve seç"], ["🏠", "Eve dön"]]),
  makePuzzle(16, "Denize Gitme", [["🕶️", "Gözlük al"], ["🧴", "Krem sür"], ["🏖️", "Plaja git"], ["🏊", "Yüz"]]),
  makePuzzle(17, "Keçi Büyüyor", [["🥚", "Yumurta"], ["🐛", "Tırtıl"], ["🌿", "Koza"], ["🦋", "Kelebek"]]),
  makePuzzle(18, "Güneş Doğuyor", [["🌌", "Karanlık gece"], ["🌅", "Şafak söker"], ["☀️", "Gündüz olur"], ["🌇", "Akşam batar"]]),
  makePuzzle(19, "Müzik Konseri", [["🎸", "Gitarı al"], ["🎵", "Akort et"], ["🎤", "Şarkı söyle"], ["👏", "Alkışla"]]),
  makePuzzle(20, "Kedi Besleme", [["🥣", "Kabı al"], ["🥫", "Mama koy"], ["💧", "Su ekle"], ["🐱", "Kedi yesin"]]),
  makePuzzle(21, "Boya Karıştır", [["🔴", "Kırmızı al"], ["🟡", "Sarı ekle"], ["🖌️", "Karıştır"], ["🟠", "Turuncu oldu"]]),
  makePuzzle(22, "Kitap Okuma", [["📚", "Kitap seç"], ["🪑", "Otur"], ["👀", "Sayfa çevir"], ["🧠", "Öğren"]]),
  makePuzzle(23, "Oda Toplama", [["🧸", "Oyuncak topla"], ["🛏️", "Yatağı düzelt"], ["🧹", "Yeri süpür"], ["✨", "Tertemiz"]]),
  makePuzzle(24, "Limonata Yap", [["🍋", "Limon sık"], ["💧", "Su ekle"], ["🍯", "Bal kat"], ["🥤", "Soğuk iç"]]),
  makePuzzle(25, "Robot İnşaatı", [["🔩", "Gövdeyi kur"], ["⚙️", "Tekerlek tak"], ["🔋", "Pili tak"], ["🤖", "Çalıştır"]]),
];

function shuffle<T>(arr: T[], seed: number): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = (seed * 7 + i * 3) % (i + 1);
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

interface SequenceGameProps {
  solvedIds?: number[];
  onSolve?: (id: number) => void;
}

export function SequenceGame({ solvedIds = [], onSolve }: SequenceGameProps) {
  const arena = useGameArena({
    gameKey: "preschool_sequence",
    returnPath: "/okul-oncesi?game=sequence&arena=1",
    allItems: PUZZLES,
    solvedIds,
    onSolve,
  });
  const puzzle = arena.currentItem;
  const [picked, setPicked] = useState<string[]>([]);
  const [wrongMsg, setWrongMsg] = useState(false);

  useEffect(() => {
    setPicked([]);
    setWrongMsg(false);
  }, [puzzle.id, arena.mode, arena.tier, arena.infSeed]);

  const shuffled = shuffle(puzzle.correct, puzzle.id + arena.infSeed);

  const selectLevel = (i: number) => {
    if (arena.selectBasicIdx(i)) {
      setPicked([]);
      setWrongMsg(false);
    }
  };

  const handlePick = (step: SequenceStep) => {
    if (picked.includes(step.id)) return;
    const expected = puzzle.correct[picked.length];
    if (step.id === expected.id) {
      const next = [...picked, step.id];
      setPicked(next);
      setWrongMsg(false);
      speakTr(step.label);
      if (next.length === puzzle.correct.length) {
        speakTr("Harika! Doğru sırayla dizdin!");
        arena.handleWin();
      }
    } else {
      setWrongMsg(true);
      speakTr("İlk önce başka bir şey yapmalıyız. Tekrar dene!");
    }
  };

  const done = picked.length === puzzle.correct.length;

  return (
    <div className="rounded-3xl border border-sky-200 bg-white p-4 sm:p-8 shadow-sm space-y-6">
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
            onSelect={selectLevel}
            getLabel={(p) => p.title}
            accent="sky"
          />
        ) : (
          <span className="text-xs font-extrabold text-violet-700">⚔️ Seviye Arenası: {puzzle.title}</span>
        )}
        <button
          onClick={() => speakTr("Kartlara doğru sırayla dokun!")}
          className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-800"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dinle
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl bg-sky-50 border border-sky-200 p-4">
        {puzzle.correct.map((slot, i) => {
          const filled = picked[i] ? puzzle.correct.find((s) => s.id === picked[i]) : null;
          return (
            <div
              key={slot.id}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 p-4 min-h-[110px] ${
                filled ? "border-emerald-400 bg-white" : "border-dashed border-sky-300 bg-white/60"
              }`}
            >
              <span className="text-[11px] font-bold text-slate-400 mb-1">{i + 1}. Adım</span>
              {filled ? (
                <>
                  <div className="text-4xl flex items-center justify-center">
                    <GameToken value={filled.emoji} className="h-12 w-12" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 mt-1 text-center">{filled.label}</span>
                </>
              ) : (
                <span className="text-2xl font-bold text-sky-300">?</span>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {shuffled.map((step) => {
          const used = picked.includes(step.id);
          return (
            <button
              key={step.id}
              disabled={used}
              onClick={() => handlePick(step)}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-4 min-w-[120px] transition ${
                used
                  ? "border-slate-200 bg-slate-100 opacity-35"
                  : "border-slate-200 bg-white shadow-sm hover:border-sky-400 hover:bg-sky-50 active:translate-y-0.5 active:border-b-2"
              }`}
            >
              <div className="text-4xl flex items-center justify-center">
                <GameToken value={step.emoji} className="h-12 w-12" />
              </div>
              <span className="text-xs font-bold text-slate-800 mt-1.5">{step.label}</span>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {done ? (
          <FeedbackBanner
            status="right"
            message="Süper! Tüm adımları doğru sırayla dizdin!"
            onNext={() =>
              arena.handleNext(() => {
                setPicked([]);
                setWrongMsg(false);
              })
            }
            nextLabel={arena.nextLabel}
          />
        ) : wrongMsg ? (
          <FeedbackBanner status="wrong" message="Tekrar dene! Önce hangisini yapmalıyız?" />
        ) : (
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Doğru sırayla 4 kartın üzerine tıkla.</span>
            <button
              onClick={() => {
                setPicked([]);
                setWrongMsg(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Sıfırla
            </button>
          </div>
        )}
      </div>
      </>
      )}
    </div>
  );
}
