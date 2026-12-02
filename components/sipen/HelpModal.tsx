"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  MessageCircle,
  X,
} from "lucide-react";
import { COOLDOWN_HOURS } from "@/lib/cooldown";
import { MAX_FILE_SIZE_LABEL } from "@/lib/cv-validation";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";
import { WhatsAppIcon } from "@/components/sipen/WhatsAppIcon";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sipen-help-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080808]/55 p-4 backdrop-blur-[2px]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-neutral-200 bg-white p-5 sm:p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F7EC] text-[#0A922D]">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <h2
                    id="sipen-help-title"
                    className="text-base font-bold tracking-tight text-[#080808]"
                  >
                    Aide au dépôt de CV
                  </h2>
                  <p className="text-xs text-neutral-500">
                    Portail candidat SIPEN 2026
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer la fenêtre d'aide"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-[#080808] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {/* Prominent single-participation warning */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#0A922D]/25 bg-[#E8F7EC]/80 p-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#0A922D]" />
                <div>
                  <p className="text-xs font-bold text-[#080808]">
                    Un seul envoi pris en compte
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-700">
                    Choisissez attentivement la version finale de votre CV avant
                    de valider : <strong>une seule participation est comptabilisée</strong>.
                    Après un dépôt, un délai de sécurité de{" "}
                    <strong>{COOLDOWN_HOURS} heures</strong> s&apos;applique
                    avant de pouvoir soumettre un autre fichier.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A922D] text-[11px] font-bold text-white">
                  1
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#080808]">
                    Formats et taille acceptés
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    Importez votre CV au format <strong>PDF</strong>,{" "}
                    <strong>DOC</strong> ou <strong>DOCX</strong> (taille
                    maximale : {MAX_FILE_SIZE_LABEL}).
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0A922D] text-[11px] font-bold text-white">
                  2
                </span>
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#080808]">
                    Accord de diffusion sur WhatsApp
                    <MessageCircle className="h-3.5 w-3.5 text-[#0A922D]" />
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-neutral-600">
                    Après l&apos;envoi, continuez sur WhatsApp pour échanger avec
                    l&apos;assistant IA SIPEN et confirmer votre accord de
                    diffusion auprès des entreprises recruteuses.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#0A922D]" />
                <p className="text-xs leading-relaxed text-neutral-700">
                  <strong className="text-[#080808]">
                    Confidentialité garantie :
                  </strong>{" "}
                  votre CV est utilisé uniquement dans le cadre du SIPEN 2026 et
                  vos données restent protégées.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-neutral-50 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0A922D]" />
                Compris
              </button>
              <a
                href={WHATSAPP_BOT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0A922D] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#087A25]"
              >
                <WhatsAppIcon className="h-3.5 w-3.5" mono />
                <span>Ouvrir WhatsApp</span>
                <ExternalLink className="h-3 w-3 opacity-80" />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
