"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/upload/WhatsAppIcon";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";

interface WhatsAppButtonProps {
  compact?: boolean;
  className?: string;
}

export function WhatsAppButton({
  compact = false,
  className = "",
}: WhatsAppButtonProps) {
  return (
    <motion.a
      href={WHATSAPP_BOT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Continuer sur WhatsApp (+221 78 440 39 39)"
      whileHover={{ y: -1.5, scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={`liquid-glass-pill group inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full font-medium text-[#080808] transition-colors outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 ${
        compact
          ? "h-7.5 px-3 text-[11.5px]"
          : "h-9.5 px-4 text-[12.5px]"
      } ${className}`}
    >
      <WhatsAppIcon className={compact ? "h-3.5 w-3.5 shrink-0" : "h-4.5 w-4.5 shrink-0"} />
      <span className="tracking-[-0.01em]">Continuer sur WhatsApp</span>
      <ArrowUpRight
        className="h-3.5 w-3.5 text-[#080808]/45 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#16A34A]"
        strokeWidth={2.2}
      />
    </motion.a>
  );
}
