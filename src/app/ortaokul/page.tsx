import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Cpu } from "lucide-react";
import { OrtaokulLabHub } from "@/components/OrtaokulLabHub";

export const metadata: Metadata = {
  title: "Ortaokul Dijital Laboratuvarı (10–14 Yaş)",
  description:
    "10–14 yaş ortaokul öğrencileri için MEB yıllık müfredatına uyumlu Sensör Akademisi, Mantık Devreleri, Hata Avcısı, Robotik Simülatör, Ohm Kanunu ve Algoritma Arenası.",
  alternates: { canonical: "/ortaokul" },
};

export default function OrtaokulPage() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <nav aria-label="Sayfa yolu" className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#0f2942] transition-colors">
              Ana Sayfa
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-800 font-semibold">Ortaokul</span>
          </nav>
          <Link
            href="/studyo"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 font-semibold text-emerald-700 shadow-xs hover:bg-emerald-50 transition-colors"
          >
            <Cpu className="h-3.5 w-3.5 text-emerald-600" />
            <span>Devre ve Blok Stüdyosu</span>
          </Link>
        </div>
      </div>

      <OrtaokulLabHub />
    </div>
  );
}
