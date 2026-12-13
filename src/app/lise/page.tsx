import type { Metadata } from "next";
import { LiseArenaHub } from "@/components/LiseArenaHub";

export const metadata: Metadata = {
  title: "Lise Mühendislik & Proje Merkezi (14–18 Yaş)",
  description:
    "14-18 yaş lise öğrencileri için 35 haftalık Python/C++, Yapay Zekâ (Perceptron), Siber Güvenlik, Arduino/ESP32, Veri Bilimi, Web Geliştirme ve Git eğitimleri.",
  alternates: { canonical: "/lise" },
};

export default function LisePage() {
  return <LiseArenaHub />;
}
