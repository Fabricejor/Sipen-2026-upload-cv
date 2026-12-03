import React from "react";
import { LockKeyhole, ShieldCheck, Zap } from "lucide-react";

const SECURITY_ITEMS = [
  {
    id: "secure",
    label: "100 % sécurisé",
    Icon: LockKeyhole,
  },
  {
    id: "fast",
    label: "Traitement rapide",
    Icon: Zap,
  },
  {
    id: "protected",
    label: "Vos données protégées",
    Icon: ShieldCheck,
  },
] as const;

export function SecurityBadges() {
  return (
    <section
      aria-label="Garanties de sécurité et confidentialité"
      className="w-full"
    >
      {/* Mobile (< 640px): 3 floating circular Liquid Glass orbs matching mockup */}
      <ul className="grid grid-cols-3 gap-2 sm:hidden">
        {SECURITY_ITEMS.map(({ id, label, Icon }) => (
          <li
            key={id}
            className="flex flex-col items-center justify-start gap-1 text-center"
          >
            <span className="liquid-orb-badge flex h-8.5 w-8.5 items-center justify-center rounded-full text-[#080808]">
              <Icon className="h-4 w-4 text-[#080808]" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="text-[9.5px] leading-[1.2] font-medium text-[#080808]/80">
              {label}
            </span>
          </li>
        ))}
      </ul>

      {/* Tablet & Desktop (>= 640px): 3 refined Liquid Glass capsules */}
      <ul className="hidden flex-wrap items-center justify-center gap-2 sm:flex">
        {SECURITY_ITEMS.map(({ id, label, Icon }) => (
          <li
            key={id}
            className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11.5px] font-medium text-[#080808]/80"
          >
            <Icon
              className="h-3.5 w-3.5 shrink-0 text-[#16A34A]"
              strokeWidth={2.1}
              aria-hidden="true"
            />
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
