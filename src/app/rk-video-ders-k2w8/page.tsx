import type { Metadata } from "next";
import { InteractiveLessonPlayer } from "@/components/InteractiveLessonPlayer";

export const metadata: Metadata = {
  title: "İnteraktif Video Dersler (Önizleme) | robotikkodla.com",
  robots: {
    index: false,
    follow: false,
  },
};

export default function HiddenVideoLessonPreviewPage() {
  return <InteractiveLessonPlayer />;
}
