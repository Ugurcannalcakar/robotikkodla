import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Trophy, Usb } from "lucide-react";

export const metadata: Metadata = {
  title: "Lise Robotik Kodlama & TEKNOFEST Hazırlık (14–18 Yaş)",
  description:
    "14-18 yaş lise öğrencileri için Arduino C++, MicroPython IDE, Web Serial ile doğrudan karta yükleme ve TEKNOFEST / TÜBİTAK yarışma şablonları.",
  alternates: { canonical: "/lise" },
};

export default function LisePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-purple-50 to-fuchsia-50 border border-purple-200 p-8 sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-purple-100 px-3 py-1 text-xs font-bold text-purple-800 mb-4">
          <Code2 className="h-3.5 w-3.5" />
          14–18 Yaş • Lise (9–12. Sınıf)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Profesyonel IDE, MicroPython ve Yarışma Akademisi
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          TEKNOFEST, TÜBİTAK, MEB Robot ve FLL yarışmalarına hazırlanan lise takımları için sıfırdan mühendislik, sensör füzyonu ve IoT proje geliştirme ortamı.
        </p>
        <div className="mt-6">
          <Link
            href="/studyo?level=lise"
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
          >
            <Code2 className="h-4 w-4" />
            Lise C++ / Python Stüdyosunu Aç
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
            <Usb className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Web Serial ile Doğrudan Karta Yükleme</h2>
            <p className="mt-1 text-sm text-slate-600">
              ESP32 MicroPython REPL veya Arduino kartlarına tarayıcı üzerinden anında kod gönderin.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-fuchsia-100 text-fuchsia-600">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">TEKNOFEST & TÜBİTAK Şablonları</h2>
            <p className="mt-1 text-sm text-slate-600">
              Otonom çizgi izleyen, akıllı tarım ve IoT telemetri projeleri için hazır kod ve raporlama şablonları.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
