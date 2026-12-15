import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SiteRuntimeEnhancer } from "@/components/SiteRuntimeEnhancer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://robotikkodla.com"),
  title: {
    default: "robotikkodla.com | Okul Öncesinden Liseye Robotik Kodlama Platformu",
    template: "%s | robotikkodla.com",
  },
  description:
    "Okul öncesi (4-6 yaş), ilkokul (7-10 yaş), ortaokul (10-14 yaş) ve lise (14-18 yaş) öğrencileri için kurulumsuz tarayıcı tabanlı robotik kodlama, Arduino/ESP32 simülatörü ve öğretmen takip paneli.",
  keywords: [
    "robotik kodlama",
    "okul öncesi kodlama",
    "ilkokul robotik kodlama",
    "ortaokul blok kodlama",
    "lise arduino python",
    "tarayıcıdan arduino programlama",
    "TEKNOFEST robotik hazırlık",
    "robotikkodla",
  ],
  authors: [{ name: "robotikkodla.com" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "tr_TR",
    url: "https://robotikkodla.com",
    siteName: "robotikkodla.com",
    title: "robotikkodla.com | K-12 Robotik Kodlama & Algoritma Platformu",
    description:
      "Kurulum gerektirmeden tarayıcı üzerinden blok kodlama, Arduino C++, MicroPython ve sanal devre simülasyonu. Okullar ve veliler için tam kapsamlı K-12 çözümü.",
  },
  twitter: {
    card: "summary_large_image",
    title: "robotikkodla.com | K-12 Robotik Kodlama Platformu",
    description:
      "4 yaştan 18 yaşa kadar kademeli robotik kodlama, tarayıcı simülatörü ve TEKNOFEST/TÜBİTAK hazırlık.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: "robotikkodla.com",
  url: "https://robotikkodla.com",
  description:
    "Okul öncesinden liseye (4-18 yaş) tarayıcı tabanlı robotik kodlama, algoritma ve donanım simülasyonu eğitim platformu.",
  educationalLevel: [
    "Okul Öncesi (4-6 Yaş)",
    "İlkokul (7-10 Yaş)",
    "Ortaokul (10-14 Yaş)",
    "Lise (14-18 Yaş)",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <SiteRuntimeEnhancer />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
