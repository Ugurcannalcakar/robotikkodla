import type { Metadata } from "next";
import { Bot, CheckCircle2 } from "lucide-react";
import { PrimaryHub } from "@/components/primary/PrimaryHub";

export const metadata: Metadata = {
  title: "İlkokul Robotik Kodlama (7–10 Yaş)",
  description:
    "7-10 yaş ilkokul öğrencileri için Code.org ve Scratch mantığında görsel blok kodlama, döngüler, eğer-ise koşulları, sayısal örüntü, robotik bilgi yarışması ve gelişim karnesi.",
  alternates: { canonical: "/ilkokul" },
};

export default function IlkokulPage() {
  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 sm:py-8 lg:px-8 space-y-6">
      {/* Open Borderless 2-Column Hero matching Homepage & Weekly Plan */}
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 print:hidden">
        <div className="lg:col-span-8 space-y-3.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-bold text-amber-800 shadow-sm">
            <Bot className="h-3.5 w-3.5 text-amber-500" />
            7–10 Yaş • İlkokul (1–4. Sınıf)
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            İlkokul{" "}
            <span className="text-amber-500">Görsel Blok Kodlama</span>
          </h1>
          <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Döngüler, Eğer-İse koşulları, 0-1 ikili kod, koordinat avı ve piksel kodlama görevlerini tamamlayarak yıldızları topla!
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1 text-xs font-bold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" /> 14 Oyun Kategorisi
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> 15 Temel Bölüm + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm">
              <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" /> Video Dersler &amp; Karne
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-4 border-white shadow-[0_12px_30px_rgba(15,41,66,0.1)]">
            <img
              src="/images/level-primary.jpg"
              alt="İlkokul Görsel Blok Kodlama"
              className="h-44 w-full object-cover"
            />
          </div>
        </div>
      </div>

      <PrimaryHub />
    </div>
  );
}
