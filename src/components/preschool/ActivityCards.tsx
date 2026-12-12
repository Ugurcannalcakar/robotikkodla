"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Play, Printer, Repeat } from "lucide-react";

const CARDS = [
  { label: "İleri Git", color: "bg-indigo-100 border-indigo-400 text-indigo-900", icon: ArrowUp },
  { label: "Geri Git", color: "bg-blue-100 border-blue-400 text-blue-900", icon: ArrowDown },
  { label: "Sola Dön", color: "bg-amber-100 border-amber-400 text-amber-900", icon: ArrowLeft },
  { label: "Sağa Dön", color: "bg-emerald-100 border-emerald-400 text-emerald-900", icon: ArrowRight },
  { label: "2x Tekrar", color: "bg-purple-100 border-purple-400 text-purple-900", icon: Repeat },
  { label: "BAŞLAT", color: "bg-rose-100 border-rose-400 text-rose-900", icon: Play },
];

export function ActivityCards() {
  return (
    <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h3 className="text-xl font-bold text-slate-900">Ekransız Sınıf & Ev Etkinlik Kartları</h3>
          <p className="text-sm text-slate-600">
            Kartları yazdırıp kesin; sınıf halısında veya yerde çocuklar birbirini &quot;robot&quot; gibi yönlendirsin.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
        >
          <Printer className="h-4 w-4" /> Kartları Yazdır / PDF
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`flex flex-col items-center justify-center rounded-2xl border-4 border-dashed p-8 text-center ${card.color}`}
            >
              <Icon className="h-14 w-14 mb-3" />
              <span className="text-lg font-extrabold tracking-wide">{card.label}</span>
              <span className="mt-1 text-[10px] font-semibold opacity-70">robotikkodla.com</span>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
        <strong>Öğretmen / Veli Önerisi:</strong> Yere bantla 4×4 kare çizip bir köşeye oyuncak, diğer köşeye yıldız koyun. Çocuk kartları yan yana dizsin ve başka bir çocuk (veya ebeveyn) o kartlara göre yürüsün!
      </div>
    </div>
  );
}
