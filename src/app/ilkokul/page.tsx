import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bot, CheckCircle2, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "İlkokul Robotik Kodlama (7–10 Yaş)",
  description:
    "7-10 yaş ilkokul öğrencileri için hikayeleştirilmiş görsel blok kodlama, temel sensör mantığı ve oyunlaştırılmış algoritma görevleri.",
  alternates: { canonical: "/ilkokul" },
};

const modules = [
  {
    title: "1. Hikayeleştirilmiş Blok Kodlama",
    desc: "Sürükle-bırak bloklarla robot karakteri engellerden geçir, yıldızları topla.",
    badge: "Algoritma Temelleri",
  },
  {
    title: "2. Koşullar (Eğer-İse) ve Döngüler",
    desc: "Günlük hayattan örneklerle karar verme ve tekrar eden işlemleri kısaltma.",
    badge: "Mantıksal Düşünme",
  },
  {
    title: "3. İlk Elektronik: LED & Buzzer",
    desc: "Trafik lambası ve melodili alarm projeleriyle temel devre mantığına giriş.",
    badge: "Temel Donanım",
  },
];

export default function IlkokulPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 p-8 sm:p-12">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 mb-4">
          <Bot className="h-3.5 w-3.5" />
          7–10 Yaş • İlkokul (1–4. Sınıf)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          İlkokul İçin Görsel Blok Kodlama ve Robotik
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-600">
          Okuma-yazma ile birlikte renkli blokları birleştirerek kendi hikayelerini ve basit robotik sistemlerini kodlayan öğrenciler için oyunlaştırılmış müfredat.
        </p>
        <div className="mt-6">
          <Link
            href="/studyo?level=ilkokul"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Sparkles className="h-4 w-4" />
            İlkokul Stüdyosunu Aç
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {modules.map((mod) => (
          <div key={mod.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 mb-3">
              {mod.badge}
            </span>
            <h2 className="text-lg font-bold text-slate-900">{mod.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{mod.desc}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Rozet & Puan Destekli
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
