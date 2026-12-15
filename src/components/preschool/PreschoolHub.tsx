"use client";

import { useEffect, useState } from "react";
import {
  Award,
  Brain,
  Bug,
  CalendarDays,
  Cpu,
  Eye,
  Film,
  Grid3x3,
  Layers,
  ListOrdered,
  Music,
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
import { ActivityCards } from "./ActivityCards";
import { ReportCard } from "./ReportCard";
import { PreschoolVideoLessons } from "./PreschoolVideoLessons";
import { unlockMobileAudio } from "@/lib/preschoolAudio";
import { AnimatedGuide } from "@/components/AnimatedGuide";
import { GamificationHUD } from "@/components/GamificationHUD";
import {
  playLevelUpFanfare,
  playSuccessChime,
  recordGamificationWin,
} from "@/lib/gamification";

type TabId =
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
};

export function PreschoolHub() {
  const [tab, setTab] = useState<TabId>("roadmap");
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
  });
  const [gamifyRefresh, setGamifyRefresh] = useState(0);
  const [celebration, setCelebration] = useState<{ text: string; id: number } | null>(null);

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
        });
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const markDone = (key: keyof ProgressState, id: number) => {
    setProgress((prev) => {
      if (prev[key].includes(id)) return prev;
      const g = recordGamificationWin({ points: 600, streak: 1 });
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

  const totalStars =
    progress.maze.length +
    progress.pattern.length +
    progress.debug.length +
    progress.sequence.length +
    progress.sorting.length +
    progress.memory.length +
    progress.odd.length +
    progress.parts.length +
    progress.simon.length;

  const tabs: { id: TabId; label: string; icon: typeof Puzzle; badge?: string }[] = [
    { id: "roadmap", label: "Ders Yolu", icon: CalendarDays, badge: "8 Hafta" },
    { id: "videos", label: "Video Dersler", icon: Film, badge: "9 Ders" },
    { id: "maze", label: "Labirent", icon: Puzzle, badge: `${progress.maze.length}/25` },
    { id: "pattern", label: "Örüntü", icon: Grid3x3, badge: `${progress.pattern.length}/25` },
    { id: "debug", label: "Hata Avı", icon: Bug, badge: `${progress.debug.length}/25` },
    { id: "sequence", label: "Sıralama", icon: ListOrdered, badge: `${progress.sequence.length}/25` },
    { id: "sorting", label: "Ayırma", icon: Layers, badge: `${progress.sorting.length}/25` },
    { id: "memory", label: "Hafıza", icon: Brain, badge: `${progress.memory.length}/25` },
    { id: "odd", label: "Farklıyı Bul", icon: Eye, badge: `${progress.odd.length}/25` },
    { id: "parts", label: "Robot Parçaları", icon: Cpu, badge: `${progress.parts.length}/25` },
    { id: "simon", label: "Renk Sırası", icon: Music, badge: `${progress.simon.length}/25` },
    { id: "cards", label: "Kartlar", icon: Printer },
    { id: "report", label: "Karne", icon: Award },
  ];

  return (
    <div className="space-y-6" onPointerDown={() => unlockMobileAudio()}>
      <div className="print:hidden">
        <GamificationHUD refreshKey={gamifyRefresh} celebration={celebration} />
      </div>

      {/* Prominent Video Lessons Callout */}
      {tab !== "videos" && (
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 px-4 py-3.5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow">
              <Film className="h-5 w-5" />
            </span>
            <div>
              <div className="text-sm font-extrabold text-slate-900">
                🎬 Sesli &amp; Animasyonlu Video Dersler (9 Kategori)
              </div>
              <p className="text-xs text-slate-600">
                Oyunlara başlamadan önce çocuğunuzla birlikte kısa çizgi-film tadındaki sesli dersleri izleyin!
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

      {/* Single-row scrollable tabs on mobile so layout stays super clean */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div className="flex flex-nowrap gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:overflow-visible">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            const isVideoTab = t.id === "videos";
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 rounded-2xl border-2 px-3 py-2 text-xs font-bold transition ${
                  active
                    ? isVideoTab
                      ? "border-rose-600 bg-rose-600 text-white shadow-sm"
                      : "border-amber-500 bg-amber-500 text-white shadow-sm"
                    : isVideoTab
                    ? "border-rose-300 bg-rose-50 text-rose-700 hover:border-rose-400"
                    : "border-slate-200 bg-white text-slate-700 hover:border-amber-300"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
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

        <div className="shrink-0 w-fit inline-flex items-center gap-1.5 rounded-2xl bg-amber-100 border border-amber-300 px-3.5 py-2 text-sm font-extrabold text-amber-900">
          <Star className="h-4 w-4 fill-amber-500 text-amber-600" />
          {totalStars} / 225
        </div>
      </div>

      {/* Automatic Next-Game Banner when current game hits 25/25 */}
      {(() => {
        const order: { key: keyof ProgressState; label: string; next: TabId; nextLabel: string }[] = [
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
        if (!current || progress[current.key].length < 25) return null;
        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm print:hidden">
            <span className="text-sm sm:text-base font-extrabold text-emerald-900">
              🎉 Tebrikler! <strong>{current.label}</strong> oyunundaki 25 bölümü de tamamladın!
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
      {tab === "videos" && <PreschoolVideoLessons />}
      {tab === "cards" && <ActivityCards />}
      {tab === "report" && (
        <ReportCard
          mazeDone={progress.maze.length}
          patternDone={progress.pattern.length}
          debugDone={progress.debug.length}
          sequenceDone={progress.sequence.length}
          sortingDone={progress.sorting.length}
          memoryDone={progress.memory.length}
          oddDone={progress.odd.length}
          partsDone={progress.parts.length}
          simonDone={progress.simon.length}
        />
      )}
    </div>
  );
}
