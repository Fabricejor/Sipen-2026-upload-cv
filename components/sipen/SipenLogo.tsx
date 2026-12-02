import React from "react";
import Image from "next/image";

interface SipenLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function SipenLogo({
  variant = "dark",
  compact = false,
}: SipenLogoProps) {
  if (variant === "light") {
    return (
      <div
        className="inline-flex items-center rounded-xl bg-[#080808] px-2.5 py-1.5 shadow-2xs ring-1 ring-[#0A922D]/25 select-none"
        aria-label="SIPEN 2026 — 9ème Édition Hybride"
      >
        <Image
          src="/images/logo-sipen.webp"
          alt="Logo SIPEN 2026 Hybride"
          width={1054}
          height={223}
          priority
          className={
            compact
              ? "h-6 sm:h-7 w-auto object-contain"
              : "h-7 sm:h-8 w-auto object-contain"
          }
        />
      </div>
    );
  }

  return (
    <div
      className="inline-flex items-center select-none"
      aria-label="SIPEN 2026 — 9ème Édition Hybride"
    >
      <Image
        src="/images/logo-sipen.webp"
        alt="Logo SIPEN 2026 Hybride"
        width={1054}
        height={223}
        priority
        className="h-9 lg:h-11 w-auto object-contain"
      />
    </div>
  );
}
