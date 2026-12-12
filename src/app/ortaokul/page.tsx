import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Blocks, CheckCircle2, Cpu } from "lucide-react";

export const metadata: Metadata = {
  title: "Ortaokul Robotik Kodlama (10–14 Yaş)",
  description:
    "10-14 yaş ortaokul öğrencileri için bloktan metne geçiş, canlı C++/Python önizleme, tarayıcı devre simülatörü ve Arduino/ESP32 projeleri.",
  alternates: { canonical: "/ortaokul" },
};

export default function OrtaokulPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 p-8 sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 mb-4">
          <Blocks className="h-3.5 w-3.5" />
          10–14 Yaş • Ortaokul (5–8. Sınıf)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Bloktan Metne Geçiş ve Sanal Devre Simülasyonu
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Öğrenciler bloklarla kodlarken sağ panelde gerçek Arduino C++ veya MicroPython karşılığını anlık görür, fiziksel kart olmadan tarayıcıda devrelerini test eder.
        </p>
        <div className="mt-6">
          <Link
            href="/studyo?level=ortaokul"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <Cpu className="h-4 w-4" />
            Ortaokul Stüdyosunu Aç
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {[
          {
            title: "Canlı Kod Önizleme",
            desc: "Her blok değişikliğinde C++ ve Python kodunun nasıl oluştuğunu anında görün.",
          },
          {
            title: "Sanal Devre Simülatörü",
            desc: "LED, buton, ultrasonik mesafe sensörü ve servo motoru tarayıcıda çalıştırın.",
          },
          {
            title: "Arduino & ESP32 Başlangıç",
            desc: "Web Serial API ile USB üzerinden tek tıkla gerçek karta kod yükleyin.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{item.desc}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-indigo-700">
              <CheckCircle2 className="h-4 w-4" /> Kurulum Gerektirmez
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
