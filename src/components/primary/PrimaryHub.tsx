"use client";

import { useEffect, useState } from "react";
import { Award, Binary, Blocks, Box, Bug, Cpu, Crosshair, Film, GitBranch, Grid3x3, Hash, ListOrdered, Repeat, Star, Zap } from "lucide-react";
import { AnimatedGuide } from "@/components/AnimatedGuide";
import { GamificationHUD } from "@/components/GamificationHUD";
import { GradeVideoPlayer } from "@/components/GradeVideoPlayer";
import {
  playLevelUpFanfare,
  playSuccessChime,
  recordGamificationWin,
} from "@/lib/gamification";
import { PrimaryBlockGame } from "./PrimaryBlockGame";
import { NumberPatternGame } from "./NumberPatternGame";
import { ConditionQuizGame } from "./ConditionQuizGame";
import { PrimaryQuizGame } from "./PrimaryQuizGame";
import { BinaryGame } from "./BinaryGame";
import { CoordinateGame } from "./CoordinateGame";
import { LoopMathGame } from "./LoopMathGame";
import { PrimaryDebugGame } from "./PrimaryDebugGame";
import { VariableBoxGame } from "./VariableBoxGame";
import { LogicGateGame } from "./LogicGateGame";
import { PixelArtGame } from "./PixelArtGame";
import { FlowOrderGame } from "./FlowOrderGame";
import { PrimaryReportCard } from "./PrimaryReportCard";

type TabId = "videos" | "blocks" | "numbers" | "cond" | "quiz" | "binary" | "coord" | "loop" | "debug" | "vars" | "logic" | "pixel" | "flow" | "report";

interface ProgressState {
  blocks: number[];
  numbers: number[];
  cond: number[];
  quiz: number[];
  binary: number[];
  coord: number[];
  loop: number[];
  debug: number[];
  vars: number[];
  logic: number[];
  pixel: number[];
  flow: number[];
}

const STORAGE_KEY = "rk_primary_progress_v1";

const GAME_GUIDES: Partial<Record<TabId, { title: string; howToPlay: string; skill: string }>> = {
  blocks: { title: "Blok Kodlama", howToPlay: "Blok paletinden İleri Git, Sola Dön ve Sağa Dön komutlarını sırayla ekleyin. Döngü (2x / 3x) ile daha az blok kullanabilirsiniz.", skill: "Algoritmik planlama, yönelim ve döngü mantığı" },
  numbers: { title: "Sayısal Örüntü", howToPlay: "Sayıların arasındaki artış/azalış kuralını inceleyip soru işareti (?) yerine gelecek sayıyı seçin.", skill: "Matematiksel düşünme ve kural bulma" },
  cond: { title: "Eğer-İse Mantığı", howToPlay: "Üstteki kuralı (EĞER ... İSE / DEĞİLSE) ve mevcut durumu okuyarak robotun kararını tahmin edin.", skill: "Koşullu karar verme (if / else)" },
  quiz: { title: "Robotik Bilgi", howToPlay: "Soruyu okuyup üç seçenekten doğru olanı işaretleyin.", skill: "Temel elektronik, sensör ve kodlama kavramları" },
  binary: { title: "İkili Kod (0 ve 1)", howToPlay: "16, 8, 4, 2 ve 1 ampullerini açıp kapatarak hedef sayıyı oluşturun.", skill: "İkili (binary) sayı sistemi" },
  coord: { title: "Koordinat Avı (x, y)", howToPlay: "Yatayda (x) ve dikeyde (y) kesişen kareye dokunun.", skill: "Koordinat düzlemi ve Scratch x-y temeli" },
  loop: { title: "Döngü Matematiği", howToPlay: "Kod bloğunun kaç kez tekrarlandığını takip edip toplam değeri hesaplayın.", skill: "Döngü takibi (trace) ve zihinden işlem" },
  debug: { title: "Hata Avı", howToPlay: "Verilen robot veya devre sorunundaki hatayı (bug) bulun.", skill: "Hata ayıklama ve neden-sonuç ilişkisi" },
  vars: { title: "Değişken Kutusu", howToPlay: "Her satırdan sonra kutunun içindeki sayının nasıl değiştiğini takip edip son değeri seçin.", skill: "Değişken kavramı ve durum takibi" },
  logic: { title: "Mantık Kapıları", howToPlay: "VE (ikisi de 1), VEYA (en az biri 1), DEĞİL (tersi) kurallarını kullanarak 0 veya 1 seçin.", skill: "Dijital elektronik ve mantık kapıları" },
  pixel: { title: "Piksel Kodlama", howToPlay: "Sağdaki 4×4 ızgarada karelere dokunarak (1/0) soldaki hedef deseni oluşturun.", skill: "Görsel matris ve piksel kodlama" },
  flow: { title: "Akış Sıralama", howToPlay: "Karışık verilen 4 kodlama adımına doğru çalışma sırasıyla dokunun.", skill: "Algoritma akışı ve sıralı düşünme" },
};

export function PrimaryHub() {
  const [tab, setTab] = useState<TabId>("blocks");
  const [progress, setProgress] = useState<ProgressState>({
    blocks: [], numbers: [], cond: [], quiz: [], binary: [], coord: [],
    loop: [], debug: [], vars: [], logic: [], pixel: [], flow: [],
  });
  const [gamifyRefresh, setGamifyRefresh] = useState(0);
  const [celebration, setCelebration] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const p = JSON.parse(raw) as Partial<ProgressState>;
        const arr = (x: unknown) => (Array.isArray(x) ? x : []);
        setProgress({
          blocks: arr(p.blocks), numbers: arr(p.numbers), cond: arr(p.cond), quiz: arr(p.quiz),
          binary: arr(p.binary), coord: arr(p.coord), loop: arr(p.loop), debug: arr(p.debug),
          vars: arr(p.vars), logic: arr(p.logic), pixel: arr(p.pixel), flow: arr(p.flow),
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const g = recordGamificationWin({ points: 650, streak: 1 });
      setGamifyRefresh((r) => r + 1);
      if (g.leveledUp || g.newBadges.length > 0) {
        playLevelUpFanfare();
        setCelebration({
          id: Date.now(),
          text: g.leveledUp
            ? "Seviye Atladın! Harikasın! 🚀"
            : `Yeni Rozet: ${g.newBadges[0].icon} ${g.newBadges[0].title}!`,
        });
      } else {
        playSuccessChime();
      }
      const next = { ...prev, [key]: [...prev[key], id] };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const totalStars = Object.values(progress).reduce((s, a) => s + a.length, 0);

  const tabs: { id: TabId; label: string; icon: typeof Blocks; badge?: string }[] = [
    { id: "videos", label: "Video Dersler", icon: Film, badge: "4 Ders" },
    { id: "blocks", label: "Blok Kodlama", icon: Blocks, badge: `${progress.blocks.length}/25` },
    { id: "numbers", label: "Sayısal Örüntü", icon: Hash, badge: `${progress.numbers.length}/25` },
    { id: "cond", label: "Eğer-İse", icon: GitBranch, badge: `${progress.cond.length}/25` },
    { id: "quiz", label: "Robotik Bilgi", icon: Cpu, badge: `${progress.quiz.length}/25` },
    { id: "binary", label: "İkili Kod", icon: Binary, badge: `${progress.binary.length}/25` },
    { id: "coord", label: "Koordinat", icon: Crosshair, badge: `${progress.coord.length}/25` },
    { id: "loop", label: "Döngü Mat.", icon: Repeat, badge: `${progress.loop.length}/25` },
    { id: "debug", label: "Hata Avı", icon: Bug, badge: `${progress.debug.length}/25` },
    { id: "vars", label: "Değişkenler", icon: Box, badge: `${progress.vars.length}/25` },
    { id: "logic", label: "Mantık Kapısı", icon: Zap, badge: `${progress.logic.length}/25` },
    { id: "pixel", label: "Piksel Kod", icon: Grid3x3, badge: `${progress.pixel.length}/25` },
    { id: "flow", label: "Akış Sırası", icon: ListOrdered, badge: `${progress.flow.length}/25` },
    { id: "report", label: "Karne", icon: Award },
  ];

  const order: { key: keyof ProgressState; label: string; next: TabId; nextLabel: string }[] = [
    { key: "blocks", label: "Blok Kodlama", next: "numbers", nextLabel: "Sayısal Örüntü" },
    { key: "numbers", label: "Sayısal Örüntü", next: "cond", nextLabel: "Eğer-İse" },
    { key: "cond", label: "Eğer-İse", next: "quiz", nextLabel: "Robotik Bilgi" },
    { key: "quiz", label: "Robotik Bilgi", next: "binary", nextLabel: "İkili Kod" },
    { key: "binary", label: "İkili Kod", next: "coord", nextLabel: "Koordinat" },
    { key: "coord", label: "Koordinat", next: "loop", nextLabel: "Döngü Mat." },
    { key: "loop", label: "Döngü Mat.", next: "debug", nextLabel: "Hata Avı" },
    { key: "debug", label: "Hata Avı", next: "vars", nextLabel: "Değişkenler" },
    { key: "vars", label: "Değişkenler", next: "logic", nextLabel: "Mantık Kapısı" },
    { key: "logic", label: "Mantık Kapısı", next: "pixel", nextLabel: "Piksel Kod" },
    { key: "pixel", label: "Piksel Kod", next: "flow", nextLabel: "Akış Sırası" },
    { key: "flow", label: "Akış Sırası", next: "report", nextLabel: "Gelişim Karnesi" },
  ];
  const activeOrder = order.find((o) => o.key === tab);

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <GamificationHUD refreshKey={gamifyRefresh} celebration={celebration} />
      </div>

      {tab !== "videos" && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-emerald-50 to-teal-50 px-4 py-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow">
              <Film className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                🎬 İlkokul Animasyonlu Video Dersler (Sesli Anlatım)
              </div>
              <p className="text-xs text-slate-600">
                Blok kodlama, Eğer-İse, 0-1 İkili Kod ve Değişkenleri videolu anlatımla öğren!
              </p>
            </div>
          </div>
          <button
            onClick={() => setTab("videos")}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow hover:bg-rose-500 transition"
          >
            Video Dersleri Aç ▶
          </button>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-nowrap gap-1.5 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 inline-flex items-center gap-1 rounded-2xl border-2 px-3 py-2 text-xs font-bold transition ${
                  active ? "border-emerald-500 bg-emerald-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {t.label}
                {t.badge && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${active ? "bg-white/25 text-white" : "bg-slate-100 text-slate-600"}`}>
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="shrink-0 w-fit inline-flex items-center gap-1.5 rounded-2xl bg-emerald-100 border border-emerald-300 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
          <Star className="h-4 w-4 fill-emerald-500 text-emerald-600" />
          {totalStars} / 300
        </div>
      </div>

      {activeOrder && progress[activeOrder.key].length >= 25 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm print:hidden">
          <span className="text-sm sm:text-base font-extrabold text-emerald-900">
            🎉 Tebrikler! <strong>{activeOrder.label}</strong> kategorisindeki 25 bölümü de tamamladın!
          </span>
          <button onClick={() => setTab(activeOrder.next)} className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">
            Sonraki Aşamaya Geç: {activeOrder.nextLabel} →
          </button>
        </div>
      )}

      {GAME_GUIDES[tab] && (
        <AnimatedGuide
          title={GAME_GUIDES[tab]!.title}
          howToPlay={GAME_GUIDES[tab]!.howToPlay}
          skill={GAME_GUIDES[tab]!.skill}
          steps={[
            { emoji: "📖", label: "Kuralı Oku" },
            { emoji: "🧠", label: "Çözümü Bul" },
            { emoji: "🏆", label: "Sonraki Bölüm" },
          ]}
        />
      )}

      {tab === "videos" && <GradeVideoPlayer grade="ilkokul" />}
      {tab === "blocks" && <PrimaryBlockGame solvedIds={progress.blocks} onSolve={(id) => markDone("blocks", id)} />}
      {tab === "numbers" && <NumberPatternGame solvedIds={progress.numbers} onSolve={(id) => markDone("numbers", id)} />}
      {tab === "cond" && <ConditionQuizGame solvedIds={progress.cond} onSolve={(id) => markDone("cond", id)} />}
      {tab === "quiz" && <PrimaryQuizGame solvedIds={progress.quiz} onSolve={(id) => markDone("quiz", id)} />}
      {tab === "binary" && <BinaryGame solvedIds={progress.binary} onSolve={(id) => markDone("binary", id)} />}
      {tab === "coord" && <CoordinateGame solvedIds={progress.coord} onSolve={(id) => markDone("coord", id)} />}
      {tab === "loop" && <LoopMathGame solvedIds={progress.loop} onSolve={(id) => markDone("loop", id)} />}
      {tab === "debug" && <PrimaryDebugGame solvedIds={progress.debug} onSolve={(id) => markDone("debug", id)} />}
      {tab === "vars" && <VariableBoxGame solvedIds={progress.vars} onSolve={(id) => markDone("vars", id)} />}
      {tab === "logic" && <LogicGateGame solvedIds={progress.logic} onSolve={(id) => markDone("logic", id)} />}
      {tab === "pixel" && <PixelArtGame solvedIds={progress.pixel} onSolve={(id) => markDone("pixel", id)} />}
      {tab === "flow" && <FlowOrderGame solvedIds={progress.flow} onSolve={(id) => markDone("flow", id)} />}
      {tab === "report" && (
        <PrimaryReportCard
          blocksDone={progress.blocks.length} numbersDone={progress.numbers.length} condDone={progress.cond.length}
          quizDone={progress.quiz.length} binaryDone={progress.binary.length} coordDone={progress.coord.length}
          loopDone={progress.loop.length} debugDone={progress.debug.length} varsDone={progress.vars.length}
          logicDone={progress.logic.length} pixelDone={progress.pixel.length} flowDone={progress.flow.length}
        />
      )}
    </div>
  );
}
