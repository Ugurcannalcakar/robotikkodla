import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText, Layers, Puzzle, Volume2 } from "lucide-react";
import { PreschoolHub } from "@/components/preschool/PreschoolHub";

export const metadata: Metadata = {
  title: "Okul Öncesi Robotik Kodlama (4–6 Yaş)",
  description:
    "4–6 yaş okul öncesi çocuklar için okuma-yazma gerektirmeyen, Türkçe sesli yönlendirmeli algoritma oyunları, örüntü ve hata ayıklama etkinlikleri, ekransız sınıf kartları ve veli gelişim karnesi.",
  alternates: { canonical: "/okul-oncesi" },
};

export default function OkulOncesiPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Sayfa yolu"
        className="flex items-center gap-1.5 text-xs font-medium text-slate-500 print:hidden"
      >
        <Link href="/" className="hover:text-[#0f2942] transition-colors">
          Ana Sayfa
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="text-slate-800 font-semibold">Okul Öncesi</span>
      </nav>

      {/* Editorial 2-Column Header */}
      <header className="grid grid-cols-1 items-center gap-6 border-b border-sky-200/70 pb-6 lg:grid-cols-12 print:hidden">
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sky-700 shadow-xs">
            <Puzzle className="h-3.5 w-3.5 text-sky-600" />
            <span>4–6 Yaş · Okul Öncesi ve Anaokulu</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            Okul Öncesi Sesli Algoritma
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Okuma-yazma gerektirmeyen Türkçe sesli labirentler, örüntü ve hata ayıklama
            oyunları, yazdırılabilir ekransız sınıf kartları ve veli gelişim karnesi.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="h-4 w-4 text-sky-700" />
              Türkçe sesli yönlendirme
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-600" />
              10 oyun · 15 temel aşama + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-amber-600" />
              Yazdırılabilir PDF karne
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[290px] overflow-hidden rounded-3xl border-4 border-white bg-sky-100 shadow-[0_12px_28px_rgba(14,116,144,0.14)]">
            <img
              src="/images/level-preschool.jpg"
              alt="Okul Öncesi Kodlama (4–6 Yaş)"
              className="h-40 w-full object-cover"
            />
          </div>
        </div>
      </header>

      <PreschoolHub />
    </div>
  );
}
