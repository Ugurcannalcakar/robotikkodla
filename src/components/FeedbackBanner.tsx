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
      <div className="flex items-center justify-center gap-3 rounded-2xl border-2 border-rose-500 bg-rose-600 px-5 py-4 text-base font-extrabold text-white shadow-md">
        <XCircle className="h-7 w-7 shrink-0" />
        <span>{message || "Yanlış! Tekrar deneyelim."}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border-2 border-emerald-500 bg-emerald-50 px-5 py-4 shadow-md">
      <div className="flex items-center gap-3 text-base sm:text-lg font-extrabold text-emerald-800">
        <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />
        <span>{message || "Doğru! Harika iş çıkardın!"}</span>
      </div>
      {onNext && (
        <button
          onClick={onNext}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-7 py-3.5 text-base font-extrabold text-white shadow-md hover:bg-emerald-700 active:scale-95 transition"
        >
          {nextLabel}
          <ArrowRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
