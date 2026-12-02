"use client";

import React from "react";
import { motion } from "motion/react";
import { FileText, Loader2, X } from "lucide-react";
import { formatFileSize, getExtensionBadge } from "@/lib/cv-validation";

interface UploadProgressProps {
  file: File;
  progress: number;
  onCancel: () => void;
}

export function UploadProgress({
  file,
  progress,
  onCancel,
}: UploadProgressProps) {
  const clamped = Math.max(4, Math.min(100, Math.round(progress)));
  const isFinalizing = clamped >= 95;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.985 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="liquid-glass-card w-full rounded-[26px] p-5 text-left sm:p-6"
    >
      <div className="relative z-10 flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#16A34A]/20 bg-[#16A34A]/12 text-[#16A34A]">
          <Loader2 className="h-5 w-5 animate-spin" strokeWidth={2.2} />
        </div>

        <div className="min-w-0 flex-1">
          <p
            title={file.name}
            className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-[#080808]"
          >
            {file.name}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-[#080808]/55">
            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#080808]/75">
              {getExtensionBadge(file.name)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatFileSize(file.size)}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          aria-label="Annuler l'envoi du CV"
          title="Annuler"
          className="liquid-glass-pill flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#080808]/60 transition-colors hover:text-red-600 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Animated Liquid Progress Bar */}
      <div className="relative z-10 mt-5">
        <div className="mb-2 flex items-center justify-between text-[12px]">
          <span className="font-medium text-[#080808]/75">
            {isFinalizing
              ? "Vérification et enregistrement sécurisé…"
              : "Transfert de votre CV en cours…"}
          </span>
          <span className="font-semibold tabular-nums text-[#16A34A]">
            {clamped} %
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progression de l'envoi du CV"
          className="h-2.5 w-full overflow-hidden rounded-full border border-black/[0.05] bg-black/[0.05] p-[1px]"
        >
          <motion.div
            initial={{ width: "6%" }}
            animate={{ width: `${clamped}%` }}
            transition={{ ease: "easeOut", duration: 0.25 }}
            className="h-full rounded-full shadow-[0_0_12px_rgba(22,163,74,0.45)]"
            style={{
              background:
                "linear-gradient(90deg, #16A34A 0%, #22C55E 68%, #C6F536 100%)",
            }}
          />
        </div>
      </div>
    </motion.div>
  );
}
