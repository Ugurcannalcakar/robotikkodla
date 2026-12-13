import type { Metadata } from "next";
import { MakerStudio } from "@/components/MakerStudio";

export const metadata: Metadata = {
  title: "Üretim Köşesi • Kendi Piksel & Labirentini Yap",
  description:
    "Öğrenciler için 8x8 piksel sanat (0/1 kod & PNG) ve 5x5 kendi labirentini tasarla/oyna serbest üretim alanı.",
  alternates: { canonical: "/uretim-kosesi" },
};

export default function UretimKosesiPage() {
  return <MakerStudio />;
}
