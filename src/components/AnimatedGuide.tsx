"use client";

import { useEffect, useState } from "react";
import { HelpCircle, PlayCircle, X } from "lucide-react";

interface AnimatedGuideProps {
  title: string;
  howToPlay: string;
  skill: string;
  steps: { emoji: string; label: string }[];
}

export function AnimatedGuide({ title, howToPlay, skill, steps }: AnimatedGuideProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!modalOpen || steps.length === 0) return;
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % steps.length);
    }, 1500);
    return () => clearInterval(t);
  }, [modalOpen, steps.length]);

  return (
    <>
      {/* Compact Top Bar with Clear Popup Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-2.5 print:hidden">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-950">
          <HelpCircle className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>{title}</span>
          <span className="hidden sm:inline text-xs font-medium text-indigo-700">
            • 🎯 {skill}
          </span>
        </div>
        <button
          onClick={() => {
            setActiveStep(0);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition"
        >
          <PlayCircle className="h-4 w-4" />
          Nasıl Oynanır?
        </button>
      </div>

      {/* Game-Specific Popup Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Veli & Öğrenci Rehberi
                </p>
                <h3 className="text-xl font-extrabold text-slate-900">{title}</h3>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Kapat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Animated 3-Step Visual Preview */}
            <div className="grid grid-cols-3 gap-2.5">
              {steps.map((step, i) => {
                const isActive = i === activeStep;
                return (
                  <div
                    key={step.label}
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 px-2 py-4 text-center transition-all duration-300 ${
                      isActive
                        ? "border-indigo-500 bg-indigo-50 shadow-md scale-[1.04]"
                        : "border-slate-200 bg-slate-50 opacity-75"
                    }`}
                  >
                    <span className={`text-3xl mb-1.5 ${isActive ? "animate-bounce" : ""}`}>
                      {step.emoji}
                    </span>
                    <span className="text-[11px] font-bold text-slate-800 leading-tight">
                      {i + 1}. {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
              <p className="text-sm text-slate-700 leading-relaxed">{howToPlay}</p>
              <p className="text-xs font-bold text-indigo-700">🎯 Kazanım: {skill}</p>
            </div>

            <button
              onClick={() => setModalOpen(false)}
              className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-extrabold text-white shadow hover:bg-emerald-700 active:scale-95 transition"
            >
              Anladım, Oyuna Başla! ✓
            </button>
          </div>
        </div>
      )}
    </>
  );
}
