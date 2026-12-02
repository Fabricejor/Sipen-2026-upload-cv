import React from "react";
import { ShieldCheck } from "lucide-react";
import { COOLDOWN_HOURS } from "@/lib/cooldown";

export function PrivacyNotice() {
  return (
    <div
      role="note"
      aria-label="Règles de participation et confidentialité"
      className="liquid-glass-card flex items-start gap-2.5 rounded-2xl px-3 py-2 text-left sm:items-center sm:px-4 sm:py-2.5"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg border border-[#16A34A]/20 bg-[#16A34A]/10 text-[#16A34A] sm:mt-0 sm:h-7.5 sm:w-7.5 sm:rounded-xl"
      >
        <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.1} />
      </span>
      <p className="relative z-10 text-[10.5px] leading-snug text-[#080808]/75 sm:text-[12px] sm:leading-relaxed">
        <strong className="font-semibold text-[#080808]">
          Choisissez bien votre CV : une seule participation est acceptée
        </strong>{" "}
        (délai de {COOLDOWN_HOURS} h entre deux envois). Votre CV sera utilisé
        uniquement dans le cadre du SIPEN 2026.
      </p>
    </div>
  );
}
