"use client";

import React, { useState } from "react";
import { MotionConfig, motion } from "motion/react";
import { FilePlus } from "lucide-react";
import { UploadHeader } from "@/components/upload/UploadHeader";
import {
  SipenHeroDesktop,
  SipenHeroMobile,
} from "@/components/upload/SipenHero";
import { UploadCard } from "@/components/upload/UploadCard";
import { PrivacyNotice } from "@/components/upload/PrivacyNotice";
import { SecurityBadges } from "@/components/upload/SecurityBadges";
import { HelpDialog } from "@/components/upload/HelpDialog";

export function UploadPage() {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <div className="grid h-dvh max-h-dvh w-full grid-cols-12 overflow-hidden bg-[#F5F6F3] text-[#080808]">
        {/* Desktop Full-Bleed Left Dark Image Column (md:col-span-5) */}
        <SipenHeroDesktop />

        {/* Right Full-Bleed Liquid Glass Upload Column (md:col-span-7) / Full Mobile Viewport */}
        <main className="liquid-canvas relative col-span-12 md:col-span-7 flex h-dvh max-h-dvh flex-col overflow-hidden md:justify-between">
          {/* Pure CSS Ambient Blurred Light Halos for Glass Refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div
              className="absolute -top-20 -left-12 h-52 w-52 rounded-full opacity-75 blur-3xl md:left-auto md:right-[6%] md:h-80 md:w-80 md:opacity-55"
              style={{
                background:
                  "radial-gradient(circle, rgba(198, 245, 54, 0.35) 0%, rgba(22, 163, 74, 0.14) 48%, transparent 74%)",
              }}
            />
            <div
              className="absolute -bottom-24 -left-16 h-60 w-60 rounded-full opacity-55 blur-3xl lg:h-72 lg:w-72"
              style={{
                background:
                  "radial-gradient(circle, rgba(22, 163, 74, 0.16) 0%, rgba(198, 245, 54, 0.18) 46%, transparent 74%)",
              }}
            />
            <div
              className="absolute -bottom-24 -right-12 h-64 w-64 rounded-full opacity-60 blur-3xl lg:h-80 lg:w-80"
              style={{
                background:
                  "radial-gradient(circle, rgba(198, 245, 54, 0.24) 0%, rgba(22, 163, 74, 0.1) 50%, transparent 74%)",
              }}
            />
          </div>

          {/* Header (Desktop right controls / Mobile top bar matching iOS 26 mockup) */}
          <UploadHeader onOpenHelp={() => setHelpOpen(true)} />

          {/* Mobile Glossy Dark Liquid Hero Dome (< 768px) */}
          <SipenHeroMobile />

          {/* Mobile Rising Liquid Glass Sheet (overlaps bottom of dark dome) / Transparent Centered Desktop Wrapper */}
          <div className="liquid-mobile-sheet relative z-20 -mt-4 flex flex-1 min-h-0 flex-col justify-between overflow-hidden rounded-t-[28px] md:mt-0 md:rounded-none md:border-0 md:bg-transparent md:shadow-none md:backdrop-blur-none">
            {/* Soft green corner glows inside the mobile bottom glass sheet */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-14 h-40 w-40 rounded-full opacity-55 blur-2xl md:hidden"
              style={{
                background:
                  "radial-gradient(circle, rgba(198, 245, 54, 0.42) 0%, rgba(22, 163, 74, 0.14) 55%, transparent 76%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -right-14 h-40 w-40 rounded-full opacity-55 blur-2xl md:hidden"
              style={{
                background:
                  "radial-gradient(circle, rgba(198, 245, 54, 0.42) 0%, rgba(22, 163, 74, 0.14) 55%, transparent 76%)",
              }}
            />

            {/* Centered Upload Content */}
            <motion.section
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative z-10 mx-auto flex w-full max-w-[560px] flex-1 min-h-0 flex-col items-center justify-evenly px-4 pt-2.5 pb-1 md:justify-center md:px-8 md:py-0"
            >
              {/* Jewel FilePlus Icon + Title + Subtitle */}
              <div className="flex flex-col items-center">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{
                    type: "spring",
                    stiffness: 340,
                    damping: 24,
                    delay: 0.08,
                  }}
                  className="liquid-jewel-icon flex h-10 w-10 sm:h-12 sm:w-12 md:h-13 md:w-13 shrink-0 items-center justify-center rounded-[14px] sm:rounded-[18px] text-[#080808]"
                >
                  <FilePlus
                    className="h-5 w-5 sm:h-6 sm:w-6 md:h-6.5 md:w-6.5"
                    strokeWidth={1.9}
                  />
                </motion.div>

                <h1 className="mt-1.5 sm:mt-2.5 md:mt-3.5 text-center text-[20px] leading-[1.12] font-bold tracking-[-0.03em] text-[#080808] sm:text-[26px] md:text-[32px]">
                  Déposez votre CV
                </h1>

                <p className="mt-1 md:mt-1.5 max-w-[295px] sm:max-w-[420px] text-center text-[11px] leading-snug text-[#080808]/62 sm:text-[13.5px] md:text-[14px] md:leading-relaxed">
                  Téléchargez votre CV en un clic et maximisez vos chances
                  d&apos;être remarqué par les recruteurs.
                </p>
              </div>

              {/* Interactive Liquid Glass Upload Card */}
              <div className="w-full md:mt-5">
                <UploadCard />
              </div>

              {/* Green-Tinted Liquid Glass Confidentiality & 6h Rule Notice */}
              <div className="w-full md:mt-3.5">
                <PrivacyNotice />
              </div>

              {/* Liquid Glass Reassurance Orbs (Mobile) / Capsules (Desktop) */}
              <div className="w-full md:mt-3.5">
                <SecurityBadges />
              </div>
            </motion.section>

            {/* Minimal Footer with iOS safe-area bottom padding */}
            <footer className="relative z-10 w-full shrink-0 px-4 pt-0.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] md:pb-4 md:pt-1 text-center">
              <p className="hidden text-[11px] text-[#080808]/45 md:block">
                SIPEN 2026 — Salon International des Professionnels de
                l&apos;Économie Numérique
                <span className="mx-1.5 text-[#080808]/25" aria-hidden="true">
                  ·
                </span>
                <span>
                  Powered by{" "}
                  <span className="font-semibold text-[#080808]/65">
                    ujuzai
                  </span>
                </span>
              </p>
              <div className="flex items-center justify-center gap-2 text-[9.5px] font-medium text-[#080808]/45 md:hidden">
                <span className="h-px w-6 bg-black/10" />
                <span>
                  SIPEN 2026 · Powered by{" "}
                  <span className="font-semibold text-[#080808]/65">
                    ujuzai
                  </span>
                </span>
                <span className="h-px w-6 bg-black/10" />
              </div>
            </footer>
          </div>
        </main>

        {/* Liquid Glass Help Dialog */}
        <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      </div>
    </MotionConfig>
  );
}
