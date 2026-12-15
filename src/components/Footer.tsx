"use client";

import Link from "next/link";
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
    <footer className="border-t border-slate-200 bg-slate-50 text-slate-600 print:hidden">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <BrandLogo size="sm" />
            <p className="text-sm text-slate-500">
              {settings.footerDescription}
            </p>
            {(settings.footerContactEmail || settings.footerContactPhone) && (
              <div className="text-xs text-slate-500 space-y-1 pt-1">
                {settings.footerContactEmail && (
                  <div>E-posta: {settings.footerContactEmail}</div>
                )}
                {settings.footerContactPhone && (
                  <div>Telefon: {settings.footerContactPhone}</div>
                )}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Eğitim Kademeleri
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/okul-oncesi" className="hover:text-indigo-600">
                  Okul Öncesi (4–6 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/ilkokul" className="hover:text-indigo-600">
                  İlkokul (7–10 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/ortaokul" className="hover:text-indigo-600">
                  Ortaokul (10–14 Yaş)
                </Link>
              </li>
              <li>
                <Link href="/lise" className="hover:text-indigo-600">
                  Lise (14–18 Yaş)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/ogretmen-paneli" className="hover:text-indigo-600">
                  Öğretmen &amp; Öğrenci Paneli
                </Link>
              </li>
              <li>
                <Link href="/sitemap.xml" className="hover:text-indigo-600">
                  Site Haritası
                </Link>
              </li>
              {settings.footerInstagram && (
                <li>
                  <a
                    href={settings.footerInstagram}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-indigo-600"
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
                    className="hover:text-indigo-600"
                  >
                    YouTube
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>{settings.footerCopyright}</p>
          <p>{settings.footerRightNote}</p>
        </div>
      </div>
    </footer>
  );
}
