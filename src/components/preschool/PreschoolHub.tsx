"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Award,
  Brain,
  Bug,
  CalendarDays,
  Cpu,
  Eye,
  Film,
  Gamepad2,
  Grid3x3,
  Layers,
  ListOrdered,
  Music,
  Play,
  Printer,
  Puzzle,
  Star,
} from "lucide-react";
import { PreschoolMazeGame } from "@/components/PreschoolMazeGame";
import { WeeklyRoadmap } from "./WeeklyRoadmap";
import { PatternGame } from "./PatternGame";
import { DebugGame } from "./DebugGame";
import { SequenceGame } from "./SequenceGame";
import { SortingGame } from "./SortingGame";
import { MemoryGame } from "./MemoryGame";
import { OddOneOutGame } from "./OddOneOutGame";
import { RobotPartsGame } from "./RobotPartsGame";
import { SimonRobotGame } from "./SimonRobotGame";
import { RhythmCodingGame } from "@/components/games/RhythmCodingGame";
import { ActivityCards } from "./ActivityCards";
import { ReportCard } from "./ReportCard";
import { PreschoolVideoLessons } from "./PreschoolVideoLessons";
import { unlockMobileAudio } from "@/lib/preschoolAudio";
import { AnimatedGuide } from "@/components/AnimatedGuide";
import { IosAudioHint } from "@/components/IosAudioHint";
import { GradeMismatchBanner } from "@/components/GradeMismatchBanner";
import { GamificationHUD } from "@/components/GamificationHUD";
import {
  playLevelUpFanfare,
  playSuccessChime,
  recordGamificationWin,
} from "@/lib/gamification";

type TabId =
  | "games"
  | "roadmap"
  | "videos"
  | "maze"
  | "pattern"
  | "debug"
  | "sequence"
  | "sorting"
  | "memory"
  | "odd"
  | "parts"
  | "simon"
  | "rhythm"
  | "cards"
  | "report";

interface ProgressState {
  maze: number[];
  pattern: number[];
  debug: number[];
  sequence: number[];
  sorting: number[];
  memory: number[];
  odd: number[];
  parts: number[];
  simon: number[];
  rhythm: number[];
}

const STORAGE_KEY = "rk_preschool_progress_v1";

const GAME_GUIDES: Partial<Record<TabId, { title: string; howToPlay: string; skill: string }>> = {
  maze: {
    title: "Labirent Oyunu",
    howToPlay: "Yön oklarına sırayla dokunarak bir plan oluşturun, ardından Başlat butonuna basın. 2x butonu bir sonraki oku iki kez tekrarlar. Yanlış bir komutu silmek için sıradaki oka dokunabilirsiniz.",
    skill: "Yön kavramı, sıralı düşünme ve döngü mantığı",
  },
  pattern: {
    title: "Örüntü Oyunu",
    howToPlay: "Yukarıdaki dizinin nasıl tekrar ettiğini birlikte inceleyin ve soru işaretinin (?) yerine gelmesi gereken seçeneğe dokunun.",
    skill: "Kural fark etme ve görsel örüntü algısı",
  },
  debug: {
    title: "Hata Avı",
    howToPlay: "Hazır verilen ok dizisini çalıştırıp robotun nerede takıldığını gözlemleyin. Hatalı olduğunu düşündüğünüz okun üzerine dokunarak yönünü değiştirin ve tekrar deneyin.",
    skill: "Problem çözme ve hata ayıklama (debugging)",
  },
  sequence: {
    title: "Sıralama Oyunu",
    howToPlay: "Aşağıdaki karışık kartlara olayların gerçekleşme sırasına göre (1'den 4'e) tek tek dokunun.",
    skill: "Günlük hayat algoritması ve zaman sırası",
  },
  sorting: {
    title: "Ayırma Oyunu",
    howToPlay: "Ortadaki kartı inceleyin ve aşağıdaki iki gruptan hangisine ait olduğunu seçin. Kartlar her oyunda rastgele sırayla gelir.",
    skill: "Sınıflandırma ve temel eğer-ise mantığı",
  },
  memory: {
    title: "Hafıza Oyunu",
    howToPlay: "Sırayla iki kapalı karta dokunarak aynı olan eşleri bulmaya çalışın. Açılan kartların yerini aklınızda tutmak işinizi kolaylaştırır.",
    skill: "Çalışma belleği ve dikkat gelişimi",
  },
  odd: {
    title: "Farklıyı Bul",
    howToPlay: "Dört kart arasındaki ortak özelliği birlikte konuşun ve diğerlerine uymayan kartı seçin.",
    skill: "Görsel ayrım ve gruplama becerisi",
  },
  parts: {
    title: "Robot Parçaları",
    howToPlay: "Soruyu okuyun veya Dinle butonuna basın. Günlük hayattan örneklerle robotun hangi parçasının bu işi yaptığını tahmin edin.",
    skill: "Temel robotik farkındalığı",
  },
  simon: {
    title: "Renk Sırası",
    howToPlay: "Önce Sırayı Çal butonuna basarak robotun yaktığı renkleri ve sesleri takip edin, ardından aynı sırayla renklere dokunun.",
    skill: "İşitsel-görsel hafıza ve sıra takibi",
  },
  rhythm: {
    title: "Ritim Kodlama",
    howToPlay: "Önce Hedef Melodiyi Dinle butonuna basın. Ardından DO, RE, MI, SOL nota bloklarını aynı sırayla dizip robotu dans ettirin!",
    skill: "Müzikal algoritma, ritim ve işitsel hafıza",
  },
};

export function PreschoolHub() {
  const [tab, setTab] = useState<TabId>("games");
  const [progress, setProgress] = useState<ProgressState>({
    maze: [],
    pattern: [],
    debug: [],
    sequence: [],
    sorting: [],
    memory: [],
    odd: [],
    parts: [],
    simon: [],
    rhythm: [],
  });
  const [gamifyRefresh, setGamifyRefresh] = useState(0);
  const [celebration, setCelebration] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    try {
      const g = new URLSearchParams(window.location.search).get("game") as TabId | null;
      if (
        g &&
        ["maze", "pattern", "debug", "sequence", "sorting", "memory", "odd", "parts", "simon", "rhythm"].includes(g)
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
        const parsed = JSON.parse(raw) as Partial<ProgressState>;
        setProgress({
          maze: Array.isArray(parsed.maze) ? parsed.maze : [],
          pattern: Array.isArray(parsed.pattern) ? parsed.pattern : [],
          debug: Array.isArray(parsed.debug) ? parsed.debug : [],
          sequence: Array.isArray(parsed.sequence) ? parsed.sequence : [],
          sorting: Array.isArray(parsed.sorting) ? parsed.sorting : [],
          memory: Array.isArray(parsed.memory) ? parsed.memory : [],
          odd: Array.isArray(parsed.odd) ? parsed.odd : [],
          parts: Array.isArray(parsed.parts) ? parsed.parts : [],
          simon: Array.isArray(parsed.simon) ? parsed.simon : [],
          rhythm: Array.isArray(parsed.rhythm) ? parsed.rhythm : [],
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const g = recordGamificationWin({ points: 0, streak: 1, difficulty: "basic", category: "Okul Öncesi" });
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
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const basicCount = (arr: number[]) => Math.min(15, arr.filter((id) => id <= 15).length);
  const totalStars =
    basicCount(progress.maze) +
    basicCount(progress.pattern) +
    basicCount(progress.debug) +
    basicCount(progress.sequence) +
    basicCount(progress.sorting) +
    basicCount(progress.memory) +
    basicCount(progress.odd) +
    basicCount(progress.parts) +
    basicCount(progress.simon) +
    basicCount(progress.rhythm);

  const gameCards: {
    id: keyof ProgressState;
    label: string;
    desc: string;
    icon: typeof Puzzle;
    color: string;
    done: number;
    total: number;
  }[] = [
    { id: "rhythm", label: "Ritim Kodlama", desc: "DO-RE-MI-SOL notalarını diz ve robotu dans ettir!", icon: Music, color: "bg-sky-100 text-sky-700", done: basicCount(progress.rhythm), total: 15 },
    { id: "maze", label: "Labirent", desc: "Yön oklarıyla robotu yıldıza ulaştır.", icon: Puzzle, color: "bg-sky-100 text-sky-700", done: basicCount(progress.maze), total: 15 },
    { id: "pattern", label: "Örüntü", desc: "Sıradaki eksik şekil veya rengi bul.", icon: Grid3x3, color: "bg-amber-100 text-amber-700", done: basicCount(progress.pattern), total: 15 },
    { id: "debug", label: "Hata Avı", desc: "Robotun yolundaki yanlış oku yakala.", icon: Bug, color: "bg-rose-100 text-rose-700", done: basicCount(progress.debug), total: 15 },
    { id: "sequence", label: "Sıralama", desc: "Günlük adımları doğru sıraya diz.", icon: ListOrdered, color: "bg-emerald-100 text-emerald-700", done: basicCount(progress.sequence), total: 15 },
    { id: "sorting", label: "Ayırma", desc: "Nesneleri özelliğine göre grupla.", icon: Layers, color: "bg-indigo-100 text-indigo-700", done: basicCount(progress.sorting), total: 15 },
    { id: "memory", label: "Hafıza", desc: "Aynı kartları aklında tutup eşleştir.", icon: Brain, color: "bg-violet-100 text-violet-700", done: basicCount(progress.memory), total: 15 },
    { id: "odd", label: "Farklıyı Bul", desc: "Gruba uymayan farklı nesneyi seç.", icon: Eye, color: "bg-orange-100 text-orange-700", done: basicCount(progress.odd), total: 15 },
    { id: "parts", label: "Robot Parçaları", desc: "Robotun sensör ve parçalarını tanı.", icon: Cpu, color: "bg-teal-100 text-teal-700", done: basicCount(progress.parts), total: 15 },
    { id: "simon", label: "Renk Sırası", desc: "Yanan renk ve ses sırasını tekrar et.", icon: Music, color: "bg-pink-100 text-pink-700", done: basicCount(progress.simon), total: 15 },
  ];

  const isPlayingGame = gameCards.some((g) => g.id === tab);
  const currentGame = gameCards.find((g) => g.id === tab);

  return (
    <div className="space-y-6" onPointerDown={() => unlockMobileAudio()}>
      <IosAudioHint />
      <GradeMismatchBanner pageGrade="Okul Öncesi" />
      {/* Clean 4-Tab Top Navigation (Dead-simple for parents & kids) */}
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-3 shadow-[0_6px_20px_rgba(15,41,66,0.05)] flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("games")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "games" || isPlayingGame
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            Oyunlar (10)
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
            onClick={() => setTab("roadmap")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "roadmap"
                ? "bg-amber-500 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            Haftalık Yol
          </button>
          <button
            type="button"
            onClick={() => setTab("report")}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition ${
              tab === "report" || tab === "cards"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
            }`}
          >
            <Award className="h-4 w-4" />
            Karne &amp; Kartlar
          </button>
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-sm font-extrabold text-amber-900">
          <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
          {totalStars} / 150 Temel Yıldız
        </div>
      </div>

      {/* Sub-toggle for Karne & Kartlar */}
      {(tab === "report" || tab === "cards") && (
        <div className="flex items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => setTab("report")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold border transition ${
              tab === "report" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            <Award className="h-3.5 w-3.5" /> Gelişim Karnesi
          </button>
          <button
            type="button"
            onClick={() => setTab("cards")}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold border transition ${
              tab === "cards" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-700 border-slate-200"
            }`}
          >
            <Printer className="h-3.5 w-3.5" /> Yazdırılabilir Sınıf Kartları
          </button>
        </div>
      )}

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
                className="group flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-sky-300 hover:shadow-lg"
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
                  <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-sky-700">
                    {g.label}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {g.desc}
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-sky-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-slate-900 py-2.5 text-xs font-extrabold text-white group-hover:bg-sky-600 transition">
                    <Play className="h-3.5 w-3.5 fill-white" />
                    Oyunu Başlat
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Automatic Next-Game Banner when current game hits 15/15 */}
      {(() => {
        const order: { key: keyof ProgressState; label: string; next: TabId; nextLabel: string }[] = [
          { key: "rhythm", label: "Ritim Kodlama", next: "maze", nextLabel: "Labirent" },
          { key: "maze", label: "Labirent", next: "pattern", nextLabel: "Örüntü Oyunu" },
          { key: "pattern", label: "Örüntü", next: "debug", nextLabel: "Hata Avı" },
          { key: "debug", label: "Hata Avı", next: "sequence", nextLabel: "Sıralama Oyunu" },
          { key: "sequence", label: "Sıralama", next: "sorting", nextLabel: "Ayırma Oyunu" },
          { key: "sorting", label: "Ayırma", next: "memory", nextLabel: "Hafıza Oyunu" },
          { key: "memory", label: "Hafıza", next: "odd", nextLabel: "Farklıyı Bul" },
          { key: "odd", label: "Farklıyı Bul", next: "parts", nextLabel: "Robot Parçaları" },
          { key: "parts", label: "Robot Parçaları", next: "simon", nextLabel: "Renk Sırası" },
          { key: "simon", label: "Renk Sırası", next: "report", nextLabel: "Gelişim Karnesi" },
        ];
        const current = order.find((o) => o.key === tab);
        if (!current || basicCount(progress[current.key]) < 15) return null;
        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm print:hidden">
            <span className="text-sm sm:text-base font-extrabold text-emerald-900">
              🎉 Tebrikler! <strong>{current.label}</strong> oyunundaki 15 temel bölümü tamamladın!
            </span>
            <button
              onClick={() => setTab(current.next)}
              className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-emerald-700 transition"
            >
              Sonraki Aşamaya Geç: {current.nextLabel} →
            </button>
          </div>
        );
      })()}

      {GAME_GUIDES[tab] && (
        <AnimatedGuide
          title={GAME_GUIDES[tab]!.title}
          howToPlay={GAME_GUIDES[tab]!.howToPlay}
          skill={GAME_GUIDES[tab]!.skill}
          steps={[
            { emoji: "👀", label: "Oyunu İncele" },
            { emoji: "👆", label: "Seçimini Yap" },
            { emoji: "⭐", label: "Yıldızı Kazan" },
          ]}
        />
      )}

      {tab === "roadmap" && (
        <WeeklyRoadmap
          mazeDone={progress.maze.length}
          patternDone={progress.pattern.length}
          debugDone={progress.debug.length}
          sequenceDone={progress.sequence.length}
          sortingDone={progress.sorting.length}
          memoryDone={progress.memory.length}
          oddDone={progress.odd.length}
          onJump={(target) => setTab(target)}
        />
      )}
      {tab === "maze" && (
        <PreschoolMazeGame
          completedLevels={progress.maze}
          onCompleteLevel={(id) => markDone("maze", id)}
        />
      )}
      {tab === "pattern" && (
        <PatternGame
          solvedIds={progress.pattern}
          onSolve={(id) => markDone("pattern", id)}
        />
      )}
      {tab === "debug" && (
        <DebugGame
          solvedIds={progress.debug}
          onSolve={(id) => markDone("debug", id)}
        />
      )}
      {tab === "sequence" && (
        <SequenceGame
          solvedIds={progress.sequence}
          onSolve={(id) => markDone("sequence", id)}
        />
      )}
      {tab === "sorting" && (
        <SortingGame
          solvedIds={progress.sorting}
          onSolve={(id) => markDone("sorting", id)}
        />
      )}
      {tab === "memory" && (
        <MemoryGame
          solvedIds={progress.memory}
          onSolve={(id) => markDone("memory", id)}
        />
      )}
      {tab === "odd" && (
        <OddOneOutGame
          solvedIds={progress.odd}
          onSolve={(id) => markDone("odd", id)}
        />
      )}
      {tab === "parts" && (
        <RobotPartsGame
          solvedIds={progress.parts}
          onSolve={(id) => markDone("parts", id)}
        />
      )}
      {tab === "simon" && (
        <SimonRobotGame
          solvedIds={progress.simon}
          onSolve={(id) => markDone("simon", id)}
        />
      )}
      {tab === "rhythm" && (
        <RhythmCodingGame
          solvedIds={progress.rhythm}
          onSolve={(id) => markDone("rhythm", id)}
        />
      )}
      {tab === "videos" && <PreschoolVideoLessons />}
      {tab === "cards" && <ActivityCards />}
      {tab === "report" && (
        <ReportCard
          mazeDone={basicCount(progress.maze)}
          patternDone={basicCount(progress.pattern)}
          debugDone={basicCount(progress.debug)}
          sequenceDone={basicCount(progress.sequence)}
          sortingDone={basicCount(progress.sorting)}
          memoryDone={basicCount(progress.memory)}
          oddDone={basicCount(progress.odd)}
          partsDone={basicCount(progress.parts)}
          simonDone={basicCount(progress.simon)}
          rhythmDone={basicCount(progress.rhythm)}
        />
      )}
    </div>
  );
}
