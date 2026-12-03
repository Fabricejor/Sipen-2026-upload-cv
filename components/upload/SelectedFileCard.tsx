"use client";

import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import {
  AlertCircle,
  ArrowRight,
  FileText,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { COOLDOWN_HOURS } from "@/lib/cooldown";
import { formatFileSize, getExtensionBadge } from "@/lib/cv-validation";

interface SelectedFileCardProps {
  file: File;
  errorMessage?: string | null;
  onReplaceClick: () => void;
  onDropReplace: (file: File) => void;
  onRemove: () => void;
  onConfirmUpload: () => void;
}

export function SelectedFileCard({
  file,
  errorMessage,
  onReplaceClick,
  onDropReplace,
  onRemove,
  onConfirmUpload,
}: SelectedFileCardProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragDepthRef = useRef(0);

  const badge = getExtensionBadge(file.name);
  const isPdf = badge === "PDF";

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setIsDraggingOver(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDraggingOver(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDraggingOver(false);

    const dropped = event.dataTransfer.files?.[0];
    if (dropped) {
      onDropReplace(dropped);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: isDraggingOver ? 1.01 : 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`liquid-glass-card w-full rounded-[20px] sm:rounded-[24px] p-3 sm:p-5 text-left transition-all ${
        isDraggingOver ? "ring-2 ring-[#16A34A] ring-offset-2" : ""
      }`}
    >
      {/* File Identity Row */}
      <div className="relative z-10 flex items-center gap-2.5 sm:gap-3">
        <div
          className={`flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl border shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] ${
            isPdf
              ? "border-[#080808]/10 bg-[#080808] text-[#C6F536]"
              : "border-[#16A34A]/20 bg-[#16A34A]/12 text-[#16A34A]"
          }`}
        >
          <FileText className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.9} />
        </div>

        <div className="min-w-0 flex-1">
          <p
            title={file.name}
            className="truncate text-[13px] sm:text-[14.5px] font-semibold tracking-[-0.01em] text-[#080808]"
          >
            {file.name}
          </p>
          <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10.5px] sm:text-[12px] text-[#080808]/55">
            <span className="rounded-full border border-black/[0.06] bg-white/80 px-1.5 py-0.5 text-[9px] sm:text-[9.5px] font-bold tracking-[0.04em] text-[#080808]">
              {badge}
            </span>
            <span className="tabular-nums">{formatFileSize(file.size)}</span>
            <span aria-hidden="true" className="text-[#080808]/25">
              ·
            </span>
            <span className="font-medium text-[#16A34A]">Prêt à envoyer</span>
          </div>
        </div>
      </div>

      {/* Replace / Remove Secondary Actions */}
      <div className="relative z-10 mt-2 sm:mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onReplaceClick}
          className="liquid-glass-pill inline-flex h-8 sm:h-8.5 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11.5px] sm:text-[12px] font-medium text-[#080808] transition-colors cursor-pointer sm:flex-none sm:px-3.5"
        >
          <RefreshCw className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#080808]/65" />
          <span>Remplacer</span>
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="inline-flex h-8 sm:h-8.5 flex-1 items-center justify-center gap-1.5 rounded-full border border-red-200/70 bg-red-50/70 px-3 text-[11.5px] sm:text-[12px] font-medium text-red-700 backdrop-blur-md transition-colors hover:border-red-300 hover:bg-red-50 cursor-pointer sm:flex-none sm:px-3.5"
        >
          <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
          <span>Supprimer</span>
        </button>
      </div>

      {/* Inline Error Alert if previous send failed */}
      {errorMessage && (
        <div
          role="alert"
          className="relative z-10 mt-2 flex items-start gap-2 rounded-xl border border-red-200/80 bg-red-50/85 px-3 py-1.5 text-[11px] leading-snug text-red-700"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-2">{errorMessage}</span>
        </div>
      )}

      {/* Pre-submit single submission reminder */}
      {!errorMessage && (
        <p className="relative z-10 mt-2 flex items-center gap-1.5 text-[10.5px] sm:text-[11px] text-[#080808]/60">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#16A34A]" />
          <span>
            Une seule participation acceptée (délai de {COOLDOWN_HOURS} h).
          </span>
        </p>
      )}

      {/* Primary Luminous CTA */}
      <motion.button
        type="button"
        onClick={onConfirmUpload}
        whileHover={{ y: -1 }}
        whileTap={{ scale: 0.985 }}
        transition={{ type: "spring", stiffness: 420, damping: 26 }}
        className="liquid-primary-btn relative z-10 mt-2.5 sm:mt-3 inline-flex h-9.5 sm:h-11.5 w-full items-center justify-center gap-2 rounded-full px-6 text-[13px] sm:text-[14px] font-semibold tracking-[-0.01em] text-white cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2"
      >
        <span>Envoyer mon CV</span>
        <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
      </motion.button>
    </motion.div>
  );
}
