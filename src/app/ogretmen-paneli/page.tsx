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
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 sm:py-10">
      <TeacherPortal />
    </div>
  );
}
