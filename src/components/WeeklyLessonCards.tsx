"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronUp, Volume2 } from "lucide-react";
import type { WeeklyLesson } from "@/lib/weeklyLessons";
import { speakTr, unlockMobileAudio } from "@/lib/preschoolAudio";

interface WeeklyLessonCardsProps {
  lesson: WeeklyLesson;
  onStartTasks?: () => void;
}

export function WeeklyLessonCards({ lesson, onStartTasks }: WeeklyLessonCardsProps) {
  const [open, setOpen] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
    setOpen(true);
  }, [lesson.week, lesson.title]);

  const slide = lesson.slides[slideIdx] || lesson.slides[0];
  const isLast = slideIdx === lesson.slides.length - 1;

  function handleSpeak() {
    unlockMobileAudio();
    speakTr(`${slide.title}. ${slide.text}`);
  }

  return (
    <div className="overflow-hidden rounded-3xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-amber-50/60 shadow-sm">
      {/* Header Toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-indigo-50/60 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
              Önce Öğren • {lesson.slides.length} Mini Ders Kartı (Telifsiz Özgün İçerik)
            </p>
            <h2 className="truncate text-sm sm:text-base font-extrabold text-slate-900">
              {lesson.title}
            </h2>
          </div>
        </div>
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-slate-600 border border-slate-200">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>

      {/* Slide Content */}
      {open && (
        <div className="border-t border-indigo-100 bg-white/80 p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
              {slide.badge}
            </span>
            <button
              type="button"
              onClick={handleSpeak}
              className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700 hover:bg-sky-100"
            >
              <Volume2 className="h-3.5 w-3.5" />
              Sesli Dinle
            </button>
          </div>

          <div className="flex flex-col items-center text-center space-y-3">
            <div className="inline-flex items-center justify-center rounded-3xl border-2 border-slate-200 bg-gradient-to-br from-slate-50 to-indigo-50 px-7 py-5 text-4xl sm:text-5xl font-extrabold tracking-wide text-slate-900 shadow-inner">
              {slide.visual}
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">
              {slide.title}
            </h3>
            <p className="max-w-xl text-sm sm:text-base text-slate-600 leading-relaxed">
              {slide.text}
            </p>
            {slide.code && (
              <pre className="w-full max-w-md overflow-x-auto rounded-2xl bg-slate-900 px-4 py-3 text-left text-xs sm:text-sm font-mono font-semibold text-emerald-300">
                {slide.code.join("\n")}
              </pre>
            )}
            <p className="rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-800">
              Veli / Öğretmen Notu: {slide.tip}
            </p>
          </div>

          {/* Slide Dots + Navigation */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              {lesson.slides.map((s, i) => (
                <button
                  key={s.badge}
                  type="button"
                  onClick={() => setSlideIdx(i)}
                  className={`h-2.5 rounded-full transition-all ${
                    i === slideIdx ? "w-7 bg-indigo-600" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                  aria-label={`${i + 1}. kart`}
                />
              ))}
            </div>

            <div className="flex w-full sm:w-auto items-center gap-2">
              <button
                type="button"
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                disabled={slideIdx === 0}
                className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" />
                Geri
              </button>
              {isLast ? (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onStartTasks?.();
                  }}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700"
                >
                  Görevlere Başla
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => Math.min(lesson.slides.length - 1, i + 1))}
                  className="inline-flex flex-1 sm:flex-none items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-indigo-700"
                >
                  Sonraki Kart
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
