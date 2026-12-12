"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, KeyRound, Lock, Package, Sparkles, Unlock } from "lucide-react";

export default function KitAktivasyonPage() {
  const [code, setCode] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim().toUpperCase() === "KODLA-2026") {
      setUnlocked(true);
      setError("");
    } else {
      setError("Geçersiz kod. Demo için KODLA-2026 kodunu deneyebilirsiniz.");
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="rounded-3xl bg-gradient-to-br from-indigo-50 to-cyan-50 border border-indigo-200 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm mb-4">
          <Package className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900">
          Donanım Kiti Aktivasyonu
        </h1>
        <p className="mt-3 text-base text-slate-600 max-w-xl mx-auto">
          robotikkodla.com kutulu Arduino / ESP32 setinizin içinden çıkan aktivasyon kodunu girerek adım adım interaktif dersleri ve simülasyonları açın.
        </p>

        <form onSubmit={handleActivate} className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
          <div className="relative flex-1">
            <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Örn: KODLA-2026"
              className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-sm font-mono uppercase focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            <Sparkles className="h-4 w-4" /> Aktive Et
          </button>
        </form>

        {error && <p className="mt-3 text-xs font-semibold text-rose-600">{error}</p>}
        {unlocked && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-100 px-4 py-2 text-sm font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> Başlangıç Robotik Kiti Aktive Edildi!
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {[
          { title: "Akıllı Ev & IoT Başlangıç Seti", level: "Ortaokul / Lise" },
          { title: "TEKNOFEST Otonom Araç Kiti", level: "Lise Yarışma" },
        ].map((kit) => (
          <div key={kit.title} className="rounded-2xl border border-slate-200 bg-white p-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-indigo-600">{kit.level}</span>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">{kit.title}</h2>
              {unlocked && (
                <Link href="/studyo" className="mt-2 inline-block text-xs font-bold text-emerald-700 hover:underline">
                  Stüdyoda Aç →
                </Link>
              )}
            </div>
            {unlocked ? (
              <Unlock className="h-6 w-6 text-emerald-600" />
            ) : (
              <Lock className="h-6 w-6 text-slate-400" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
