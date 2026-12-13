import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="text-sm text-slate-500">
              Okul öncesi ve ilkokul öğrencileri için tamamen ücretsiz, oyunlaştırılmış robotik kodlama ve algoritma platformu.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Eğitim Kademeleri</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/okul-oncesi" className="hover:text-indigo-600">Okul Öncesi (4–6 Yaş)</Link></li>
              <li><Link href="/ilkokul" className="hover:text-indigo-600">İlkokul (7–10 Yaş)</Link></li>
              <li><Link href="/ortaokul" className="hover:text-indigo-600">Ortaokul (10–14 Yaş)</Link></li>
              <li><Link href="/lise" className="hover:text-indigo-600">Lise (14–18 Yaş)</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/ogretmen-paneli" className="hover:text-indigo-600">Öğretmen & Öğrenci Paneli</Link></li>
              <li><Link href="/sitemap.xml" className="hover:text-indigo-600">Site Haritası</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 robotikkodla.com. Tüm hakları saklıdır.</p>
          <p>Ücretsiz test sürümü • Türkiye&apos;nin robotik kodlama platformu.</p>
        </div>
      </div>
    </footer>
  );
}
