import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WeeklyPlanBeta } from "@/components/WeeklyPlanBeta";

export const metadata: Metadata = {
  title: "Haftalık Kodlama Ligi",
  description:
    "Eğitim yılı boyunca her hafta açılan yeni görevlerle canlı puan sıralaması, geçmiş haftalarda antrenman modu ve kademeli robotik kodlama ligi.",
  alternates: { canonical: "/haftalik-plan" },
};

export default function HaftalikPlanPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 space-y-5">
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-1.5 text-xs font-medium text-slate-500 print:hidden"
      >
        <Link href="/" className="hover:text-[#0f2942] transition-colors">
          Ana Sayfa
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-800 font-semibold">Haftalık Kodlama Ligi</span>
      </nav>

      <WeeklyPlanBeta />
    </div>
  );
}
