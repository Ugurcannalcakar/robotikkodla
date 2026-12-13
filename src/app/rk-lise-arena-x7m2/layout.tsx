import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lise Mühendislik & AI Arenası (Özel Önizleme)",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function PrivateLiseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
