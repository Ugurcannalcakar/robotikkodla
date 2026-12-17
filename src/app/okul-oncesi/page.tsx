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
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      {/* Open Borderless 2-Column Hero matching Homepage & Weekly Plan */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 print:hidden">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-sky-900 shadow-sm">
            <Puzzle className="h-3.5 w-3.5 text-sky-600" />
            3–6 Yaş • Okul Öncesi &amp; Anaokulu
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            Okul Öncesi{" "}
            <span className="text-sky-600">Sesli Algoritma Macerası</span>
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Okuma-yazma gerektirmeyen Türkçe sesli labirentler, örüntü bulmacaları, hata avı, yazdırılabilir sınıf kartları ve otomatik gelişim karnesi.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <Volume2 className="h-3.5 w-3.5 text-sky-600" /> Türkçe Sesli Yönlendirme
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 10 Oyun • 15 Temel + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" /> Otomatik PDF Karne
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_30px_rgba(15,41,66,0.1)]">
            <img
              src="/images/level-preschool.jpg"
              alt="Okul Öncesi Kodlama"
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      </div>

      <PreschoolHub />
    </div>
  );
}
