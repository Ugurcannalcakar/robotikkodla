"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { canEarnForGrade, type GradeLevel } from "@/lib/gamification";

const GRADE_HREF: Record<GradeLevel, string> = {
  "Okul Öncesi": "/okul-oncesi",
  İlkokul: "/ilkokul",
  Ortaokul: "/ortaokul",
  Lise: "/lise",
};

export function GradeMismatchBanner({ pageGrade }: { pageGrade: GradeLevel }) {
  const [mismatchLevel, setMismatchLevel] = useState<GradeLevel | null>(null);

  useEffect(() => {
    const sync = () => {
      const check = canEarnForGrade(pageGrade);
      setMismatchLevel(!check.allowed ? check.studentLevel : null);
    };
    sync();
    window.addEventListener("rk-auth-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("rk-auth-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [pageGrade]);

  if (!mismatchLevel) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-950 shadow-xs print:hidden">
      <div className="flex items-start sm:items-center gap-2.5">
        <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5 sm:mt-0" />
        <p className="font-semibold leading-relaxed">
          Hesabın <strong>{mismatchLevel}</strong> kademesinde kayıtlı. Bu bölümdeki oyunları serbestçe
          oynayabilirsin; ancak <strong>XP ve yarışma sıralaması</strong> yalnızca kendi kademen olan{" "}
          <strong>{mismatchLevel}</strong> etkinliklerinden kazanılır.
        </p>
      </div>
      <Link
        href={GRADE_HREF[mismatchLevel]}
        className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-amber-700 transition shrink-0"
      >
        {mismatchLevel} Bölümüne Git <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
