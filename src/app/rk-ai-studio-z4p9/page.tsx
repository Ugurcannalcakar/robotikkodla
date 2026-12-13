import type { Metadata } from "next";
import { AiVisionStudio } from "@/components/AiVisionStudio";

export const metadata: Metadata = {
  title: "Yapay Zekâ Eğitim Stüdyosu (Önizleme) | robotikkodla.com",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PrivateAiStudioPreviewPage() {
  return <AiVisionStudio />;
}
