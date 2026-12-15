"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_SITE_SETTINGS, loadSiteSettings } from "@/lib/platformStore";

interface BrandLogoProps {
  size?: "sm" | "md";
}

export function BrandLogo({ size = "md" }: BrandLogoProps) {
  const svgSize = size === "sm" ? "h-9 w-9" : "h-11 w-11";
  const textSize = size === "sm" ? "text-base" : "text-lg sm:text-xl";
  const [customLogo, setCustomLogo] = useState("");
  const [siteName, setSiteName] = useState(DEFAULT_SITE_SETTINGS.siteName);

  useEffect(() => {
    const sync = () => {
      const s = loadSiteSettings();
      setCustomLogo(s.customLogoUrl);
      setSiteName(s.siteName || DEFAULT_SITE_SETTINGS.siteName);
    };
    sync();
    window.addEventListener("rk-site-settings-changed", sync);
    return () => window.removeEventListener("rk-site-settings-changed", sync);
  }, []);

  return (
    <Link href="/" className="group inline-flex items-center gap-2 shrink-0">
      {customLogo ? (
        <img
          src={customLogo}
          alt={siteName}
          className={`${svgSize} rounded-xl object-contain shrink-0`}
        />
      ) : (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${svgSize} shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        {/* Antenna base & stem */}
        <path d="M25.5 22c1-2.5 3.5-3.8 6.5-3.8s5.5 1.3 6.5 3.8H25.5z" fill="#0284C7" />
        <rect x="30.2" y="13" width="3.6" height="7" rx="1.8" fill="#0EA5E9" />
        {/* Sunny yellow star */}
        <path
          d="M32 3.5l2.8 5.6 6.2.9-4.5 4.3 1.1 6.1L32 17.5l-5.6 2.9 1.1-6.1-4.5-4.3 6.2-.9L32 3.5z"
          fill="#FACC15"
          stroke="#F59E0B"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        {/* Coral-orange headphones */}
        <rect x="4" y="31" width="9" height="16" rx="4.5" fill="#F97316" />
        <rect x="6" y="33.5" width="3" height="6" rx="1.5" fill="#FDBA74" />
        <rect x="51" y="31" width="9" height="16" rx="4.5" fill="#F97316" />
        <rect x="55" y="33.5" width="3" height="6" rx="1.5" fill="#FDBA74" />
        {/* Neck */}
        <rect x="23" y="54" width="18" height="5" rx="2.5" fill="#0284C7" />
        {/* Sky blue rounded head */}
        <rect x="10" y="21" width="44" height="35" rx="14" fill="#0EA5E9" />
        <path d="M16 25.5c3-2 7-2.5 11-2.5" stroke="#7DD3FC" strokeWidth="2.4" strokeLinecap="round" />
        {/* White face screen */}
        <rect x="15.5" y="27" width="33" height="23" rx="9.5" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.5" />
        {/* Sparkling happy eyes */}
        <path d="M20.5 36.2a4.4 4.4 0 0 1 8.4 0" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24.8" cy="38.2" r="3.4" fill="#0F172A" />
        <circle cx="23.6" cy="36.9" r="1.2" fill="#FFFFFF" />
        <circle cx="26.1" cy="39.4" r="0.8" fill="#10B981" />

        <path d="M35.1 36.2a4.4 4.4 0 0 1 8.4 0" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
        <circle cx="39.2" cy="38.2" r="3.4" fill="#0F172A" />
        <circle cx="38" cy="36.9" r="1.2" fill="#FFFFFF" />
        <circle cx="40.5" cy="39.4" r="0.8" fill="#38BDF8" />
        {/* Warm smile */}
        <path d="M27.2 44.3c1.6 2.3 8 2.3 9.6 0" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
        {/* Mint status LED */}
        <circle cx="46.5" cy="52" r="1.5" fill="#10B981" />
      </svg>
      )}

      {siteName === "robotikkodla.com" ? (
        <span className={`${textSize} font-extrabold tracking-tight text-slate-900 leading-none`}>
          robotik
          <span className="bg-gradient-to-r from-sky-500 via-orange-500 to-amber-500 bg-clip-text text-transparent">
            kodla
          </span>
          <span className="text-slate-400 font-semibold text-xs sm:text-sm">.com</span>
        </span>
      ) : (
        <span className={`${textSize} font-extrabold tracking-tight text-slate-900 leading-none`}>
          {siteName}
        </span>
      )}
    </Link>
  );
}
