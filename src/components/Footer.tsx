"use client";

import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  loadSiteSettings,
} from "@/lib/platformStore";

export function Footer() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const sync = () => setSettings(loadSiteSettings());
    sync();
    window.addEventListener("rk-site-settings-changed", sync);
    return () => window.removeEventListener("rk-site-settings-changed", sync);
  }, []);

  return (
    <footer className="border-t border-slate-200 bg-slate-50/80 text-slate-600 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand summary */}
          <div className="lg:col-span-4 space-y-3.5">
            <BrandLogo size="sm" />
            <p className="max-w-sm text-sm leading-relaxed text-slate-600">
              {settings.footerDescription}
            </p>
            <p className="text-xs text-slate-500">
              Kurulum gerektirmeyen, okul öncesinden liseye Türkçe K–12 robotik kodlama ve algoritma eğitimi.
            </p>
            {(settings.footerContactEmail || settings.footerContactPhone) && (
              <div className="space-y-1.5 pt-2 text-xs text-slate-600">
                {settings.footerContactEmail && (
                  <a
                    href={`mailto:${settings.footerContactEmail}`}
                    className="flex items-center gap-2 hover:text-slate-900 transition-colors"
                  >
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span>{settings.footerContactEmail}</span>
                  </a>
                )}
                {settings.footerContactPhone && (
                  <a
                    href={`tel:${settings.footerContactPhone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-2 hover:text-slate-900 transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{settings.footerContactPhone}</span>
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Education levels */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3.5">
              Eğitim Kademeleri
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/okul-oncesi" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Okul Öncesi (4–6 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/ilkokul" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  İlkokul (7–10 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/ortaokul" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Ortaokul (10–14 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/lise" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Lise (14–18 Yaş)
                </Link>
              </li>
            </ul>
          </div>

          {/* Platform & tools */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3.5">
              Platform ve Araçlar
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/haftalik-plan" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Haftalık Kodlama Ligi
                </Link>
              </li>
              <li>
                <Link href="/ogretmen-paneli" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Öğretmen &amp; Öğrenci Paneli
                </Link>
              </li>
              <li>
                <Link href="/profil" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Öğrenci Profili ve Karne
                </Link>
              </li>
              <li>
                <Link href="/studyo" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Devre ve Blok Stüdyosu
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick links & social */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900 mb-3.5">
              Rehber
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#nasil-calisir" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Nasıl Çalışır?
                </Link>
              </li>
              <li>
                <Link href="/#veli-ogretmen" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Veli ve Öğretmenler
                </Link>
              </li>
              <li>
                <Link href="/#sss" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Sıkça Sorulan Sorular
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="text-slate-600 hover:text-[#0f2942] transition-colors">
                  Site Haritası
                </Link>
              </li>
              {settings.footerInstagram && (
                <li>
                  <a
                    href={settings.footerInstagram}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-600 hover:text-[#0f2942] transition-colors"
                  >
                    Instagram
                  </a>
                </li>
              )}
              {settings.footerYoutube && (
                <li>
                  <a
                    href={settings.footerYoutube}
                    target="_blank"
                    rel="noreferrer"
                    className="text-slate-600 hover:text-[#0f2942] transition-colors"
                  >
                    YouTube
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200/90 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 gap-3">
          <p>{settings.footerCopyright}</p>
          <p>{settings.footerRightNote}</p>
        </div>
      </div>
    </footer>
  );
}
