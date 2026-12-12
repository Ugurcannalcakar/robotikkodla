import Link from "next/link";

interface BrandLogoProps {
  size?: "sm" | "md";
}

export function BrandLogo({ size = "md" }: BrandLogoProps) {
  const iconSize = size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl";
  const svgSize = size === "sm" ? "h-5 w-5" : "h-6 w-6";
  const textSize = size === "sm" ? "text-base" : "text-lg sm:text-xl";

  return (
    <Link href="/" className="group inline-flex items-center gap-2.5 shrink-0">
      <div
        className={`relative flex items-center justify-center bg-gradient-to-br from-orange-500 via-rose-500 to-indigo-600 text-white shadow-md shadow-indigo-500/20 transition-transform duration-200 group-hover:scale-105 ${iconSize}`}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={svgSize}
          aria-hidden="true"
        >
          {/* Antenna */}
          <path d="M14 3.5V7" stroke="white" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="14" cy="3.2" r="2" fill="#FDE047" />
          {/* Robot head */}
          <rect x="4.5" y="7.5" width="19" height="15" rx="5.5" fill="white" />
          {/* Visor */}
          <rect x="7.5" y="11" width="13" height="6.2" rx="3.1" fill="#1E293B" />
          {/* Glowing eyes */}
          <circle cx="11.2" cy="14.1" r="1.5" fill="#38BDF8" />
          <circle cx="16.8" cy="14.1" r="1.5" fill="#38BDF8" />
          {/* Smile / code dot */}
          <path
            d="M11.5 19.6C12.3 20.3 15.7 20.3 16.5 19.6"
            stroke="#6366F1"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Ears */}
          <rect x="2.2" y="12.2" width="2.3" height="5.2" rx="1.15" fill="white" fillOpacity="0.9" />
          <rect x="23.5" y="12.2" width="2.3" height="5.2" rx="1.15" fill="white" fillOpacity="0.9" />
        </svg>
      </div>

      <span className={`${textSize} font-extrabold tracking-tight text-slate-900 leading-none`}>
        robotik
        <span className="bg-gradient-to-r from-orange-500 via-rose-500 to-indigo-600 bg-clip-text text-transparent">
          kodla
        </span>
        <span className="text-slate-400 font-bold text-xs sm:text-sm">.com</span>
      </span>
    </Link>
  );
}
