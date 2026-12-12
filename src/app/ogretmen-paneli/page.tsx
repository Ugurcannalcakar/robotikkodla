import type { Metadata } from "next";
import { CheckCircle2, Clock, GraduationCap, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Öğretmen & Okul Yönetim Paneli",
  description:
    "Okullar ve kolejler için sınıf kodu oluşturma, canlı öğrenci ilerleme matrisi, ödev atama ve dönem sonu gelişim karnesi.",
  alternates: { canonical: "/ogretmen-paneli" },
};

const students = [
  { name: "Elif Yılmaz", level: "Okul Öncesi (4–6)", progress: "8/8 Görev", status: "Tamamladı" },
  { name: "Kerem Demir", level: "İlkokul (7–10)", progress: "6/8 Görev", status: "Devam Ediyor" },
  { name: "Zeynep Kaya", level: "Ortaokul (10–14)", progress: "5/8 Görev", status: "Devam Ediyor" },
  { name: "Ahmet Şahin", level: "Lise (14–18)", progress: "TEKNOFEST Şablonu", status: "Tamamladı" },
];

export default function OgretmenPaneliPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-slate-900 p-8 text-white">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/20 px-3 py-1 text-xs font-semibold text-indigo-300 mb-3">
            <GraduationCap className="h-4 w-4" />
            B2B Okul & Öğretmen SaaS Paneli
          </div>
          <h1 className="text-2xl font-bold sm:text-3xl">
            Canlı Sınıf Takip ve İlerleme Matrisi
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Öğrencilerinizi sınıf koduyla tek tıkla ekleyin, hangi derste takıldıklarını anlık görün.
          </p>
        </div>

        <div className="rounded-2xl bg-slate-800 border border-slate-700 px-6 py-4 text-center">
          <p className="text-xs text-slate-400">Aktif Sınıf Kodu</p>
          <p className="text-xl font-mono font-bold text-cyan-400 tracking-wider mt-1">
            ROBOT-7A-2026
          </p>
        </div>
      </div>

      {/* Student Matrix */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600" />
            Öğrenci İlerleme Durumu
          </h2>
          <span className="text-xs font-medium text-slate-500">4 Aktif Öğrenci (Demo)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Öğrenci</th>
                <th className="px-6 py-3">Kademe</th>
                <th className="px-6 py-3">İlerleme</th>
                <th className="px-6 py-3">Durum</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {students.map((s) => (
                <tr key={s.name} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-900">{s.name}</td>
                  <td className="px-6 py-4 text-slate-600">{s.level}</td>
                  <td className="px-6 py-4 font-medium text-indigo-600">{s.progress}</td>
                  <td className="px-6 py-4">
                    {s.status === "Tamamladı" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Tamamladı
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        <Clock className="h-3.5 w-3.5" /> Devam Ediyor
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
