"use client";

export interface RobotAvatarConfig {
  color: string;
  hat: string;
  glasses: string;
}

const COLOR_MAP: Record<string, { body: string; dark: string; accent: string }> = {
  sky: { body: "#0EA5E9", dark: "#0284C7", accent: "#F97316" },
  emerald: { body: "#10B981", dark: "#059669", accent: "#FACC15" },
  amber: { body: "#F59E0B", dark: "#D97706", accent: "#6366F1" },
  violet: { body: "#8B5CF6", dark: "#6D28D9", accent: "#38BDF8" },
  rose: { body: "#F43F5E", dark: "#E11D48", accent: "#FDE047" },
  slate: { body: "#1E293B", dark: "#0F172A", accent: "#22D3EE" },
  flame: { body: "#EA580C", dark: "#C2410C", accent: "#FACC15" },
  neon: { body: "#EC4899", dark: "#BE185D", accent: "#2DD4BF" },
  teal: { body: "#0D9488", dark: "#0F766E", accent: "#A7F3D0" },
};

interface RobotAvatarProps {
  config: RobotAvatarConfig;
  size?: "sm" | "lg";
}

export function RobotAvatar({ config, size = "sm" }: RobotAvatarProps) {
  const c = COLOR_MAP[config.color] || COLOR_MAP.sky;
  const cls = size === "lg" ? "h-32 w-32" : "h-9 w-9";

  return (
    <svg viewBox="0 0 64 64" fill="none" className={`${cls} shrink-0`} aria-hidden="true">
      {/* Hat / Antenna */}
      {config.hat === "star" && (
        <>
          <rect x="30.2" y="12" width="3.6" height="8" rx="1.8" fill={c.body} />
          <path
            d="M32 3l2.6 5.2 5.7.8-4.1 4 1 5.6L32 15.9l-5.2 2.7 1-5.6-4.1-4 5.7-.8L32 3z"
            fill="#FACC15"
            stroke="#F59E0B"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </>
      )}
      {config.hat === "bolt" && (
        <>
          <rect x="30.2" y="14" width="3.6" height="6" rx="1.8" fill={c.body} />
          <path d="M35 3L25 14h6l-2 7 10-11h-6l2-7z" fill="#FACC15" stroke="#EA580C" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}
      {config.hat === "crown" && (
        <path
          d="M17 20l4-11 7 6 4-8 4 8 7-6 4 11H17z"
          fill="#FACC15"
          stroke="#B45309"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {config.hat === "cap" && (
        <>
          <rect x="16" y="14" width="32" height="7" rx="3" fill="#1E293B" />
          <path d="M12 14h40l-20-8-20 8z" fill="#334155" />
          <circle cx="32" cy="8" r="2" fill="#FACC15" />
        </>
      )}
      {config.hat === "antenna" && (
        <>
          <line x1="22" y1="21" x2="17" y2="10" stroke={c.dark} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="17" cy="9" r="3" fill="#34D399" />
          <line x1="42" y1="21" x2="47" y2="10" stroke={c.dark} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="47" cy="9" r="3" fill="#FACC15" />
        </>
      )}
      {config.hat === "astro" && (
        <ellipse cx="32" cy="36" rx="26" ry="24" fill="none" stroke="#BAE6FD" strokeWidth="2.5" strokeDasharray="4 2" />
      )}
      {config.hat === "halo" && (
        <ellipse cx="32" cy="11" rx="14" ry="4" fill="none" stroke="#FACC15" strokeWidth="3" />
      )}

      {/* Side ears / headphones */}
      <rect x="4" y="31" width="9" height="16" rx="4.5" fill={c.accent} />
      <rect x="51" y="31" width="9" height="16" rx="4.5" fill={c.accent} />

      {/* Neck */}
      <rect x="23" y="54" width="18" height="5" rx="2.5" fill={c.dark} />

      {/* Head */}
      <rect x="10" y="21" width="44" height="35" rx="14" fill={c.body} />
      {/* Face */}
      <rect x="15.5" y="27" width="33" height="23" rx="9.5" fill="#FFFFFF" />

      {/* Eyes */}
      <circle cx="24.5" cy="37.5" r="3.2" fill="#0F172A" />
      <circle cx="23.5" cy="36.4" r="1.1" fill="#FFFFFF" />
      <circle cx="39.5" cy="37.5" r="3.2" fill="#0F172A" />
      <circle cx="38.5" cy="36.4" r="1.1" fill="#FFFFFF" />

      {/* Glasses */}
      {config.glasses === "cool" && (
        <>
          <rect x="19" y="33.5" width="11" height="8" rx="3" fill="#0F172A" />
          <rect x="34" y="33.5" width="11" height="8" rx="3" fill="#0F172A" />
          <line x1="30" y1="36.5" x2="34" y2="36.5" stroke="#0F172A" strokeWidth="2.2" />
          <line x1="21" y1="35.5" x2="25" y2="35.5" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="36" y1="35.5" x2="40" y2="35.5" stroke="#38BDF8" strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {config.glasses === "visor" && (
        <rect x="18" y="33" width="28" height="8.5" rx="4.2" fill="#06B6D4" fillOpacity="0.88" stroke="#0E7490" strokeWidth="1.5" />
      )}
      {config.glasses === "vr" && (
        <>
          <rect x="17" y="32.5" width="30" height="10" rx="4" fill="#1E293B" stroke="#818CF8" strokeWidth="1.5" />
          <rect x="20" y="35" width="10" height="5" rx="2" fill="#38BDF8" />
          <rect x="34" y="35" width="10" height="5" rx="2" fill="#A78BFA" />
        </>
      )}
      {config.glasses === "round" && (
        <>
          <circle cx="24.5" cy="37.5" r="5.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <circle cx="39.5" cy="37.5" r="5.5" fill="none" stroke="#F59E0B" strokeWidth="2.2" />
          <line x1="30" y1="37.5" x2="34" y2="37.5" stroke="#F59E0B" strokeWidth="2" />
        </>
      )}
      {config.glasses === "laser" && (
        <>
          <rect x="17" y="33.5" width="30" height="7" rx="3.5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.4" />
          <line x1="20" y1="37" x2="44" y2="37" stroke="#FEF08A" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {config.glasses === "diamond" && (
        <polygon points="18,33 46,33 43,41 21,41" fill="#38BDF8" fillOpacity="0.9" stroke="#E0F2FE" strokeWidth="1.8" />
      )}

      {/* Smile */}
      <path d="M27.2 44.8c1.6 2.2 8 2.2 9.6 0" stroke="#0F172A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
