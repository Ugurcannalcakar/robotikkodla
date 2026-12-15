"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Film,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";

interface PreschoolScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  subtitle: string;
  blocks: string[]; // Visual emoji/arrow blocks
  activeBlock: number;
  // Visual state
  robotX?: number;
  robotY?: number;
  bumped?: boolean;
  patternItems?: string[];
  loopCount?: number;
}

interface PreschoolLesson {
  id: string;
  emoji: string;
  title: string;
  duration: string;
  type: "grid" | "loop" | "pattern" | "debug";
  scenes: PreschoolScene[];
  quiz: {
    question: string;
    options: { emoji: string; label: string }[];
    correctIdx: number;
  };
}

const PRESCHOOL_LESSONS: PreschoolLesson[] = [
  {
    id: "ps-directions",
    emoji: "🤖",
    title: "1. Robotun Yıldız Yolu (Yönler)",
    duration: "0:28",
    type: "grid",
    scenes: [
      {
        id: "d1",
        title: "Merhaba Robot!",
        durationSec: 7,
        narration:
          "Merhaba minik kaşif! Robotumuz sarı yıldıza gitmek istiyor. Ona oklarla yol gösterelim!",
        subtitle: "Robot sarı yıldıza gitmek için oklarımızı bekliyor!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 0,
        robotX: 0,
        robotY: 1,
      },
      {
        id: "d2",
        title: "İleri Gidiyoruz",
        durationSec: 7,
        narration: "İki tane sağ ok koyduk. Robot şimdi bir, iki adım sağa yürüdü!",
        subtitle: "➡️ ➡️ İki adım sağa ilerledik!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 1,
        robotX: 2,
        robotY: 1,
      },
      {
        id: "d3",
        title: "Yukarı Dön!",
        durationSec: 7,
        narration: "Şimdi yukarı oka basıyoruz ve robot yıldızın yanına çıkıyor!",
        subtitle: "⬆️ Yukarı çıktık!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 2,
        robotX: 2,
        robotY: 0,
      },
      {
        id: "d4",
        title: "Yaşasın Yıldız!",
        durationSec: 7,
        narration: "Harikasın! Robot yıldıza ulaştı. İşte sıralı oklarla robot yönetmek bu kadar kolay!",
        subtitle: "⭐ Robot yıldıza ulaştı!",
        blocks: ["➡️ Sağa", "➡️ Sağa", "⬆️ Yukarı", "⭐ Yıldız"],
        activeBlock: 3,
        robotX: 3,
        robotY: 0,
      },
    ],
    quiz: {
      question: "Robotu yukarı çıkarmak için hangi oka basarız?",
      options: [
        { emoji: "⬆️", label: "Yukarı Ok" },
        { emoji: "⬇️", label: "Aşağı Ok" },
        { emoji: "⬅️", label: "Sola Ok" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-loop",
    emoji: "🔁",
    title: "2. 2x Tekrar Sihri (Döngüler)",
    duration: "0:24",
    type: "loop",
    scenes: [
      {
        id: "l1",
        title: "Sihirli 2x Butonu",
        durationSec: 7,
        narration:
          "Aynı oku iki kere koymak yerine sihirli iki kez tekrarla butonunu kullanabiliriz!",
        subtitle: "🔁 2x butonu yanındaki oku 2 kere zıplatır!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 0,
        loopCount: 1,
      },
      {
        id: "l2",
        title: "2 Adım Sağa!",
        durationSec: 8,
        narration: "Bak, tek bir sağ ok koyduk ama 2x sayesinde robot iki kere sağa zıpladı!",
        subtitle: "Robot 2x ile 2 adım birden gitti!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 1,
        loopCount: 2,
      },
      {
        id: "l3",
        title: "Tebrikler!",
        durationSec: 8,
        narration: "Sen de labirent oyununda 2x butonunu kullanarak daha az blokla kazanabilirsin!",
        subtitle: "🎉 Daha az blok, daha akıllı robot!",
        blocks: ["🔁 2x Tekrar", "➡️ Sağa", "🔁 2x Tekrar", "⬆️ Yukarı"],
        activeBlock: 3,
        loopCount: 4,
      },
    ],
    quiz: {
      question: "🔁 2x Tekrar bloğu ne işe yarar?",
      options: [
        { emoji: "🛑", label: "Robotu durdurur" },
        { emoji: "✌️", label: "Komutu 2 kez tekrarlar" },
        { emoji: "😴", label: "Robotu uyutur" },
      ],
      correctIdx: 1,
    },
  },
  {
    id: "ps-pattern",
    emoji: "🎨",
    title: "3. Örüntü Treni (Sırada Ne Var?)",
    duration: "0:24",
    type: "pattern",
    scenes: [
      {
        id: "p1",
        title: "Renkleri İzle",
        durationSec: 7,
        narration:
          "Örüntü trenimiz geliyor! Bakalım vagonlarda hangi renkler sırayla dizilmiş?",
        subtitle: "Kuralı bul: Elma 🍎, Muz 🍌, Elma 🍎...",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "❓ Sırada Ne Var"],
        activeBlock: 0,
        patternItems: ["🍎", "🍌", "🍎", "❓"],
      },
      {
        id: "p2",
        title: "Düşünelim!",
        durationSec: 8,
        narration: "Bir elma, bir muz, bir elma... O zaman soru işaretinin yerine ne gelmeli?",
        subtitle: "Elmadan sonra hep Muz geliyor!",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "🍌 Muz!"],
        activeBlock: 2,
        patternItems: ["🍎", "🍌", "🍎", "❓"],
      },
      {
        id: "p3",
        title: "Doğru Cevap Muz!",
        durationSec: 8,
        narration: "Aferin! Sıradaki meyve muz! Örüntü oyununda tüm bölümleri böyle çözebilirsin.",
        subtitle: "🍌 Doğru! Elma - Muz - Elma - Muz!",
        blocks: ["🍎 Elma", "🍌 Muz", "🍎 Elma", "🍌 Muz!"],
        activeBlock: 3,
        patternItems: ["🍎", "🍌", "🍎", "🍌"],
      },
    ],
    quiz: {
      question: "⭐ 🌙 ⭐ ❓ — Soru işaretine hangisi gelmeli?",
      options: [
        { emoji: "🌙", label: "Ay" },
        { emoji: "⭐", label: "Yıldız" },
        { emoji: "☀️", label: "Güneş" },
      ],
      correctIdx: 0,
    },
  },
  {
    id: "ps-debug",
    emoji: "🐞",
    title: "4. Hata Dedektifi (Taştan Kaç!)",
    duration: "0:24",
    type: "debug",
    scenes: [
      {
        id: "db1",
        title: "Eyvah Taş Var!",
        durationSec: 8,
        narration:
          "Robotumuzun önünde büyük bir kaya var ama yanlışlıkla sağa ok koymuşuz! Eyvah, taşa çarptı!",
        subtitle: "💥 Hata! 2. adımdaki ok robotu kayaya götürdü.",
        blocks: ["➡️ Sağa", "➡️ Sağa (HATA!)", "⬆️ Yukarı"],
        activeBlock: 1,
        robotX: 1,
        robotY: 1,
        bumped: true,
      },
      {
        id: "db2",
        title: "Hatayı Düzeltelim",
        durationSec: 8,
        narration: "Hata avcısı iş başında! Yanlış oku silip yukarı ok koyuyoruz.",
        subtitle: "🔧 Yanlış oku değiştirdik: Şimdi yukarı gidecek!",
        blocks: ["➡️ Sağa", "⬆️ Yukarı (DÜZELDİ)", "➡️ Sağa"],
        activeBlock: 1,
        robotX: 1,
        robotY: 0,
        bumped: false,
      },
      {
        id: "db3",
        title: "Güvenli Geçiş!",
        durationSec: 8,
        narration: "Harika! Robot taşın üstünden güvenle geçip yıldızı aldı!",
        subtitle: "⭐ Hatayı bulduk ve düzelttik!",
        blocks: ["➡️ Sağa", "⬆️ Yukarı (DÜZELDİ)", "➡️ Sağa"],
        activeBlock: 2,
        robotX: 3,
        robotY: 0,
        bumped: false,
      },
    ],
    quiz: {
      question: "Robot yolda kayaya çarparsa ne yapmalıyız?",
      options: [
        { emoji: "🔧", label: "Hatalı oku düzeltmeliyiz" },
        { emoji: "🙈", label: "Gözümüzü kapatmalıyız" },
        { emoji: "🪨", label: "Daha çok kaya koymalıyız" },
      ],
      correctIdx: 0,
    },
  },
];

function PreschoolStage({
  lesson,
  scene,
}: {
  lesson: PreschoolLesson;
  scene: PreschoolScene;
}) {
  if (lesson.type === "pattern") {
    const items = scene.patternItems ?? ["🍎", "🍌", "🍎", "❓"];
    return (
      <div className="h-full w-full rounded-2xl bg-gradient-to-br from-sky-100 via-amber-50 to-orange-100 border-2 border-amber-200 flex flex-col items-center justify-center p-4 gap-4">
        <div className="text-sm font-extrabold text-amber-900">🚂 Örüntü Treni</div>
        <div className="flex items-center gap-3">
          {items.map((item, idx) => (
            <div
              key={idx}
              className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl border-2 border-amber-300 bg-white text-3xl sm:text-4xl shadow-md transition-transform duration-500"
            >
              {item}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (lesson.type === "loop") {
    const cnt = scene.loopCount ?? 1;
    return (
      <div className="h-full w-full rounded-2xl bg-gradient-to-br from-violet-100 via-indigo-50 to-sky-100 border-2 border-indigo-200 flex flex-col items-center justify-center p-4 gap-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-extrabold text-white shadow">
          🔁 2x Sihri • Adım: {cnt}
        </div>
        <div className="flex items-center gap-3">
          {[1, 2, 3, 4].map((step) => (
            <div
              key={step}
              className={`flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border-2 text-2xl transition-all duration-500 ${
                step <= cnt
                  ? "border-emerald-400 bg-emerald-100 scale-105 shadow"
                  : "border-slate-200 bg-white/70 opacity-60"
              }`}
            >
              {step === cnt ? "🤖" : step < cnt ? "✅" : "⬜"}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // grid or debug
  const rx = scene.robotX ?? 0;
  const ry = scene.robotY ?? 1;
  return (
    <svg viewBox="0 0 420 220" className="w-full h-full rounded-2xl bg-amber-50 border-2 border-amber-200">
      {[0, 1, 2, 3].map((gx) =>
        [0, 1].map((gy) => (
          <rect
            key={`${gx}-${gy}`}
            x={35 + gx * 90}
            y={25 + gy * 85}
            width="78"
            height="74"
            rx="14"
            fill="#ffffff"
            stroke="#fde68a"
            strokeWidth="3"
          />
        ))
      )}
      {/* Rock obstacle in debug mode */}
      {lesson.type === "debug" && (
        <text x={35 + 2 * 90 + 39} y={25 + 1 * 85 + 48} textAnchor="middle" fontSize="34">
          🪨
        </text>
      )}
      {/* Star Goal */}
      <text x={35 + 3 * 90 + 39} y={25 + 0 * 85 + 48} textAnchor="middle" fontSize="36">
        ⭐
      </text>
      {/* Robot */}
      <g
        style={{
          transform: `translate(${35 + rx * 90 + 39}px, ${25 + ry * 85 + 37}px)`,
          transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <circle
          cx="0"
          cy="0"
          r="26"
          fill={scene.bumped ? "#f43f5e" : "#0ea5e9"}
          stroke="#ffffff"
          strokeWidth="3"
        />
        <text x="0" y="10" textAnchor="middle" fontSize="28">
          {scene.bumped ? "😵" : "🤖"}
        </text>
      </g>
    </svg>
  );
}

export function PreschoolVideoLessons() {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [completed, setCompleted] = useState<string[]>([]);
  const [quizPick, setQuizPick] = useState<number | null>(null);

  const lesson = PRESCHOOL_LESSONS[lessonIdx];
  const scene = lesson.scenes[sceneIdx];

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      if (!voiceEnabled) return;
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      u.rate = 0.95;
      window.speechSynthesis.speak(u);
    },
    [voiceEnabled]
  );

  useEffect(() => {
    if (!isPlaying && typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      speak(scene.narration);
    }
  }, [isPlaying, sceneIdx, lessonIdx, scene.narration, speak]);

  useEffect(() => {
    if (!isPlaying) return;
    const t = setTimeout(() => {
      if (sceneIdx < lesson.scenes.length - 1) {
        setSceneIdx((i) => i + 1);
      } else {
        setIsPlaying(false);
      }
    }, scene.durationSec * 1000);
    return () => clearTimeout(t);
  }, [isPlaying, sceneIdx, lesson.scenes.length, scene.durationSec]);

  return (
    <div className="space-y-5">
      {/* Lesson Cards Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PRESCHOOL_LESSONS.map((item, idx) => {
          const active = idx === lessonIdx;
          const done = completed.includes(item.id);
          return (
            <button
              key={item.id}
              onClick={() => {
                setIsPlaying(false);
                setLessonIdx(idx);
                setSceneIdx(0);
                setQuizPick(null);
              }}
              className={`rounded-2xl border-2 p-3.5 text-left transition ${
                active
                  ? "border-amber-500 bg-amber-50 shadow-md"
                  : "border-slate-200 bg-white hover:border-amber-300"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-2xl">{item.emoji}</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                  {done && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {item.duration}
                </span>
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                {item.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Kid-Friendly Video Player */}
      <div className="rounded-3xl border-2 border-amber-300 bg-white shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5 bg-gradient-to-br from-amber-50/70 to-orange-50/50">
          <div className="lg:col-span-8 aspect-video">
            <PreschoolStage lesson={lesson} scene={scene} />
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-amber-200 bg-white p-4 flex flex-col justify-between space-y-3">
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                <Film className="h-4 w-4" />
                Adım Blokları
              </div>
              <div className="space-y-2">
                {scene.blocks.map((b, i) => (
                  <div
                    key={i}
                    className={`rounded-xl border-2 px-3 py-2 text-sm font-extrabold transition ${
                      i === scene.activeBlock
                        ? "border-amber-500 bg-amber-100 text-amber-950 scale-[1.02] shadow-sm"
                        : "border-slate-100 bg-slate-50 text-slate-500"
                    }`}
                  >
                    {b}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 text-xs font-bold text-sky-900">
              {scene.subtitle}
            </div>
          </div>
        </div>

        {/* Timeline & Controls */}
        <div className="bg-slate-900 text-white px-4 py-3 space-y-2.5">
          <div className="grid grid-flow-col gap-1.5">
            {lesson.scenes.map((sc, idx) => (
              <button
                key={sc.id}
                onClick={() => setSceneIdx(idx)}
                className={`h-2.5 rounded-full transition ${
                  idx < sceneIdx
                    ? "bg-emerald-400"
                    : idx === sceneIdx
                    ? "bg-amber-400"
                    : "bg-slate-700"
                }`}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-slate-950 hover:bg-amber-400 transition"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4" /> Durdur
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> İzle &amp; Dinle
                  </>
                )}
              </button>
              <button
                onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                disabled={sceneIdx === 0}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipBack className="h-4 w-4" />
              </button>
              <button
                onClick={() =>
                  setSceneIdx((i) => Math.min(lesson.scenes.length - 1, i + 1))
                }
                disabled={sceneIdx === lesson.scenes.length - 1}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700 disabled:opacity-40"
              >
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setSceneIdx(0);
                  setIsPlaying(true);
                }}
                className="rounded-lg bg-slate-800 p-2 hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => setVoiceEnabled((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                voiceEnabled
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-slate-800 text-slate-400"
              }`}
            >
              {voiceEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
              Sesli Anlatım
            </button>
          </div>
        </div>
      </div>

      {/* Kid-Friendly Visual Quiz */}
      <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/70 p-4 sm:p-5 space-y-3">
        <div className="text-sm font-extrabold text-indigo-950">
          🎯 Mini Soru: {lesson.quiz.question}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {lesson.quiz.options.map((opt, idx) => {
            const picked = quizPick === idx;
            const ok = idx === lesson.quiz.correctIdx;
            return (
              <button
                key={idx}
                onClick={() => {
                  setQuizPick(idx);
                  if (ok && !completed.includes(lesson.id)) {
                    setCompleted((prev) => [...prev, lesson.id]);
                  }
                }}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left text-sm font-extrabold transition ${
                  picked
                    ? ok
                      ? "border-emerald-500 bg-emerald-100 text-emerald-900"
                      : "border-rose-400 bg-rose-100 text-rose-900"
                    : "border-white bg-white text-slate-800 hover:border-indigo-300"
                }`}
              >
                <span className="text-2xl">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
