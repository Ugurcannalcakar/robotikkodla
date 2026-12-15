"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Megaphone } from "lucide-react";
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  loadSiteSettings,
} from "@/lib/platformStore";

const THEME_BANNER_MAP: Record<SiteSettings["primaryColor"], string> = {
  indigo: "bg-indigo-600",
  violet: "bg-violet-600",
  sky: "bg-sky-600",
  emerald: "bg-emerald-600",
  amber: "bg-amber-600",
  rose: "bg-rose-600",
};

export function SiteRuntimeEnhancer() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    const sync = () => {
      const s = loadSiteSettings();
      setSettings(s);
      if (s.seoTitle && pathname === "/") {
        document.title = s.seoTitle;
      }
      if (s.seoDescription) {
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute("content", s.seoDescription);
      }
    };
    sync();
    window.addEventListener("rk-site-settings-changed", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("rk-site-settings-changed", sync);
      window.removeEventListener("storage", sync);
    };
  }, [pathname]);

  useEffect(() => {
    if (!pathname) return;
    fetch("/api/rk-analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname }),
    }).catch(() => {
      // ignore offline/network errors
    });
  }, [pathname]);

  if (!settings.announcementEnabled || !settings.announcementText.trim()) {
    return null;
  }

  return (
    <div
      className={`${
        THEME_BANNER_MAP[settings.primaryColor] ?? "bg-indigo-600"
      } text-white px-4 py-2 text-center text-xs sm:text-sm font-bold flex items-center justify-center gap-2 print:hidden`}
    >
      <Megaphone className="h-4 w-4 shrink-0" />
      <span>{settings.announcementText}</span>
    </div>
  );
}
