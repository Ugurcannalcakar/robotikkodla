import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ortaokul Dijital Laboratuvarı (Özel Önizleme)",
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

export default function PrivateOrtaokulLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
