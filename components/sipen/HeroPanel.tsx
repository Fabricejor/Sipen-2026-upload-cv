"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { Handshake, Rocket, Star } from "lucide-react";
import { SipenLogo } from "@/components/sipen/SipenLogo";
import { DarkPanelCurves } from "@/components/sipen/DecorativeCurves";

const BENEFITS = [
  {
    icon: Rocket,
    label: "Boostez votre carrière",
  },
  {
    icon: Handshake,
    label: "Rencontrez les bons recruteurs",
  },
  {
    icon: Star,
    label: "Explorez de nouvelles opportunités",
  },
] as const;

export function HeroPanel() {
  return (
    <aside className="relative hidden md:flex md:col-span-5 h-dvh flex-col justify-between overflow-hidden bg-[#080808] px-7 lg:px-11 xl:px-12 py-7 lg:py-9 text-white">
      {/* Background event photo in subtle grayscale */}
      <Image
        src="/images/sipen-salon-bg.jpg"
        alt=""
        fill
        priority
        sizes="42vw"
        className="object-cover object-bottom grayscale opacity-40"
      />

      {/* Dark gradient scrim for crisp legibility */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080808]/90 via-[#080808]/75 to-[#080808]/95"
        aria-hidden="true"
      />

      {/* Organic SIPEN green curves & subtle glow */}
      <DarkPanelCurves />

      {/* Header Logo */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="relative z-10"
      >
        <SipenLogo variant="dark" />
      </motion.div>

      {/* Main Value Proposition */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
        className="relative z-10 my-auto py-4"
      >
        <h2 className="text-[27px] lg:text-[38px] xl:text-[44px] font-bold tracking-tight leading-[1.12]">
          <span className="block text-white">Votre talent,</span>
          <span className="block text-[#0A922D]">notre opportunité</span>
        </h2>

        <p className="mt-4 max-w-[300px] text-sm lg:text-[15px] leading-relaxed text-white/80">
          Déposez votre CV et accédez à des opportunités uniques au SIPEN 2026.
        </p>

        <ul className="mt-7 lg:mt-9 space-y-4 lg:space-y-5">
          {BENEFITS.map(({ icon: Icon, label }, index) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.16 + index * 0.08,
                ease: "easeOut",
              }}
              className="flex items-center gap-3.5 lg:gap-4"
            >
              <span className="flex h-10 w-10 lg:h-11 lg:w-11 shrink-0 items-center justify-center rounded-full border border-[#0A922D]/60 bg-[#0A922D]/15 text-[#0A922D]">
                <Icon className="h-4.5 w-4.5 lg:h-5 lg:w-5" strokeWidth={1.9} />
              </span>
              <span className="text-sm lg:text-[15px] font-medium leading-snug text-white/95">
                {label}
              </span>
            </motion.li>
          ))}
        </ul>
      </motion.div>

      {/* Bottom breathing spacer above decorative green wave */}
      <div className="relative z-10 h-10 lg:h-14" aria-hidden="true" />
    </aside>
  );
}
