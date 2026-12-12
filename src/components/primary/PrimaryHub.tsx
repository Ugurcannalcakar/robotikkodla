"use client";

import { useEffect, useState } from "react";
import { Award, Binary, Blocks, Bug, Cpu, Crosshair, GitBranch, Hash, HelpCircle, Repeat, Star } from "lucide-react";
import { PrimaryBlockGame } from "./PrimaryBlockGame";
import { NumberPatternGame } from "./NumberPatternGame";
import { ConditionQuizGame } from "./ConditionQuizGame";
import { PrimaryQuizGame } from "./PrimaryQuizGame";
import { BinaryGame } from "./BinaryGame";
import { CoordinateGame } from "./CoordinateGame";
import { LoopMathGame } from "./LoopMathGame";
import { PrimaryDebugGame } from "./PrimaryDebugGame";
import { PrimaryReportCard } from "./PrimaryReportCard";

type TabId = "blocks" | "numbers" | "cond" | "quiz" | "binary" | "coord" | "loop" | "debug" | "report";

interface ProgressState {
  blocks: number[];
  numbers: number[];
  cond: number[];
  quiz: number[];
  binary: number[];
  coord: number[];
  loop: number[];
  debug: number[];
}

const STORAGE_KEY = "rk_primary_progress_v1";

const GAME_GUIDES: Partial<Record<TabId, { title: string; howToPlay: string; skill: string }>> = {
  blocks: {
    title: "Blok Kodlama",
    howToPlay: "Blok paletinden İleri Git, Sola Dön ve Sağa Dön komutlarını sırayla ekleyin. Döngü (2x / 3x) seçerek aynı komutu daha az blokla tekrarlayabilirsiniz.",
    skill: "Algoritmik planlama, yönelim ve döngü mantığı",
  },
  numbers: {
    title: "Sayısal Örüntü",
    howToPlay: "Verilen sayıların arasındaki artış veya azalış kuralını inceleyin ve soru işareti (?) yerine gelecek sayıyı seçin.",
    skill: "Matematiksel düşünme ve kural bulma",
  },
  cond: {
    title: "Eğer-İse Mantığı",
    howToPlay: "Üstteki kuralı (EĞER ... İSE / DEĞİLSE) ve mevcut durumu okuyarak robotun hangi kararı vereceğini tahmin edin.",
    skill: "Koşullu karar verme (if / else) mantığı",
  },
  quiz: {
    title: "Robotik Bilgi",
    howToPlay: "Soruyu okuyup üç seçenekten doğru olanı işaretleyin. Her doğru cevaptan sonra kısa açıklamayı okuyabilirsiniz.",
    skill: "Temel elektronik, sensör ve kodlama kavramları",
  },
  binary: {
    title: "İkili Kod (0 ve 1)",
    howToPlay: "16, 8, 4, 2 ve 1 değerindeki ampullere dokunup açarak (1) veya kapatarak (0) istenen hedef sayıyı elde edin ve Kontrol Et'e basın.",
    skill: "Bilgisayarların ikili (binary) sayı sistemi",
  },
  coord: {
    title: "Koordinat Avı (x, y)",
    howToPlay: "Alttaki eksen yatay konumu (x), soldaki eksen dikey konumu (y) gösterir. İstenen (x, y) noktasındaki kareye dokunun.",
    skill: "Koordinat düzlemi ve Scratch x-y hareket temeli",
  },
  loop: {
    title: "Döngü Matematiği",
    howToPlay: "Kod bloğunun kaç kez tekrarlandığını takip ederek döngü sonunda oluşacak toplam değeri hesaplayın.",
    skill: "Döngü takibi (trace) ve zihinden işlem",
  },
  debug: {
    title: "Hata Avı (Debugging)",
    howToPlay: "Verilen robot veya devre sorununu dikkatlice okuyup hataya (bug) sebep olan seçeneği bulun.",
    skill: "Hata ayıklama ve neden-sonuç ilişkisi",
  },
};

export function PrimaryHub() {
  const [tab, setTab] = useState<TabId>("blocks");
  const [showGuide, setShowGuide] = useState(true);
  const [progress, setProgress] = useState<ProgressState>({
    blocks: [],
    numbers: [],
    cond: [],
    quiz: [],
    binary: [],
    coord: [],
    loop: [],
    debug: [],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        setProgress({
          blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
          numbers: Array.isArray(parsed.numbers) ? parsed.numbers : [],
          cond: Array.isArray(parsed.cond) ? parsed.cond : [],
          quiz: Array.isArray(parsed.quiz) ? parsed.quiz : [],
          binary: Array.isArray(parsed.binary) ? parsed.binary : [],
          coord: Array.isArray(parsed.coord) ? parsed.coord : [],
          loop: Array.isArray(parsed.loop) ? parsed.loop : [],
          debug: Array.isArray(parsed.debug) ? parsed.debug : [],
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const next = { ...prev, [key]: [...prev[key], id] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const totalStars =
    progress.blocks.length +
    progress.numbers.length +
    progress.cond.length +
    progress.quiz.length +
    progress.binary.length +
    progress.coord.length +
    progress.loop.length +
    progress.debug.length;

  const tabs: { id: TabId; label: string; icon: typeof Blocks; badge?: string }[] = [
    { id: "blocks", label: "Blok Kodlama", icon: Blocks, badge: `${progress.blocks.length}/25` },
    { id: "numbers", label: "Sayısal Örüntü", icon: Hash, badge: `${progress.numbers.length}/25` },
    { id: "cond", label: "Eğer-İse Mantığı", icon: GitBranch, badge: `${progress.cond.length}/25` },
    { id: "quiz", label: "Robotik Bilgi", icon: Cpu, badge: `${progress.quiz.length}/25` },
    { id: "binary", label: "İkili Kod (0/1)", icon: Binary, badge: `${progress.binary.length}/25` },
    { id: "coord", label: "Koordinat (x,y)", icon: Crosshair, badge: `${progress.coord.length}/25` },
    { id: "loop", label: "Döngü Matematiği", icon: Repeat, badge: `${progress.loop.length}/25` },
    { id: "debug", label: "Hata Avı", icon: Bug, badge: `${progress.debug.length}/25` },
    { id: "report", label: "Karne", icon: Award },
  ];

  const order: { key: keyof ProgressState; label: string; next: TabId; nextLabel: string }[] = [
    { key: "blocks", label: "Blok Kodlama", next: "numbers", nextLabel: "Sayısal Örüntü" },
    { key: "numbers", label: "Sayısal Örüntü", next: "cond", nextLabel: "Eğer-İse Mantığı" },
    { key: "cond", label: "Eğer-İse Mantığı", next: "quiz", nextLabel: "Robotik Bilgi" },
    { key: "quiz", label: "Robotik Bilgi", next: "binary", nextLabel: "İkili Kod (0/1)" },
    { key: "binary", label: "İkili Kod (0/1)", next: "coord", nextLabel: "Koordinat (x,y)" },
    { key: "coord", label: "Koordinat (x,y)", next: "loop", nextLabel: "Döngü Matematiği" },
    { key: "loop", label: "Döngü Matematiği", next: "debug", nextLabel: "Hata Avı" },
    { key: "debug", label: "Hata Avı", next: "report", nextLabel: "Gelişim Karnesi" },
  ];
  const activeOrder = order.find((o) => o.key === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "border-emerald-500 bg-emerald-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
                {t.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      active ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-100 border border-emerald-300 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
          <Star className="h-4 w-4 fill-emerald-500 text-emerald-600" />
          {totalStars} / 200
        </div>
      </div>

      {activeOrder && progress[activeOrder.key].length >= 25 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm print:hidden">
          <span className="text-sm sm:text-base font-extrabold text-emerald-900">
            🎉 Tebrikler! <strong>{activeOrder.label}</strong> kategorisindeki 25 bölümü de tamamladın!
          </span>
          <button
            onClick={() => setTab(activeOrder.next)}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Sonraki Aşamaya Geç: {activeOrder.nextLabel} →
          </button>
        </div>
      )}

      {GAME_GUIDES[tab] && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-950">
              <HelpCircle className="h-4 w-4 text-indigo-600 shrink-0" />
              <span>Nasıl Oynanır? — {GAME_GUIDES[tab]!.title}</span>
            </div>
            <button
              onClick={() => setShowGuide((v) => !v)}
              className="text-[11px] font-bold text-indigo-700 hover:underline shrink-0"
            >
              {showGuide ? "Gizle" : "Göster"}
            </button>
          </div>
          {showGuide && (
            <div className="mt-2 space-y-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p>{GAME_GUIDES[tab]!.howToPlay}</p>
              <p className="text-[11px] sm:text-xs font-semibold text-indigo-800">
                🎯 Kazanım: {GAME_GUIDES[tab]!.skill}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === "blocks" && <PrimaryBlockGame solvedIds={progress.blocks} onSolve={(id) => markDone("blocks", id)} />}
      {tab === "numbers" && <NumberPatternGame solvedIds={progress.numbers} onSolve={(id) => markDone("numbers", id)} />}
      {tab === "cond" && <ConditionQuizGame solvedIds={progress.cond} onSolve={(id) => markDone("cond", id)} />}
      {tab === "quiz" && <PrimaryQuizGame solvedIds={progress.quiz} onSolve={(id) => markDone("quiz", id)} />}
      {tab === "binary" && <BinaryGame solvedIds={progress.binary} onSolve={(id) => markDone("binary", id)} />}
      {tab === "coord" && <CoordinateGame solvedIds={progress.coord} onSolve={(id) => markDone("coord", id)} />}
      {tab === "loop" && <LoopMathGame solvedIds={progress.loop} onSolve={(id) => markDone("loop", id)} />}
      {tab === "debug" && <PrimaryDebugGame solvedIds={progress.debug} onSolve={(id) => markDone("debug", id)} />}
      {tab === "report" && (
        <PrimaryReportCard
          blocksDone={progress.blocks.length}
          numbersDone={progress.numbers.length}
          condDone={progress.cond.length}
          quizDone={progress.quiz.length}
          binaryDone={progress.binary.length}
          coordDone={progress.coord.length}
          loopDone={progress.loop.length}
          debugDone={progress.debug.length}
        />
      )}
    </div>
  );
}
