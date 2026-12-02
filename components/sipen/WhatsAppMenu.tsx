"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { WhatsAppIcon } from "@/components/sipen/WhatsAppIcon";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";

interface WhatsAppMenuProps {
  compact?: boolean;
}

export function WhatsAppMenu({ compact = false }: WhatsAppMenuProps) {
  return (
    <a
      href={WHATSAPP_BOT_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Continuer sur WhatsApp (+221 78 440 39 39)"
      className={`inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white font-semibold text-[#080808] shadow-2xs transition-all hover:border-[#0A922D]/45 hover:bg-[#E8F7EC]/50 active:scale-[0.98] ${
        compact ? "px-3.5 py-1.5 text-[11.5px]" : "px-4 py-2 text-xs"
      }`}
    >
      <WhatsAppIcon className="h-4 w-4 shrink-0" />
      <span>Continuer sur WhatsApp</span>
      <ArrowUpRight className="h-3.5 w-3.5 text-neutral-400" />
    </a>
  );
}
