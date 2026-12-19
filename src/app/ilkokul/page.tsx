import type { Metadata } from "next";
import Link from "next/link";
import { Bot, ChevronRight, Layers, PlayCircle, Puzzle } from "lucide-react";
import { PrimaryHub } from "@/components/primary/PrimaryHub";

export const metadata: Metadata = {
  title: "İlkokul Robotik Kodlama (7–10 Yaş)",
  description:
    "7–10 yaş ilkokul öğrencileri için görsel blok kodlama, döngüler, eğer-ise koşulları, ikili sayı sistemi, koordinat avı, konu videoları ve gelişim karnesi.",
  alternates: { canonical: "/ilkokul" },
};

export default function IlkokulPage() {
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
        <span className="text-slate-800 font-semibold">İlkokul</span>
      </nav>

      {/* Editorial 2-Column Header */}
      <header className="grid grid-cols-1 items-center gap-6 border-b border-amber-200/70 pb-6 lg:grid-cols-12 print:hidden">
        <div className="lg:col-span-8 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 shadow-xs">
            <Bot className="h-3.5 w-3.5 text-amber-600" />
            <span>7–10 Yaş · İlkokul (1–4. Sınıf)</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0f2942] leading-tight">
            İlkokul Görsel Blok Kodlama
          </h1>

          <p className="max-w-2xl text-sm sm:text-base text-slate-600 leading-relaxed">
            Döngüler, eğer-ise koşulları, 0–1 ikili kod, koordinat avı ve piksel
            kodlama etkinlikleriyle temel algoritma mantığını uygulamalı olarak öğrenin.
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Puzzle className="h-4 w-4 text-amber-600" />
              14 oyun kategorisi
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers className="h-4 w-4 text-emerald-600" />
              15 temel aşama + Seviye Arenası
            </span>
            <span className="inline-flex items-center gap-1.5">
              <PlayCircle className="h-4 w-4 text-sky-700" />
              Konu videoları ve gelişim karnesi
            </span>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 justify-end">
          <div className="w-full max-w-[290px] overflow-hidden rounded-3xl border-4 border-white bg-amber-100 shadow-[0_12px_28px_rgba(217,119,6,0.14)]">
            <img
              src="/images/level-primary.jpg"
              alt="İlkokul Görsel Blok Kodlama (7–10 Yaş)"
              className="h-40 w-full object-cover"
            />
          </div>
        </div>
      </header>

      <PrimaryHub />
    </div>
  );
}
