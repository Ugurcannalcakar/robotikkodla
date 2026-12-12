import Link from "next/link";

interface BrandLogoProps {
  size?: "sm" | "md";
}

export function BrandLogo({ size = "md" }: BrandLogoProps) {
  const svgSize = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const textSize = size === "sm" ? "text-base" : "text-lg sm:text-xl";

  return (
    <Link href="/" className="group inline-flex items-center gap-2.5 shrink-0">
      <svg
        viewBox="0 0 64 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${svgSize} shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-105`}
        aria-hidden="true"
      >
        {/* Rounded deep navy hexagon */}
        <path
          d="M27.8 4.2a8.4 8.4 0 0 1 8.4 0l19.4 11.2a8.4 8.4 0 0 1 4.2 7.3v22.6a8.4 8.4 0 0 1-4.2 7.3L36.2 63.8a8.4 8.4 0 0 1-8.4 0L8.4 52.6a8.4 8.4 0 0 1-4.2-7.3V22.7a8.4 8.4 0 0 1 4.2-7.3L27.8 4.2Z"
          fill="#0F172A"
        />
        {/* Interlocking code brackets forming robot visor */}
        <path
          d="M23.2 21h5.6l-2.3 4.2h11l-2.3-4.2h5.6l6.7 11.3a3.6 3.6 0 0 1 0 3.4L40.8 47h-5.6l2.3-4.2h-11L28.8 47h-5.6l-6.7-11.3a3.6 3.6 0 0 1 0-3.4L23.2 21Z"
          fill="#4F46E5"
        />
        {/* Inner visor cutout */}
        <rect x="21.5" y="27.5" width="21" height="13" rx="6.5" fill="#0F172A" />
        {/* Friendly cyan-teal robot eyes */}
        <rect x="25.2" y="31.8" width="5.2" height="4.4" rx="2.2" fill="#06B6D4" />
        <rect x="33.6" y="31.8" width="5.2" height="4.4" rx="2.2" fill="#06B6D4" />
      </svg>

      <span className={`${textSize} font-extrabold tracking-tight text-slate-900 leading-none`}>
        robotik<span className="text-indigo-600">kodla</span>
        <span className="text-slate-400 font-semibold text-xs sm:text-sm">.com</span>
      </span>
    </Link>
  );
}
