import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Cpu } from "lucide-react";
import { LiseArenaHub } from "@/components/LiseArenaHub";

export const metadata: Metadata = {
  title: "Lise Mühendislik ve Proje Merkezi (14–18 Yaş)",
  description:
    "14–18 yaş lise öğrencileri için Python/C++, yapay zekâ sınıflandırıcıları, siber güvenlik, Arduino/ESP32, veri bilimi, web geliştirme, Git ve otonom drone uygulamaları.",
  alternates: { canonical: "/lise" },
};

export default function LisePage() {
  return (
    <div>
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
          <nav aria-label="Sayfa yolu" className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#0f2942] transition-colors">
              Ana Sayfa
            </Link>
            <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-slate-800 font-semibold">Lise</span>
          </nav>
          <Link
            href="/studyo"
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white/90 px-3 py-1 font-semibold text-indigo-700 shadow-xs hover:bg-indigo-50 transition-colors"
          >
            <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            <span>Devre ve Kod Stüdyosu</span>
          </Link>
        </div>
      </div>

      <LiseArenaHub />
    </div>
  );
}
