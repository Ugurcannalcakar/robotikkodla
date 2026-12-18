"use client";

import React from "react";
import { GoldStarSprite, RobotSprite } from "./GameSprites";

interface GameTokenProps {
  value: string;
  className?: string;
}

/**
 * Renders crisp, uniform custom vector SVG illustrations for common game tokens
 * instead of inconsistent raw OS emojis. Falls back gracefully for any unmapped token.
 */
export function GameToken({ value, className = "h-12 w-12" }: GameTokenProps) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!v) return null;

  switch (v) {
    case "🤖":
      return <RobotSprite className={className} />;
    case "⭐":
    case "🌟":
      return <GoldStarSprite className={className} />;

    case "🔴":
    case "🍎":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          {v === "🍎" ? (
            <>
              <path d="M32 18 C32 10 40 8 42 12 C40 16 35 18 32 18 Z" fill="#22c55e" />
              <line x1="32" y1="19" x2="32" y2="11" stroke="#78350f" strokeWidth="3" strokeLinecap="round" />
              <path d="M32 20 C22 16 12 24 14 38 C16 50 24 56 32 54 C40 56 48 50 50 38 C52 24 42 16 32 20 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="2.5" />
              <ellipse cx="23" cy="30" rx="3.5" ry="6" fill="#fca5a5" opacity="0.65" transform="rotate(-15 23 30)" />
            </>
          ) : (
            <>
              <circle cx="32" cy="32" r="24" fill="#ef4444" stroke="#b91c1c" strokeWidth="3" />
              <ellipse cx="24" cy="23" rx="6" ry="4" fill="#fca5a5" opacity="0.7" transform="rotate(-25 24 23)" />
            </>
          )}
        </svg>
      );

    case "🔵":
    case "🔷":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          {v === "🔷" ? (
            <>
              <polygon points="32,6 58,32 32,58 6,32" fill="#0284c7" stroke="#0369a1" strokeWidth="3" strokeLinejoin="round" />
              <polygon points="32,12 48,32 32,32 16,32" fill="#7dd3fc" opacity="0.5" />
            </>
          ) : (
            <>
              <circle cx="32" cy="32" r="24" fill="#0ea5e9" stroke="#0369a1" strokeWidth="3" />
              <ellipse cx="24" cy="23" rx="6" ry="4" fill="#bae6fd" opacity="0.75" transform="rotate(-25 24 23)" />
            </>
          )}
        </svg>
      );

    case "🟢":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <circle cx="32" cy="32" r="24" fill="#10b981" stroke="#047857" strokeWidth="3" />
          <ellipse cx="24" cy="23" rx="6" ry="4" fill="#a7f3d0" opacity="0.75" transform="rotate(-25 24 23)" />
        </svg>
      );

    case "🟡":
    case "☀️":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          {v === "☀️" ? (
            <>
              <g stroke="#f59e0b" strokeWidth="4" strokeLinecap="round">
                <line x1="32" y1="5" x2="32" y2="12" />
                <line x1="32" y1="52" x2="32" y2="59" />
                <line x1="5" y1="32" x2="12" y2="32" />
                <line x1="52" y1="32" x2="59" y2="32" />
                <line x1="13" y1="13" x2="18" y2="18" />
                <line x1="46" y1="46" x2="51" y2="51" />
                <line x1="51" y1="13" x2="46" y2="18" />
                <line x1="18" y1="46" x2="13" y2="51" />
              </g>
              <circle cx="32" cy="32" r="15" fill="#fbbf24" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="27" cy="27" r="4" fill="#fef3c7" opacity="0.7" />
            </>
          ) : (
            <>
              <circle cx="32" cy="32" r="24" fill="#fbbf24" stroke="#d97706" strokeWidth="3" />
              <ellipse cx="24" cy="23" rx="6" ry="4" fill="#fef3c7" opacity="0.8" transform="rotate(-25 24 23)" />
            </>
          )}
        </svg>
      );

    case "🟣":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <circle cx="32" cy="32" r="24" fill="#8b5cf6" stroke="#6d28d9" strokeWidth="3" />
          <ellipse cx="24" cy="23" rx="6" ry="4" fill="#ddd6fe" opacity="0.75" transform="rotate(-25 24 23)" />
        </svg>
      );

    case "🔺":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <polygon points="32,8 57,54 7,54" fill="#f97316" stroke="#c2410c" strokeWidth="3" strokeLinejoin="round" />
          <polygon points="32,16 44,40 20,40" fill="#fed7aa" opacity="0.45" />
        </svg>
      );

    case "🌙":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path
            d="M42 12 C28 14 20 26 22 40 C24 49 32 55 43 54 C30 58 14 48 12 33 C10 18 24 6 42 12 Z"
            fill="#fbbf24"
            stroke="#d97706"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "☁️":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path
            d="M18 46 H46 C52 46 56 42 56 36 C56 31 52 27 47 26 C46 18 39 13 31 14 C24 15 19 20 18 27 C12 28 8 32 8 37 C8 42 12 46 18 46 Z"
            fill="#e0f2fe"
            stroke="#38bdf8"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "🚀":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path d="M32 6 C42 14 46 26 44 40 L20 40 C18 26 22 14 32 6 Z" fill="#f8fafc" stroke="#0284c7" strokeWidth="2.5" />
          <path d="M20 32 L10 44 L20 42 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
          <path d="M44 32 L54 44 L44 42 Z" fill="#f97316" stroke="#c2410c" strokeWidth="2" />
          <circle cx="32" cy="24" r="6" fill="#38bdf8" stroke="#0369a1" strokeWidth="2" />
          <path d="M26 42 L32 56 L38 42 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        </svg>
      );

    case "🚗":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path d="M14 34 L20 20 H44 L50 34 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="8" y="32" width="48" height="14" rx="5" fill="#ef4444" stroke="#b91c1c" strokeWidth="2.5" />
          <circle cx="18" cy="48" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
          <circle cx="46" cy="48" r="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="2" />
        </svg>
      );

    case "💡":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path d="M32 8 C20 8 14 16 14 26 C14 33 19 37 22 42 H42 C45 37 50 33 50 26 C50 16 44 8 32 8 Z" fill="#fef08a" stroke="#eab308" strokeWidth="2.5" />
          <rect x="23" y="42" width="18" height="6" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <rect x="26" y="48" width="12" height="5" rx="2" fill="#64748b" />
        </svg>
      );

    case "🔋":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <rect x="24" y="8" width="16" height="6" rx="2" fill="#64748b" />
          <rect x="16" y="14" width="32" height="42" rx="6" fill="#10b981" stroke="#047857" strokeWidth="2.5" />
          <polygon points="34,22 24,36 32,36 30,48 40,33 32,33" fill="#fef08a" />
        </svg>
      );

    case "⚙️":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <circle cx="32" cy="32" r="18" fill="#64748b" stroke="#334155" strokeWidth="4" strokeDasharray="8 6" />
          <circle cx="32" cy="32" r="12" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="5" fill="#f8fafc" />
        </svg>
      );

    case "🌸":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <circle cx="32" cy="17" r="10" fill="#f472b6" />
          <circle cx="46" cy="27" r="10" fill="#f472b6" />
          <circle cx="41" cy="44" r="10" fill="#f472b6" />
          <circle cx="23" cy="44" r="10" fill="#f472b6" />
          <circle cx="18" cy="27" r="10" fill="#f472b6" />
          <circle cx="32" cy="32" r="9" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        </svg>
      );

    case "🌳":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <rect x="27" y="38" width="10" height="18" rx="3" fill="#92400e" />
          <circle cx="32" cy="24" r="16" fill="#22c55e" stroke="#15803d" strokeWidth="2.5" />
          <circle cx="22" cy="30" r="11" fill="#16a34a" />
          <circle cx="42" cy="30" r="11" fill="#16a34a" />
        </svg>
      );

    case "🎈":
      return (
        <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label={v}>
          <path d="M32 46 Q30 53 34 58" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="32" cy="26" rx="16" ry="20" fill="#f43f5e" stroke="#be123c" strokeWidth="2.5" />
          <ellipse cx="26" cy="19" rx="4" ry="7" fill="#fda4af" opacity="0.6" transform="rotate(-15 26 19)" />
        </svg>
      );

    default:
      return (
        <span className="inline-flex items-center justify-center leading-none select-none">
          {value}
        </span>
      );
  }
}
