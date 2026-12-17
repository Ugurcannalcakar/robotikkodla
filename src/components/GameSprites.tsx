"use client";

import React from "react";

interface RobotSpriteProps {
  /** 0: right, 1: down, 2: left, 3: up (optional directional indicator) */
  heading?: 0 | 1 | 2 | 3;
  mood?: "normal" | "happy" | "dizzy";
  className?: string;
}

/**
 * Custom vector SVG robot mascot matching robotikkodla.com brand identity.
 * Replaces generic system emojis on game boards.
 */
export function RobotSprite({
  heading,
  mood = "normal",
  className = "h-12 w-12",
}: RobotSpriteProps) {
  const rotation =
    heading === 0 ? 0 : heading === 1 ? 90 : heading === 2 ? 180 : heading === 3 ? -90 : null;

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {/* Directional pointer indicator when heading is specified */}
      {rotation !== null && (
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] transition-transform duration-200"
          style={{ transform: `rotate(${rotation}deg)` }}
          aria-hidden="true"
        >
          <polygon points="62,32 52,25 52,39" fill="#f97316" stroke="#ffffff" strokeWidth="2" />
        </svg>
      )}

      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-sm" aria-label="Robot">
        {/* Star Antenna */}
        <line x1="32" y1="15" x2="32" y2="9" stroke="#0284c7" strokeWidth="3" strokeLinecap="round" />
        <polygon
          points="32,2 34.4,6.8 39.6,7.5 35.8,11.1 36.7,16.2 32,13.7 27.3,16.2 28.2,11.1 24.4,7.5 29.6,6.8"
          fill="#fbbf24"
          stroke="#d97706"
          strokeWidth="1.2"
        />

        {/* Orange Earpieces */}
        <rect x="6" y="25" width="7" height="16" rx="3.5" fill="#f97316" stroke="#c2410c" strokeWidth="1.5" />
        <rect x="51" y="25" width="7" height="16" rx="3.5" fill="#f97316" stroke="#c2410c" strokeWidth="1.5" />

        {/* Head Shell */}
        <rect x="12" y="15" width="40" height="34" rx="14" fill="#ffffff" stroke="#0284c7" strokeWidth="3" />

        {/* Visor Screen */}
        <rect x="17" y="21" width="30" height="20" rx="8" fill="#0f172a" />

        {/* Eyes based on mood */}
        {mood === "dizzy" ? (
          <g stroke="#fb7185" strokeWidth="2.6" strokeLinecap="round">
            <line x1="22" y1="27" x2="28" y2="33" />
            <line x1="28" y1="27" x2="22" y2="33" />
            <line x1="36" y1="27" x2="42" y2="33" />
            <line x1="42" y1="27" x2="36" y2="33" />
          </g>
        ) : mood === "happy" ? (
          <g fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round">
            <path d="M22 32 Q25 26 28 32" />
            <path d="M36 32 Q39 26 42 32" />
            <path d="M28 36 Q32 40 36 36" stroke="#34d399" strokeWidth="2.4" />
          </g>
        ) : (
          <g>
            <path d="M22 32 Q25 27 28 32" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
            <path d="M36 32 Q39 27 42 32" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
            <circle cx="25" cy="36" r="1.4" fill="#38bdf8" opacity="0.6" />
            <circle cx="39" cy="36" r="1.4" fill="#38bdf8" opacity="0.6" />
          </g>
        )}

        {/* Base / Wheels */}
        <rect x="20" y="50" width="24" height="8" rx="4" fill="#0284c7" />
        <circle cx="24" cy="56" r="3.5" fill="#1e293b" />
        <circle cx="40" cy="56" r="3.5" fill="#1e293b" />
      </svg>
    </div>
  );
}

/** 3D-shaded obstacle block / stone wall */
export function WallSprite({ className = "h-full w-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-label="Engel">
      <rect x="4" y="6" width="56" height="52" rx="12" fill="#334155" />
      <rect x="4" y="4" width="56" height="46" rx="12" fill="#475569" />
      {/* Brick lines */}
      <line x1="6" y1="20" x2="58" y2="20" stroke="#334155" strokeWidth="2.5" />
      <line x1="6" y1="35" x2="58" y2="35" stroke="#334155" strokeWidth="2.5" />
      <line x1="32" y1="4" x2="32" y2="20" stroke="#334155" strokeWidth="2.5" />
      <line x1="20" y1="20" x2="20" y2="35" stroke="#334155" strokeWidth="2.5" />
      <line x1="44" y1="20" x2="44" y2="35" stroke="#334155" strokeWidth="2.5" />
      <line x1="32" y1="35" x2="32" y2="50" stroke="#334155" strokeWidth="2.5" />
      {/* Top highlight */}
      <path d="M14 9 H50" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
    </svg>
  );
}

/** Vibrant goal flag / finish tile sprite */
export function GoalFlagSprite({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label="Hedef">
      <ellipse cx="32" cy="54" rx="18" ry="5" fill="#059669" opacity="0.35" />
      <rect x="18" y="10" width="4.5" height="44" rx="2.2" fill="#ffffff" />
      <circle cx="20.2" cy="10" r="4" fill="#fbbf24" />
      <path d="M22.5 14 H50 L43 24 L50 34 H22.5 Z" fill="#fef08a" stroke="#ffffff" strokeWidth="2" />
      <rect x="24" y="16" width="6" height="6" fill="#0f172a" opacity="0.8" />
      <rect x="36" y="16" width="6" height="6" fill="#0f172a" opacity="0.8" />
      <rect x="30" y="22" width="6" height="6" fill="#0f172a" opacity="0.8" />
      <rect x="24" y="28" width="6" height="4" fill="#0f172a" opacity="0.8" />
      <rect x="36" y="28" width="6" height="4" fill="#0f172a" opacity="0.8" />
    </svg>
  );
}

/** Sparkling diamond / gem collectible */
export function GemSprite({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label="Elmas">
      <polygon points="18,14 46,14 56,28 32,54 8,28" fill="#38bdf8" stroke="#0284c7" strokeWidth="2.5" strokeLinejoin="round" />
      <polygon points="18,14 32,28 8,28" fill="#bae6fd" opacity="0.8" />
      <polygon points="46,14 56,28 32,28" fill="#0284c7" opacity="0.45" />
      <polygon points="18,14 46,14 32,28" fill="#7dd3fc" />
      <polygon points="32,28 56,28 32,54" fill="#0369a1" opacity="0.55" />
      <circle cx="22" cy="20" r="2.5" fill="#ffffff" />
    </svg>
  );
}

/** Shining gold star collectible */
export function GoldStarSprite({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-sm`} aria-label="Yıldız">
      <polygon
        points="32,6 39.6,21.5 56.8,24 44.4,36.1 47.3,53.2 32,45.1 16.7,53.2 19.6,36.1 7.2,24 24.4,21.5"
        fill="#fbbf24"
        stroke="#d97706"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <polygon
        points="32,12 37,23 49,24.5 32,33"
        fill="#fef3c7"
        opacity="0.65"
      />
    </svg>
  );
}
