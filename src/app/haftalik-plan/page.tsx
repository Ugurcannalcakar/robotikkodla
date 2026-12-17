import type { Metadata } from "next";
import { WeeklyPlanBeta } from "@/components/WeeklyPlanBeta";

export const metadata: Metadata = {
  title: "Haftalık Kodlama Ligi",
  description:
    "Her hafta açılan yeni görevlerle canlı puan yarışı, geçmiş haftalarda antrenman modu ve kademeli robotik kodlama ligi.",
  alternates: { canonical: "/haftalik-plan" },
};

export default function HaftalikPlanPage() {
  return (
    <div className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-10">
      <WeeklyPlanBeta />
    </div>
  );
}
