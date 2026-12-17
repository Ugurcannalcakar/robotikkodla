"use client";

import { ArrowRight, CheckCircle2, Sparkles, XCircle } from "lucide-react";

interface FeedbackBannerProps {
  status: "right" | "wrong";
  message?: string;
  onNext?: () => void;
  nextLabel?: string;
}

export function FeedbackBanner({
  status,
  message,
  onNext,
  nextLabel = "Sonraki Bölüm",
}: FeedbackBannerProps) {
  if (status === "wrong") {
    return (
      <div className="flex items-center justify-center gap-3 rounded-2xl border-2 border-rose-300 border-b-4 bg-rose-50 px-5 py-4 text-sm sm:text-base font-extrabold text-rose-800 shadow-sm">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500 text-white">
          <XCircle className="h-5 w-5" />
        </div>
        <span>{message || "Tekrar deneyelim, çok yaklaştın!"}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border-2 border-emerald-300 border-b-4 bg-gradient-to-r from-emerald-50 via-white to-teal-50 px-5 py-4 shadow-sm">
      <div className="flex items-center gap-3 text-base sm:text-lg font-extrabold text-emerald-900">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span>{message || "Harika! Doğru çözüm!"}</span>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
        </div>
      </div>
      {onNext && (
        <button
          onClick={onNext}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-800 bg-emerald-600 px-7 py-3 text-sm sm:text-base font-extrabold text-white shadow-md hover:bg-emerald-500 active:translate-y-0.5 active:border-b-0 transition"
        >
          {nextLabel}
          <ArrowRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
