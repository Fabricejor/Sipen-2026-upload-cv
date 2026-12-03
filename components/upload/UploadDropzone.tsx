"use client";

import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { AlertCircle, CloudUpload } from "lucide-react";
import { MAX_FILE_SIZE_LABEL } from "@/lib/cv-validation";

interface UploadDropzoneProps {
  onFileSelect: (file: File, extraCount?: number) => void;
  onBrowseClick: () => void;
  errorMessage?: string | null;
}

const FORMAT_TAGS = ["PDF", "DOC", "DOCX"] as const;

export function UploadDropzone({
  onFileSelect,
  onBrowseClick,
  errorMessage,
}: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepthRef = useRef(0);

  const handleDragEnter = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "copy";
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);

    const files = event.dataTransfer.files;
    if (!files || files.length === 0) return;

    onFileSelect(files[0], files.length > 1 ? files.length - 1 : 0);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onBrowseClick();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: isDragging ? 1.015 : 1,
      }}
      exit={{ opacity: 0, y: -6, scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      role="button"
      tabIndex={0}
      aria-label={`Zone de dépôt de CV : glissez votre fichier ici ou cliquez pour parcourir. Formats acceptés : PDF, DOC, DOCX. Taille maximale : ${MAX_FILE_SIZE_LABEL}.`}
      onClick={onBrowseClick}
      onKeyDown={handleKeyDown}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`group relative w-full rounded-[20px] sm:rounded-[24px] border-2 border-dashed px-3.5 py-3 sm:px-6 sm:py-6 lg:py-7 text-center transition-all duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#16A34A] focus-visible:ring-offset-2 ${
        isDragging
          ? "liquid-glass-dropzone-active border-[#16A34A]"
          : "liquid-glass-dropzone border-[#080808]/18 hover:border-[#16A34A]/65 hover:bg-white/80"
      }`}
    >
      {/* Ambient top glass sheen */}
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent"
        aria-hidden="true"
      />

      {/* Icon Capsule */}
      <motion.div
        animate={isDragging ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 22 }}
        className={`mx-auto flex h-9 w-9 sm:h-12 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl border transition-all duration-200 ${
          isDragging
            ? "border-[#16A34A]/35 bg-[#16A34A]/15 text-[#16A34A] shadow-[0_12px_28px_-10px_rgba(22,163,74,0.45)]"
            : "border-white/90 bg-white/85 text-[#080808] shadow-[0_10px_24px_-14px_rgba(8,8,8,0.22),0_0_0_1px_rgba(8,8,8,0.05),inset_0_1px_0_rgba(255,255,255,1)] group-hover:border-[#16A34A]/25 group-hover:text-[#16A34A]"
        }`}
      >
        <CloudUpload
          className="h-4.5 w-4.5 sm:h-6 sm:w-6"
          strokeWidth={1.85}
          aria-hidden="true"
        />
      </motion.div>

      {/* Main & Secondary Text */}
      <p className="mt-1.5 sm:mt-3 text-[14px] sm:text-[17px] font-semibold tracking-[-0.02em] text-[#080808]">
        {isDragging ? "Relâchez votre CV ici" : "Glissez votre CV ici"}
      </p>
      <p className="mt-0.5 text-[11.5px] sm:text-[13.5px] text-[#080808]/60">
        ou{" "}
        <span className="font-medium text-[#16A34A] underline decoration-[#16A34A]/35 underline-offset-4 transition-colors group-hover:decoration-[#16A34A]">
          cliquez pour parcourir
        </span>
      </p>

      {/* Formats + 500 Mo Limit */}
      <div className="mt-2 sm:mt-4 flex flex-wrap items-center justify-center gap-1.5">
        {FORMAT_TAGS.map((format) => (
          <span
            key={format}
            className="rounded-full border border-black/[0.06] bg-white/80 px-2 py-0.5 text-[9.5px] sm:text-[10px] font-semibold tracking-[0.04em] text-[#080808]/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
          >
            {format}
          </span>
        ))}
        <span className="px-0.5 text-[10.5px] text-[#080808]/30" aria-hidden="true">
          ·
        </span>
        <span className="text-[10.5px] sm:text-[11px] font-medium text-[#080808]/55">
          Max : {MAX_FILE_SIZE_LABEL}
        </span>
      </div>

      {/* Inline Validation Feedback */}
      {errorMessage && (
        <div
          role="alert"
          className="mx-auto mt-2.5 flex max-w-md items-start gap-1.5 rounded-xl border border-red-200/80 bg-red-50/85 px-3 py-1.5 text-left text-[11px] text-red-700 backdrop-blur-md"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="line-clamp-2">{errorMessage}</span>
        </div>
      )}
    </motion.div>
  );
}
