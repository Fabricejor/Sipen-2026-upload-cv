import React from "react";
import { LockKeyhole, ShieldCheck, Zap } from "lucide-react";

const SECURITY_ITEMS = [
  {
    id: "secure",
    label: "100 % sécurisé",
    Icon: ShieldCheck,
  },
  {
    id: "fast",
    label: "Traitement rapide",
    Icon: Zap,
  },
  {
    id: "protected",
    label: "Vos données protégées",
    Icon: LockKeyhole,
  },
] as const;

export function SecurityBadges() {
  return (
    <section
      aria-label="Garanties de sécurité et confidentialité"
      className="w-full"
    >
      {/* Mobile (< 640px): 3 compact Liquid Glass columns */}
      <ul className="grid grid-cols-3 gap-1.5 sm:hidden">
        {SECURITY_ITEMS.map(({ id, label, Icon }) => (
          <li
            key={id}
            className="liquid-glass-pill flex flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-2 text-center"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#16A34A]/10 text-[#16A34A]">
              <Icon className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className="text-[10px] leading-tight font-medium text-[#080808]/80">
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
