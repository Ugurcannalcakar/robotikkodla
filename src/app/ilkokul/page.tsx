import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bot, CheckCircle2, Sparkles } from "lucide-react";
import { PrimaryHub } from "@/components/primary/PrimaryHub";

export const metadata: Metadata = {
  title: "İlkokul Robotik Kodlama (7–10 Yaş)",
  description:
    "7-10 yaş ilkokul öğrencileri için Code.org ve Scratch mantığında görsel blok kodlama, döngüler, eğer-ise koşulları, sayısal örüntü, robotik bilgi yarışması ve gelişim karnesi.",
  alternates: { canonical: "/ilkokul" },
};

export default function IlkokulPage() {
  return (
    <div className="mx-auto max-w-7xl px-2.5 py-6 sm:px-6 sm:py-10 lg:px-8 space-y-6 sm:space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-5 sm:p-10 print:hidden">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 mb-3">
          <Bot className="h-3.5 w-3.5" />
          7–10 Yaş • İlkokul (1–4. Sınıf)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Hikayeli Blok Kodlama ve Algoritma Macerası
        </h1>
        <p className="mt-3 max-w-2xl text-base text-slate-600">
          Görsel bloklarla döngü (tekrarla), koşul (eğer-ise), sayısal örüntü ve robotik mantık görevlerini tamamlayarak yıldızları topla!
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-medium text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Code.org / Scratch Mantığı
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 300 Benzersiz Görev
          </span>
          <Link
            href="/studyo"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 px-3.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
          >
            <Sparkles className="h-3.5 w-3.5" /> 4. Sınıf+ Devre Stüdyosuna Göz At <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <PrimaryHub />
    </div>
  );
}
