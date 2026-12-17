"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  MousePointerClick,
  PlayCircle,
  Sparkles,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { RobotSprite } from "./GameSprites";

interface AnimatedGuideProps {
  title: string;
  howToPlay: string;
  skill: string;
  steps: { emoji: string; label: string }[];
}

const STEP_ICONS = [Eye, MousePointerClick, Trophy];
const STEP_COLORS = [
  "bg-sky-100 text-sky-700 border-sky-200",
  "bg-amber-100 text-amber-700 border-amber-200",
  "bg-emerald-100 text-emerald-700 border-emerald-200",
];

export function AnimatedGuide({ title, howToPlay, skill, steps }: AnimatedGuideProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!modalOpen || steps.length === 0) return;
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % steps.length);
    }, 1600);
    return () => clearInterval(t);
  }, [modalOpen, steps.length]);

  return (
    <>
      {/* Sleek Top Guide Bar with Brand Robot & Clear Popup Button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-200/80 bg-white/90 px-4 py-2.5 shadow-xs print:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <RobotSprite className="h-8 w-8 shrink-0" />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#0f2942] truncate">
              <span>{title}</span>
              <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-100 px-2.5 py-0.5 text-[11px] font-bold text-sky-700">
                <Target className="h-3 w-3" />
                {skill}
              </span>
            </div>
          </div>
        </div>
        <button
          onClick={() => {
            setActiveStep(0);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border-b-2 border-sky-800 bg-sky-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-sky-500 active:translate-y-0.5 transition"
        >
          <PlayCircle className="h-4 w-4" />
          Nasıl Oynanır?
        </button>
      </div>

      {/* Upgraded Visual Guide Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Header Banner */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#eef5ff] via-[#f7faff] to-white px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <RobotSprite mood="happy" className="h-12 w-12 shrink-0" />
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
                    <Sparkles className="h-3 w-3" /> Oyun Rehberi
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0f2942]">{title}</h3>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                title="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Animated 3-Step Vector Cards */}
              <div className="grid grid-cols-3 gap-3">
                {steps.map((step, i) => {
                  const isActive = i === activeStep;
                  const StepIcon = STEP_ICONS[i % STEP_ICONS.length] ?? HelpCircle;
                  const iconStyle = STEP_COLORS[i % STEP_COLORS.length];
                  return (
                    <div
                      key={step.label}
                      className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2.5 py-4 text-center transition-all duration-300 ${
                        isActive
                          ? "border-sky-500 bg-sky-50/70 shadow-md scale-[1.03]"
                          : "border-slate-200/80 bg-slate-50/60 opacity-75"
                      }`}
                    >
                      <div
                        className={`mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border ${iconStyle} ${
                          isActive ? "scale-110 shadow-sm" : ""
                        } transition-transform`}
                      >
                        <StepIcon className="h-5 w-5" />
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-800 leading-tight">
                        {i + 1}. {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Explanation Card */}
              <div className="rounded-2xl bg-[#f8fbff] border border-sky-100 p-4 space-y-2">
                <p className="text-sm text-slate-700 leading-relaxed font-medium">
                  {howToPlay}
                </p>
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-sky-200/80 px-3 py-1.5 text-xs font-extrabold text-sky-800">
                  <Target className="h-3.5 w-3.5 text-sky-600" />
                  Kazanım: {skill}
                </div>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 transition"
              >
                <CheckCircle2 className="h-5 w-5" />
                Anladım, Oyuna Başla!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
