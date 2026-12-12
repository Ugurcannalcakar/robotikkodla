"use client";

import { ArrowRight, CheckCircle2, XCircle } from "lucide-react";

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
      <div className="flex items-center justify-center gap-2.5 rounded-2xl border-2 border-rose-300 bg-rose-50 px-5 py-3.5 text-sm sm:text-base font-extrabold text-rose-700 shadow-xs">
        <XCircle className="h-6 w-6 shrink-0 text-rose-600" />
        <span>{message || "Yanlış! Tekrar deneyelim."}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 px-5 py-4 shadow-sm">
      <div className="flex items-center gap-2.5 text-sm sm:text-base font-extrabold text-emerald-800">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
        <span>{message || "Doğru! Harika iş çıkardın!"}</span>
      </div>
      {onNext && (
        <button
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white shadow hover:bg-emerald-700 active:scale-95 transition"
        >
          {nextLabel}
          <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
