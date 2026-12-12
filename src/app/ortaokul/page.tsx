import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Blocks, Bot, Bug, Cpu, Gauge, Zap } from "lucide-react";

export const metadata: Metadata = {
  title: "Ortaokul Uygulama Merkezi (10–14 Yaş)",
  description:
    "10-14 yaş ortaokul öğrencileri için Elektronik Laboratuvarı, Robotik Simülatör, Sensör Akademisi, Mantık Devreleri ve Hata Avcısı modülleri.",
  alternates: { canonical: "/ortaokul" },
};

const MODULES = [
  {
    code: "01",
    title: "Elektronik Laboratuvarı",
    badge: "İlk geliştirme adayı • Aktif",
    badgeColor: "bg-emerald-100 text-emerald-800",
    desc: "Öğrenci devre elemanlarını sürükleyerek devre kurar, bağlantı yapar ve simülasyonu çalıştırır. İçerik: LED, direnç, buton, potansiyometre, buzzer, servo, sensörler.",
    icon: Cpu,
    iconBg: "from-indigo-500 to-blue-600",
    href: "/studyo",
    cta: "Laboratuvarı Aç",
  },
  {
    code: "02",
    title: "Robotik Simülatör",
    badge: "Planlandı",
    badgeColor: "bg-amber-100 text-amber-800",
    desc: "Sanal robotla görevler tamamlanır. Çizgi izleme, engelden kaçma ve hedef bulma gibi etkinlikler bulunur.",
    icon: Bot,
    iconBg: "from-emerald-500 to-teal-600",
    href: "/ilkokul",
    cta: "Blok Görevlerini Dene",
  },
  {
    code: "03",
    title: "Sensör Akademisi",
    badge: "Stüdyo ile Hazır",
    badgeColor: "bg-cyan-100 text-cyan-800",
    desc: "Sensörlerin çalışma prensipleri interaktif deneylerle anlatılır. Öğrenci ultrasonik, sıcaklık ve ışık ölçümü yapar, sonuçları karşılaştırır.",
    icon: Gauge,
    iconBg: "from-cyan-500 to-sky-600",
    href: "/studyo",
    cta: "Sensör Deneyi Yap",
  },
  {
    code: "04",
    title: "Mantık Devreleri",
    badge: "Aktif Alıştırma",
    badgeColor: "bg-purple-100 text-purple-800",
    desc: "Öğrenci AND, OR, NOT ve XOR kapılarıyla sistemler oluşturur. Mantıksal düşünme becerisi geliştirilir.",
    icon: Zap,
    iconBg: "from-purple-500 to-fuchsia-600",
    href: "/ilkokul",
    cta: "Mantık Kapılarını Aç",
  },
  {
    code: "05",
    title: "Hata Avcısı",
    badge: "Aktif Alıştırma",
    badgeColor: "bg-rose-100 text-rose-800",
    desc: "Hatalı kodları, algoritmaları ve elektronik devreleri inceleyip problemi bulur ve düzeltir.",
    icon: Bug,
    iconBg: "from-rose-500 to-orange-500",
    href: "/ilkokul",
    cta: "Hata Avına Başla",
  },
];

export default function OrtaokulPage() {
  return (
    <div className="mx-auto max-w-5xl px-3 py-8 sm:px-6 sm:py-12 space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 p-6 sm:p-10">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-800 mb-3">
          <Blocks className="h-3.5 w-3.5" />
          10–14 Yaş • Ortaokul (5–8. Sınıf)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Ortaokul Uygulama Merkezi
        </h1>
        <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
          Elektronik devreler, robotik simülasyon, sensör deneyleri, mantık kapıları ve hata ayıklama modülleriyle uygulamalı öğrenme.
        </p>
      </div>

      <div className="space-y-4">
        {MODULES.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.code}
              className="flex flex-col sm:flex-row items-start gap-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
            >
              <div
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${m.iconBg} text-white shadow-sm`}
              >
                <Icon className="h-10 w-10" />
              </div>

              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {m.code}. {m.title}
                  </h2>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${m.badgeColor}`}>
                    {m.badge}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{m.desc}</p>
                <Link
                  href={m.href}
                  className="inline-flex items-center gap-1.5 pt-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                  {m.cta} <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
