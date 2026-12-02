"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { CircleHelp } from "lucide-react";
import { WhatsAppButton } from "@/components/upload/WhatsAppButton";

interface UploadHeaderProps {
  onOpenHelp: () => void;
}

export function UploadHeader({ onOpenHelp }: UploadHeaderProps) {
  return (
    <>
      {/* Desktop Top Bar — aligned right inside the right upload column */}
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 hidden md:flex w-full shrink-0 items-center justify-end gap-2.5 px-7 pt-5 lg:px-9 lg:pt-6"
      >
        <WhatsAppButton />

        <motion.button
          type="button"
          onClick={onOpenHelp}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          aria-label="Ouvrir l'aide au dépôt de CV"
          title="Aide"
          className="liquid-glass-pill flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full text-[#080808] transition-colors outline-none hover:text-[#16A34A] focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 cursor-pointer"
        >
          <CircleHelp className="h-[18px] w-[18px]" strokeWidth={1.85} />
        </motion.button>
      </motion.header>

      {/* Mobile Compact Header (< 768px) */}
      <motion.header
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex md:hidden w-full shrink-0 flex-col gap-2 px-4 pt-3 pb-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <div className="inline-flex shrink-0 items-center rounded-xl bg-[#080808] px-2.5 py-1 shadow-[0_8px_18px_-10px_rgba(8,8,8,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]">
              <Image
                src="/images/logo-sipen.webp"
                alt="Logo SIPEN 2026"
                width={1054}
                height={223}
                priority
                className="h-4.5 w-auto object-contain"
              />
            </div>

            <span className="inline-flex shrink-0 items-center rounded-full border border-[#080808]/10 bg-[#C6F536] px-2.5 py-0.5 text-[9.5px] font-bold tracking-[0.07em] text-[#080808] uppercase shadow-[0_6px_14px_-8px_rgba(198,245,54,0.8)]">
              HYBRIDE
            </span>
          </div>

          <motion.button
            type="button"
            onClick={onOpenHelp}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.94 }}
            aria-label="Ouvrir l'aide au dépôt de CV"
            className="liquid-glass-pill flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full text-[#080808] transition-colors hover:text-[#16A34A] cursor-pointer"
          >
            <CircleHelp className="h-[17px] w-[17px]" strokeWidth={1.85} />
          </motion.button>
        </div>

        <div className="flex justify-center">
          <WhatsAppButton compact />
        </div>
      </motion.header>
    </>
  );
}
