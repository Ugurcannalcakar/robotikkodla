import type { Metadata } from "next";
import { TeacherPortal } from "@/components/TeacherPortal";

export const metadata: Metadata = {
  title: "Öğretmen & Öğrenci Paneli",
  description:
    "Öğretmenler için sınıf oluşturma, öğrenci kullanıcı adı/şifre tanımlama ve canlı ilerleme takibi.",
  alternates: { canonical: "/ogretmen-paneli" },
};

export default function OgretmenPaneliPage() {
  return (
    <div className="mx-auto max-w-6xl px-3 py-8 sm:px-6 sm:py-12 space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Öğretmen & Öğrenci Paneli</h1>
        <p className="mt-1 text-sm text-slate-600">
          Kayıt olun, sınıfınıza öğrencilerinizi kullanıcı adı ve şifreyle ekleyin.
        </p>
      </div>
      <TeacherPortal />
    </div>
  );
}
