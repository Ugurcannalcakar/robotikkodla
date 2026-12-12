"use client";

import { useEffect, useState } from "react";
import { Coins, GraduationCap, ShieldCheck, Users } from "lucide-react";
import { PlatformData, loadPlatformData, savePlatformData } from "@/lib/platformStore";

export default function AdminPage() {
  const [data, setData] = useState<PlatformData>({ teachers: [], students: [] });

  useEffect(() => {
    setData(loadPlatformData());
  }, []);

  const addCredits = (teacherId: string, amount: number) => {
    const next: PlatformData = {
      ...data,
      teachers: data.teachers.map((t) =>
        t.id === teacherId ? { ...t, credits: t.credits + amount } : t
      ),
    };
    setData(next);
    savePlatformData(next);
  };

  const totalCredits = data.teachers.reduce((sum, t) => sum + t.credits, 0);

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6 sm:py-12 space-y-8">
      <div className="rounded-3xl bg-slate-900 p-6 sm:p-8 text-white">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300 mb-2">
          <ShieldCheck className="h-4 w-4" />
          Site Geneli Yönetim Paneli (Admin)
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold">robotikkodla.com Kontrol Merkezi</h1>
        <p className="mt-1 text-sm text-slate-300">
          Kayıtlı öğretmenleri, öğrencileri ve kredi bakiyelerini tek ekrandan yönetin. (Canlı sürümde Supabase Auth ile korunacaktır.)
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Kayıtlı Öğretmen</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-indigo-600" /> {data.teachers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Kayıtlı Öğrenci</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-1 flex items-center gap-2">
            <Users className="h-6 w-6 text-emerald-600" /> {data.students.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Toplam Kredi</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1 flex items-center gap-2">
            <Coins className="h-6 w-6" /> {totalCredits}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold text-slate-500">Aktif Oyun / Görev</p>
          <p className="text-3xl font-extrabold text-indigo-600 mt-1">525+</p>
        </div>
      </div>

      {/* Teachers & Credit Assignment */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Öğretmenler & Kredi Atama</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Öğretmen</th>
                <th className="px-5 py-3">Okul</th>
                <th className="px-5 py-3">E-posta</th>
                <th className="px-5 py-3">Kredi</th>
                <th className="px-5 py-3">Kredi Ata</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.teachers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-slate-900">{t.name}</td>
                  <td className="px-5 py-3 text-slate-600">{t.school}</td>
                  <td className="px-5 py-3 text-slate-600">{t.email}</td>
                  <td className="px-5 py-3 font-extrabold text-amber-600">{t.credits}</td>
                  <td className="px-5 py-3 flex gap-1.5">
                    <button onClick={() => addCredits(t.id, 50)} className="rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-200">
                      +50
                    </button>
                    <button onClick={() => addCredits(t.id, 100)} className="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-800 hover:bg-indigo-200">
                      +100
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* All Students */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-slate-900">Tüm Kayıtlı Öğrenciler</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 text-[11px] uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Öğrenci</th>
                <th className="px-5 py-3">Kademe / Sınıf</th>
                <th className="px-5 py-3">Kullanıcı Adı</th>
                <th className="px-5 py-3">Yıldız</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data.students.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-bold text-slate-900">{s.name}</td>
                  <td className="px-5 py-3 text-slate-600">{s.level} • {s.className}</td>
                  <td className="px-5 py-3 font-mono text-indigo-700">{s.username}</td>
                  <td className="px-5 py-3 font-bold text-amber-600">⭐ {s.stars}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
