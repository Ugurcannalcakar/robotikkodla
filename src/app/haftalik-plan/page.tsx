import type { Metadata } from "next";
import { WeeklyPlanBeta } from "@/components/WeeklyPlanBeta";

export const metadata: Metadata = {
  title: "Haftalık Karma Plan (Beta Test)",
  description:
    "Otomatik oyun motoru ile üretilen, kolaydan zora giden 12 haftalık robotik kodlama ve algoritma planı (Beta).",
  robots: { index: false, follow: false },
};

export default function HaftalikPlanPage() {
  return (
    <div className="mx-auto max-w-5xl px-3 py-6 sm:px-6 sm:py-10">
      <WeeklyPlanBeta />
    </div>
  );
}
