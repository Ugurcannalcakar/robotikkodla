"use client";

import { useEffect, useState } from "react";
import { Volume2, X } from "lucide-react";

/**
 * Shows a compact, dismissible banner ONLY on iOS devices (iPhone/iPad)
 * reminding users that the physical silent switch mutes Web Audio in Safari.
 */
export function IosAudioHint() {
  const [isIos, setIsIos] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      const ua = navigator.userAgent || "";
      const ios =
        /iPad|iPhone|iPod/.test(ua) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      setIsIos(ios);
    } catch {
      // ignore
    }
  }, []);

  if (!isIos || dismissed) return null;

  return (
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50/90 px-3.5 py-2.5 text-xs font-bold text-amber-900 shadow-xs print:hidden">
      <div className="flex items-center gap-2">
        <Volume2 className="h-4 w-4 shrink-0 text-amber-600" />
        <span>
          <strong>iPhone / iPad Notu:</strong> Oyun seslerini duymak için telefonun yanındaki sessiz anahtarının kapalı (sesli modda) olduğundan emin olun.
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Notu kapat"
        className="rounded-lg p-1 text-amber-700 hover:bg-amber-200/60"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
