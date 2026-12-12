"use client";

import { useEffect, useState } from "react";
import { HelpCircle, PlayCircle } from "lucide-react";

interface AnimatedGuideProps {
  title: string;
  howToPlay: string;
  skill: string;
  steps: { emoji: string; label: string }[];
}

export function AnimatedGuide({ title, howToPlay, skill, steps }: AnimatedGuideProps) {
  const [open, setOpen] = useState(true);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (!open || steps.length === 0) return;
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % steps.length);
    }, 1500);
    return () => clearInterval(t);
  }, [open, steps.length]);

  return (
    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/80 px-4 py-3 print:hidden">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-indigo-950">
          <HelpCircle className="h-4 w-4 text-indigo-600 shrink-0" />
          <span>Nasıl Oynanır? — {title}</span>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-full bg-white border border-indigo-200 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 hover:bg-indigo-100 shrink-0"
        >
          <PlayCircle className="h-3 w-3" />
          {open ? "Gizle" : "Göster"}
        </button>
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          {/* Animated 3-Step Visual Preview */}
          <div className="grid grid-cols-3 gap-2">
            {steps.map((step, i) => {
              const isActive = i === activeStep;
              return (
                <div
                  key={step.label}
                  className={`flex flex-col items-center justify-center rounded-xl border-2 px-2 py-2.5 text-center transition-all duration-300 ${
                    isActive
                      ? "border-indigo-500 bg-white shadow-md scale-[1.03]"
                      : "border-indigo-100 bg-white/60 opacity-70"
                  }`}
                >
                  <span className={`text-2xl mb-1 ${isActive ? "animate-bounce" : ""}`}>{step.emoji}</span>
                  <span className="text-[10px] sm:text-xs font-bold text-slate-800 leading-tight">
                    {i + 1}. {step.label}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{howToPlay}</p>
          <p className="text-[11px] sm:text-xs font-semibold text-indigo-800">🎯 Kazanım: {skill}</p>
        </div>
      )}
    </div>
  );
}
