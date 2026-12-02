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
        <main className="liquid-canvas relative col-span-12 md:col-span-7 flex h-dvh max-h-dvh flex-col justify-between overflow-hidden">
          {/* Pure CSS Ambient Blurred Light Halos for Glass Refraction */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
          >
            <div
              className="absolute -top-20 right-[6%] h-64 w-64 rounded-full opacity-55 blur-3xl lg:h-80 lg:w-80"
              style={{
                background:
                  "radial-gradient(circle, rgba(22, 163, 74, 0.16) 0%, rgba(198, 245, 54, 0.12) 48%, transparent 74%)",
              }}
            />
            <div
              className="absolute -bottom-24 -left-16 h-60 w-60 rounded-full opacity-50 blur-3xl lg:h-72 lg:w-72"
              style={{
                background:
                  "radial-gradient(circle, rgba(22, 163, 74, 0.14) 0%, rgba(198, 245, 54, 0.16) 46%, transparent 74%)",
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

          {/* Header (Desktop right-aligned controls / Mobile compact bar + WhatsApp capsule) */}
          <UploadHeader onOpenHelp={() => setHelpOpen(true)} />

          {/* Mobile Compact Dark Rounded Hero Banner */}
          <SipenHeroMobile />

          {/* Centered Liquid Glass Upload Area */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.42,
              delay: 0.05,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 mx-auto flex w-full max-w-[560px] flex-1 min-h-0 flex-col items-center justify-center px-4 sm:px-8"
          >
            {/* FilePlus Translucent Green Glass Tile */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                type: "spring",
                stiffness: 340,
                damping: 24,
                delay: 0.08,
              }}
              className="flex h-10 w-10 sm:h-12 sm:w-12 md:h-13 md:w-13 shrink-0 items-center justify-center rounded-[15px] sm:rounded-[18px] border border-[#16A34A]/22 bg-[#16A34A]/12 text-[#16A34A] shadow-[0_14px_28px_-12px_rgba(22,163,74,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md"
            >
              <FilePlus
                className="h-5 w-5 sm:h-6 sm:w-6 md:h-6.5 md:w-6.5"
                strokeWidth={1.9}
              />
            </motion.div>

            {/* Title & Description */}
            <h1 className="mt-2 md:mt-3.5 text-center text-[21px] leading-[1.12] font-semibold tracking-[-0.03em] text-[#080808] sm:text-[26px] md:text-[32px]">
              Déposez votre CV
            </h1>

            <p className="mt-1 md:mt-1.5 max-w-[320px] sm:max-w-[420px] text-center text-[11.5px] leading-snug text-[#080808]/62 sm:text-[13.5px] md:text-[14px] md:leading-relaxed">
              Téléchargez votre CV en un clic et maximisez vos chances
              d&apos;être remarqué par les recruteurs.
            </p>

            {/* Interactive Liquid Glass Upload Card */}
            <div className="mt-2.5 sm:mt-4 md:mt-5 w-full">
              <UploadCard />
            </div>

            {/* Liquid Glass Confidentiality & 6h Rule Notice */}
            <div className="mt-2.5 md:mt-3.5 w-full">
              <PrivacyNotice />
            </div>

            {/* Liquid Glass Reassurance Capsules */}
            <div className="mt-2.5 md:mt-3.5 w-full">
              <SecurityBadges />
            </div>
          </motion.section>

          {/* Minimal Footer */}
          <footer className="relative z-10 w-full shrink-0 px-5 pb-2.5 md:pb-4 pt-1 text-center">
            <p className="hidden text-[11px] text-[#080808]/45 md:block">
              SIPEN 2026 — Salon International des Professionnels de
              l&apos;Économie Numérique
            </p>
            <div className="flex items-center justify-center gap-2.5 text-[10.5px] font-medium text-[#080808]/45 md:hidden">
              <span className="h-px w-10 bg-black/10" />
              <span>SIPEN 2026</span>
              <span className="h-px w-10 bg-black/10" />
            </div>
          </footer>
        </main>

        {/* Liquid Glass Help Dialog */}
        <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      </div>
    </MotionConfig>
  );
}
