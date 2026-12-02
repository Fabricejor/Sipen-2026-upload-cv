"use client";

import React, { useState } from "react";
import { motion } from "motion/react";
import { FilePlus2, HelpCircle, Lock, ShieldCheck, Zap } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { COOLDOWN_HOURS } from "@/lib/cooldown";
import { HeroPanel } from "@/components/sipen/HeroPanel";
import { SipenLogo } from "@/components/sipen/SipenLogo";
import { WhatsAppMenu } from "@/components/sipen/WhatsAppMenu";
import { HelpModal } from "@/components/sipen/HelpModal";
import { LightPanelCurves } from "@/components/sipen/DecorativeCurves";
import { CvDropzone } from "@/components/sipen/CvDropzone";

const REASSURANCE_BADGES = [
  { icon: ShieldCheck, label: "100% sécurisé" },
  { icon: Zap, label: "Traitement rapide" },
  { icon: Lock, label: "Vos données protégées" },
] as const;

export function CvUploadPortal() {
  const [helpOpen, setHelpOpen] = useState(false);

  return (
    <div className="grid h-dvh w-full grid-cols-12 overflow-hidden bg-[#FAFAFA] text-[#080808] selection:bg-[#0A922D]/20 selection:text-[#080808]">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4200,
          style: {
            borderRadius: "9999px",
            background: "#FFFFFF",
            color: "#080808",
            border: "1px solid #E5E7EB",
            fontSize: "13px",
            fontWeight: 500,
            padding: "10px 16px",
            boxShadow: "0 10px 30px -10px rgba(8, 8, 8, 0.14)",
          },
          success: {
            iconTheme: {
              primary: "#0A922D",
              secondary: "#FFFFFF",
            },
          },
          error: {
            iconTheme: {
              primary: "#DC2626",
              secondary: "#FFFFFF",
            },
          },
        }}
      />

      {/* Desktop Left Dark Immersive Panel (md: >= 768px) */}
      <HeroPanel />

      {/* Right Portal Column (Desktop 7 cols) / Full Viewport (Mobile 12 cols) */}
      <main className="relative col-span-12 md:col-span-7 flex h-dvh flex-col justify-between overflow-hidden [@media(max-height:560px)]:overflow-y-auto bg-[#FAFAFA]">
        {/* Organic soft SIPEN green curves in bottom corners */}
        <LightPanelCurves />

        {/* Desktop Top Bar */}
        <header className="relative z-20 hidden md:flex items-center justify-end gap-2.5 px-8 pt-5">
          <WhatsAppMenu />
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            aria-label="Aide au dépôt de CV"
            title="Aide"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#080808] shadow-2xs transition-all hover:border-[#0A922D]/45 hover:bg-[#E8F7EC]/50 active:scale-95 cursor-pointer"
          >
            <HelpCircle className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </button>
        </header>

        {/* Mobile Compact Header (< 768px) */}
        <header className="relative z-20 flex md:hidden flex-col items-center gap-2 px-5 pt-3">
          <div className="flex w-full items-center justify-between">
            <SipenLogo variant="light" compact />
            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              aria-label="Aide au dépôt de CV"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#080808] shadow-2xs transition-all hover:bg-neutral-50 active:scale-95 cursor-pointer"
            >
              <HelpCircle className="h-[17px] w-[17px]" strokeWidth={1.9} />
            </button>
          </div>
          <WhatsAppMenu compact />
        </header>

        {/* Centered Upload Portal Content */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="relative z-10 mx-auto flex w-full max-w-[540px] flex-1 min-h-0 flex-col items-center justify-center px-5 md:px-8"
        >
          {/* Header Document Icon */}
          <div className="flex h-10 w-10 sm:h-12 sm:w-12 md:h-13 md:w-13 shrink-0 items-center justify-center rounded-2xl border border-[#0A922D]/20 bg-[#E8F7EC] shadow-2xs">
            <FilePlus2
              className="h-5 w-5 sm:h-6 sm:w-6 md:h-6.5 md:w-6.5 text-[#0A922D]"
              strokeWidth={1.9}
            />
          </div>

          {/* Main Heading */}
          <h1 className="mt-2 md:mt-3.5 text-center text-[22px] sm:text-[25px] md:text-[31px] font-bold tracking-tight text-[#080808] leading-tight">
            Déposez votre CV
          </h1>

          {/* Subtitle */}
          <p className="mt-1 md:mt-1.5 max-w-[305px] sm:max-w-[340px] md:max-w-[430px] text-center text-[11.5px] sm:text-xs md:text-sm leading-snug md:leading-relaxed text-neutral-600">
            Téléchargez votre CV en un clic et maximisez vos chances d&apos;être
            remarqué par les recruteurs.
          </p>

          {/* Drag & Drop / Preview / 6h Cooldown Area */}
          <div className="mt-2.5 sm:mt-3.5 md:mt-5 w-full">
            <CvDropzone />
          </div>

          {/* Single-submission & Confidentiality Notice — Visible directly on page */}
          <div className="mt-2.5 md:mt-3.5 flex w-full items-start md:items-center gap-2.5 rounded-2xl border border-[#0A922D]/20 bg-[#E8F7EC]/75 px-3.5 py-2 md:px-4 md:py-2.5 text-left">
            <span
              className="mt-0.5 md:mt-0 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#0A922D] text-[10px] font-extrabold text-white"
              aria-hidden="true"
            >
              i
            </span>
            <p className="text-[11px] md:text-xs leading-snug text-neutral-700">
              <strong className="font-semibold text-[#080808]">
                Choisissez bien votre CV : une seule participation est acceptée
              </strong>{" "}
              (délai de {COOLDOWN_HOURS} h entre deux envois). Votre CV sera
              utilisé uniquement dans le cadre du SIPEN 2026.
            </p>
          </div>

          {/* Desktop Divider + Inline Reassurance Badges */}
          <div className="mt-3 hidden md:flex w-full flex-col items-center">
            <div className="mb-2.5 flex w-44 items-center gap-3">
              <span className="h-px flex-1 bg-neutral-200" />
              <span className="text-[11px] font-medium text-neutral-400">
                ou
              </span>
              <span className="h-px flex-1 bg-neutral-200" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {REASSURANCE_BADGES.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/70 bg-neutral-100/80 px-3.5 py-1.5 text-xs font-medium text-neutral-700"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E8F7EC] text-[#0A922D]">
                    <Icon className="h-3 w-3" strokeWidth={2.2} />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Mobile 3-Column Reassurance Grid */}
          <div className="mt-2.5 grid md:hidden w-full grid-cols-3 gap-2 text-center">
            {REASSURANCE_BADGES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-1 px-1"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F7EC] text-[#0A922D]">
                  <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
                </span>
                <span className="text-[10.5px] sm:text-[11px] font-medium leading-tight text-neutral-700">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Footer */}
        <footer className="relative z-10 w-full px-5 pb-2.5 md:pb-3.5 pt-1">
          <p className="hidden md:block text-center text-[11px] text-neutral-500">
            SIPEN 2026 - Salon International des Professionnels de
            l&apos;Économie Numérique
          </p>
          <div className="flex md:hidden items-center justify-center gap-3 text-[11px] font-medium text-neutral-500">
            <span className="h-px w-12 bg-neutral-300/80" />
            <span>SIPEN 2026</span>
            <span className="h-px w-12 bg-neutral-300/80" />
          </div>
        </footer>
      </main>

      {/* Help Modal */}
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
