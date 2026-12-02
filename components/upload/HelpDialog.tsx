"use client";

import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  ExternalLink,
  MessageCircle,
  ShieldCheck,
  X,
} from "lucide-react";
import { COOLDOWN_HOURS } from "@/lib/cooldown";
import { MAX_FILE_SIZE_LABEL } from "@/lib/cv-validation";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";
import { WhatsAppIcon } from "@/components/upload/WhatsAppIcon";

interface HelpDialogProps {
  open: boolean;
  onClose: () => void;
}

export function HelpDialog({ open, onClose }: HelpDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sipen-help-dialog-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/40 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            onClick={(event) => event.stopPropagation()}
            className="liquid-glass-modal relative w-full max-w-[460px] overflow-hidden rounded-[28px] p-5 sm:p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#16A34A]/20 bg-[#16A34A]/12 text-[#16A34A] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                  <CircleHelp className="h-5 w-5" strokeWidth={2} />
                </span>
                <div>
                  <h2
                    id="sipen-help-dialog-title"
                    className="text-[17px] font-semibold tracking-[-0.02em] text-[#080808]"
                  >
                    Aide au dépôt de CV
                  </h2>
                  <p className="text-[12px] text-[#080808]/55">
                    Portail candidat SIPEN 2026
                  </p>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre d'aide"
                className="liquid-glass-pill flex h-9 w-9 items-center justify-center rounded-full text-[#080808]/65 transition-colors hover:text-[#080808] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="mt-5 space-y-3">
              {/* Single submission notice */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#16A34A]/20 bg-[#16A34A]/[0.08] p-3.5">
                <AlertTriangle
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#16A34A]"
                  strokeWidth={2}
                />
                <div className="text-[12.5px] leading-relaxed text-[#080808]/80">
                  <p className="font-semibold text-[#080808]">
                    Un seul envoi pris en compte
                  </p>
                  <p className="mt-0.5">
                    Choisissez attentivement la version finale de votre CV avant
                    de valider :{" "}
                    <strong className="font-semibold text-[#080808]">
                      une seule participation est acceptée
                    </strong>
                    . Un délai de sécurité de{" "}
                    <strong className="font-semibold text-[#080808]">
                      {COOLDOWN_HOURS} heures
                    </strong>{" "}
                    s&apos;applique entre deux envois.
                  </p>
                </div>
              </div>

              {/* Steps */}
              <div className="space-y-2.5 rounded-2xl border border-black/[0.05] bg-white/60 p-3.5">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#080808] text-[10.5px] font-bold text-[#C6F536]">
                    1
                  </span>
                  <p className="text-[12.5px] leading-relaxed text-[#080808]/75">
                    <strong className="font-semibold text-[#080808]">
                      Sélectionnez votre fichier :
                    </strong>{" "}
                    glissez-déposez ou parcourez un CV au format{" "}
                    <strong className="font-semibold text-[#080808]">
                      PDF, DOC ou DOCX
                    </strong>{" "}
                    (taille maximale : {MAX_FILE_SIZE_LABEL}).
                  </p>
                </div>

                <div className="h-px bg-black/[0.05]" />

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#080808] text-[10.5px] font-bold text-[#C6F536]">
                    2
                  </span>
                  <p className="text-[12.5px] leading-relaxed text-[#080808]/75">
                    <strong className="font-semibold text-[#080808]">
                      Vérifiez puis envoyez :
                    </strong>{" "}
                    contrôlez le nom et la taille affichés avant de confirmer
                    votre dépôt en un clic.
                  </p>
                </div>

                <div className="h-px bg-black/[0.05]" />

                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full bg-[#080808] text-[10.5px] font-bold text-[#C6F536]">
                    3
                  </span>
                  <p className="text-[12.5px] leading-relaxed text-[#080808]/75">
                    <strong className="inline-flex items-center gap-1 font-semibold text-[#080808]">
                      Poursuivez sur WhatsApp
                      <MessageCircle className="h-3.5 w-3.5 text-[#16A34A]" />
                    </strong>{" "}
                    pour finaliser votre échange et votre accord de diffusion
                    auprès des recruteurs.
                  </p>
                </div>
              </div>

              {/* Privacy line */}
              <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.05] bg-white/55 px-3.5 py-2.5 text-[12px] leading-relaxed text-[#080808]/70">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" />
                <span>
                  Votre CV est protégé et utilisé uniquement dans le cadre du
                  SIPEN 2026.
                </span>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="liquid-glass-pill inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-[#080808] transition-colors cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4 text-[#16A34A]" />
                <span>Compris</span>
              </button>

              <a
                href={WHATSAPP_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-primary-btn inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4.5 py-2 text-[13px] font-semibold text-white transition-transform active:scale-[0.98]"
              >
                <WhatsAppIcon className="h-4 w-4" mono />
                <span>Ouvrir WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-80" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
