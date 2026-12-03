import React from "react";
import { ShieldCheck } from "lucide-react";
import { COOLDOWN_HOURS } from "@/lib/cooldown";

export function PrivacyNotice() {
  return (
    <div
      role="note"
      aria-label="Règles de participation et confidentialité"
      className="liquid-privacy-glass flex items-center gap-2.5 rounded-2xl px-3 py-2 text-left sm:px-4 sm:py-2.5"
    >
      <span
        aria-hidden="true"
        className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white shadow-[0_6px_14px_-6px_rgba(22,163,74,0.75)] sm:h-7.5 sm:w-7.5"
      >
        <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.2} />
      </span>
      <p className="relative z-10 text-[10px] leading-[1.32] text-[#080808]/80 sm:text-[12px] sm:leading-relaxed">
        <strong className="font-semibold text-[#080808]">
          Choisissez bien votre CV : une seule participation est acceptée
        </strong>{" "}
        (délai de {COOLDOWN_HOURS} h entre deux envois). Votre CV sera utilisé
        uniquement dans le cadre du SIPEN 2026.
      </p>
    </div>
  );
}
