import type { Metadata } from "next";
import { OrtaokulLabHub } from "@/components/OrtaokulLabHub";

export const metadata: Metadata = {
  title: "Ortaokul Dijital Laboratuvarı (10–14 Yaş)",
  description:
    "10-14 yaş ortaokul öğrencileri için MEB yıllık müfredatına uyumlu Sensör Akademisi, Mantık Devreleri, Hata Avcısı, Robotik Simülatör, Elektronik Lab (Ohm Kanunu) ve Algoritma Arenası.",
  alternates: { canonical: "/ortaokul" },
};

export default function OrtaokulPage() {
  return <OrtaokulLabHub />;
}
