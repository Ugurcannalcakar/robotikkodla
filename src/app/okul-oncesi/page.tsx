import type { Metadata } from "next";
import { CheckCircle2, Puzzle, Volume2 } from "lucide-react";
import { PreschoolHub } from "@/components/preschool/PreschoolHub";

export const metadata: Metadata = {
  title: "Okul Öncesi Robotik Kodlama (4–6 Yaş)",
  description:
    "4-6 yaş okul öncesi çocuklar için okuma-yazma gerektirmeyen, Türkçe sesli yönlendirmeli 6 bölümlü labirent, örüntü oyunu, hata ayıklama, ekransız etkinlik kartları ve veli gelişim karnesi.",
  alternates: { canonical: "/okul-oncesi" },
};

export default function OkulOncesiPage() {
  return (
    <div className="mx-auto max-w-7xl px-2.5 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-6 sm:space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 p-5 sm:p-10 print:hidden">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800 mb-3">
          <Puzzle className="h-3.5 w-3.5" />
          4–6 Yaş • Okul Öncesi & Anaokulu
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Okuma-Yazma Gerektirmeyen Sesli Algoritma Macerası
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Tablet ve akıllı tahtalar için tasarlanmış 6 bölümlü yön-ok labirenti, örüntü bulmacaları, hata ayıklama oyunları, yazdırılabilir sınıf kartları ve otomatik veli gelişim karnesi.
        </p>

        <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <Volume2 className="h-4 w-4 text-amber-600" /> Türkçe Sesli Yönlendirme
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-amber-600" /> 2x Tekrar Döngü Mantığı
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-amber-600" /> Otomatik Veli Gelişim Karnesi (PDF)
          </span>
        </div>
      </div>

      <PreschoolHub />
    </div>
  );
}
