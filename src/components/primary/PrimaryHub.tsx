"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Award, Binary, Blocks, Box, Bug, Cpu, Crosshair, Film, Gamepad2, GitBranch, Grid3x3, Hash, Home, ListOrdered, Play, Repeat, Route, Star, Zap } from "lucide-react";
import { AnimatedGuide } from "@/components/AnimatedGuide";
import { IosAudioHint } from "@/components/IosAudioHint";
import { GradeMismatchBanner } from "@/components/GradeMismatchBanner";
import { LineFollowerGame } from "@/components/games/LineFollowerGame";
import { SmartHomeGame } from "@/components/games/SmartHomeGame";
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

type TabId = "games" | "videos" | "blocks" | "numbers" | "cond" | "quiz" | "binary" | "coord" | "loop" | "debug" | "vars" | "logic" | "pixel" | "flow" | "line" | "smarthome" | "report";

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
  line: number[];
  smarthome: number[];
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
  line: { title: "Çizgi İzleyen Robot Pisti", howToPlay: "Sol ve sağ kızılötesi sensör kurallarını doğru seçip Pisti Başlat butonuna basın.", skill: "Sensör tabanlı robotik karar verme (MEB Robot)" },
  smarthome: { title: "Akıllı Ev Mimarı", howToPlay: "Her görevdeki sensör senaryosunu okuyun, doğru otomasyon eylemini seçip Test Et butonuna basın.", skill: "Akıllı sistemler ve sensör-eylem otomasyonu" },
};

export function PrimaryHub() {
  const [tab, setTab] = useState<TabId>("games");
  const [progress, setProgress] = useState<ProgressState>({
    blocks: [], numbers: [], cond: [], quiz: [], binary: [], coord: [],
    loop: [], debug: [], vars: [], logic: [], pixel: [], flow: [], line: [], smarthome: [],
  });
  const [gamifyRefresh, setGamifyRefresh] = useState(0);
  const [celebration, setCelebration] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    try {
      const g = new URLSearchParams(window.location.search).get("game") as TabId | null;
      if (
        g &&
        [
          "blocks", "numbers", "cond", "quiz", "binary", "coord",
          "loop", "debug", "vars", "logic", "pixel", "flow", "line", "smarthome",
        ].includes(g)
      ) {
        setTab(g);
      }
    } catch {
      // ignore
    }
  }, []);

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
          line: arr(p.line), smarthome: arr(p.smarthome),
        });
      }
    } catch {
      // ignore
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const g = recordGamificationWin({ points: 0, streak: 1, difficulty: "basic", category: "İlkokul" });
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

  const basicCount = (arr: number[]) => Math.min(15, arr.filter((id) => id <= 15).length);
  const totalStars = Object.values(progress).reduce((s, a) => s + basicCount(a), 0);

  const gameCards: {
    id: keyof ProgressState;
    label: string;
    desc: string;
    icon: typeof Blocks;
    color: string;
    done: number;
    total: number;
  }[] = [
    { id: "line", label: "Çizgi İzleyen Pist", desc: "2 sensörlü robotu virajlı MEB pistinde yarıştır.", icon: Route, color: "bg-sky-100 text-sky-700", done: basicCount(progress.line), total: 15 },
    { id: "smarthome", label: "Akıllı Ev Mimarı", desc: "Sensör kurallarıyla akıllı evi otomatik yönet.", icon: Home, color: "bg-emerald-100 text-emerald-700", done: basicCount(progress.smarthome), total: 15 },
    { id: "blocks", label: "Blok Kodlama", desc: "Sürükle-bırak bloklarla robotu hedefe yürüt.", icon: Blocks, color: "bg-amber-100 text-amber-700", done: basicCount(progress.blocks), total: 15 },
    { id: "numbers", label: "Sayısal Örüntü", desc: "Sayı dizilerindeki kuralı keşfet.", icon: Hash, color: "bg-sky-100 text-sky-700", done: basicCount(progress.numbers), total: 15 },
    { id: "cond", label: "Eğer-İse", desc: "Koşul bloklarıyla akıllı kararlar ver.", icon: GitBranch, color: "bg-emerald-100 text-emerald-700", done: basicCount(progress.cond), total: 15 },
    { id: "quiz", label: "Robotik Bilgi", desc: "Sensör ve donanım sorularını çöz.", icon: Cpu, color: "bg-indigo-100 text-indigo-700", done: basicCount(progress.quiz), total: 15 },
    { id: "binary", label: "İkili Kod (0/1)", desc: "Bilgisayarların 0 ve 1 dilini çöz.", icon: Binary, color: "bg-violet-100 text-violet-700", done: basicCount(progress.binary), total: 15 },
    { id: "coord", label: "Koordinat Avı", desc: "X ve Y ekseninde gizli hedefi bul.", icon: Crosshair, color: "bg-rose-100 text-rose-700", done: basicCount(progress.coord), total: 15 },
    { id: "loop", label: "Döngü Matematiği", desc: "Tekrar bloklarıyla kısa kod yaz.", icon: Repeat, color: "bg-teal-100 text-teal-700", done: basicCount(progress.loop), total: 15 },
    { id: "debug", label: "Hata Avı", desc: "Bozuk kod satırındaki hatayı düzelt.", icon: Bug, color: "bg-orange-100 text-orange-700", done: basicCount(progress.debug), total: 15 },
    { id: "vars", label: "Değişken Kutuları", desc: "Kutuların içindeki değerleri takip et.", icon: Box, color: "bg-blue-100 text-blue-700", done: basicCount(progress.vars), total: 15 },
    { id: "logic", label: "Mantık Kapısı", desc: "VE / VEYA kapılarıyla devreyi yak.", icon: Zap, color: "bg-yellow-100 text-yellow-700", done: basicCount(progress.logic), total: 15 },
    { id: "pixel", label: "Piksel Kodlama", desc: "Kareleri kodlayarak dijital resim çiz.", icon: Grid3x3, color: "bg-pink-100 text-pink-700", done: basicCount(progress.pixel), total: 15 },
    { id: "flow", label: "Akış Sırası", desc: "Algoritma adımlarını sıraya diz.", icon: ListOrdered, color: "bg-cyan-100 text-cyan-700", done: basicCount(progress.flow), total: 15 },
  ];

  const isPlayingGame = gameCards.some((g) => g.id === tab);
  const currentGame = gameCards.find((g) => g.id === tab);

  const order: { key: keyof ProgressState; label: string; next: TabId; nextLabel: string }[] = [
    { key: "line", label: "Çizgi İzleyen Pist", next: "smarthome", nextLabel: "Akıllı Ev Mimarı" },
    { key: "smarthome", label: "Akıllı Ev Mimarı", next: "blocks", nextLabel: "Blok Kodlama" },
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
      <IosAudioHint />
      <GradeMismatchBanner pageGrade="İlkokul" />
      {/* Clean 3-Tab Top Navigation */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,41,66,0.05)] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("games")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "games" || isPlayingGame
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Oyunlar (14)
          </button>
          <button
            type="button"
            onClick={() => setTab("videos")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "videos"
                ? "bg-rose-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Film className="h-4 w-4" />
            Video Dersler
          </button>
          <button
            type="button"
            onClick={() => setTab("report")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "report"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Award className="h-4 w-4" />
            Gelişim Karnesi
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-sm font-extrabold text-emerald-900">
          <Star className="h-4 w-4 fill-emerald-500 text-emerald-600" />
          {totalStars} / 210 Temel Yıldız
        </div>
      </div>

      {/* Back to Games Grid Bar when inside a specific game */}
      {isPlayingGame && currentGame && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm print:hidden">
          <button
            type="button"
            onClick={() => setTab("games")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-200 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Tüm Oyunlara Dön
          </button>
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <span>{currentGame.label}</span>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-amber-800">
              {currentGame.done} / {currentGame.total}
            </span>
          </div>
        </div>
      )}

      {/* Big Friendly Game Picker Grid */}
      {tab === "games" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gameCards.map((g) => {
            const GIcon = g.icon;
            const pct = Math.round((g.done / g.total) * 100);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setTab(g.id)}
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${g.color}`}>
                      <GIcon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-extrabold text-slate-700">
                      {g.done} / {g.total}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-amber-600">
                    {g.label}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {g.desc}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-amber-500 transition">
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Oyunu Başlat
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {activeOrder && basicCount(progress[activeOrder.key]) >= 15 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm print:hidden">
          <span className="text-sm sm:text-base font-extrabold text-emerald-900">
            🎉 Tebrikler! <strong>{activeOrder.label}</strong> kategorisindeki 15 temel bölümü tamamladın!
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
      {tab === "line" && <LineFollowerGame solvedIds={progress.line} onSolve={(id) => markDone("line", id)} />}
      {tab === "smarthome" && <SmartHomeGame solvedIds={progress.smarthome} onSolve={(id) => markDone("smarthome", id)} />}
      {tab === "report" && (
        <PrimaryReportCard
          blocksDone={basicCount(progress.blocks)} numbersDone={basicCount(progress.numbers)} condDone={basicCount(progress.cond)}
          quizDone={basicCount(progress.quiz)} binaryDone={basicCount(progress.binary)} coordDone={basicCount(progress.coord)}
          loopDone={basicCount(progress.loop)} debugDone={basicCount(progress.debug)} varsDone={basicCount(progress.vars)}
          logicDone={basicCount(progress.logic)} pixelDone={basicCount(progress.pixel)} flowDone={basicCount(progress.flow)}
          lineDone={basicCount(progress.line)} smartHomeDone={basicCount(progress.smarthome)}
        />
      )}
    </div>
  );
}
