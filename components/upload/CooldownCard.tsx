"use client";

import React from "react";
import { motion } from "motion/react";
import { CheckCircle2, Clock, ExternalLink } from "lucide-react";
import {
  COOLDOWN_DURATION_MS,
  COOLDOWN_HOURS,
  type CooldownState,
  getCountdownParts,
} from "@/lib/cooldown";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";
import { WhatsAppIcon } from "@/components/upload/WhatsAppIcon";

interface CooldownCardProps {
  cooldown: CooldownState;
  remainingMs: number;
  justUploaded: boolean;
}

export function CooldownCard({
  cooldown,
  remainingMs,
  justUploaded,
}: CooldownCardProps) {
  const totalDurationMs =
    cooldown.uploadedAt && cooldown.expiresAt
      ? Math.max(1000, cooldown.expiresAt - cooldown.uploadedAt)
      : COOLDOWN_DURATION_MS;

  const countdown = getCountdownParts(remainingMs, totalDurationMs);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -8 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="liquid-glass-card w-full rounded-[20px] sm:rounded-[24px] px-3.5 py-2.5 sm:px-6 sm:py-5 text-center"
    >
      {/* Compact Status Pill + Icon */}
      <div className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#16A34A]/20 bg-[#16A34A]/10 px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10.5px] sm:text-[11px] font-semibold text-[#15803D]">
        {justUploaded ? (
          <>
            <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#16A34A]" />
            <span>CV confirmé avec succès</span>
          </>
        ) : (
          <>
            <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-[#16A34A]" />
            <span>Participation déjà enregistrée</span>
          </>
        )}
      </div>

      {/* Heading & Copy */}
      <h2 className="relative z-10 mt-1.5 sm:mt-2 text-[14.5px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#080808]">
        {justUploaded
          ? "Votre CV a bien été déposé !"
          : `Un seul envoi toutes les ${COOLDOWN_HOURS} heures`}
      </h2>

      <p className="relative z-10 mx-auto mt-0.5 sm:mt-1 max-w-sm text-[11px] sm:text-[12.5px] leading-snug text-[#080808]/65">
        {cooldown.fileName ? (
          <>
            Document :{" "}
            <strong className="font-semibold text-[#080808]">
              {cooldown.fileName}
            </strong>
            .{" "}
          </>
        ) : null}
        {justUploaded
          ? "Continuez sur WhatsApp pour votre accompagnement."
          : "Nouveau dépôt possible à la fin du compte à rebours."}
      </p>

      {/* Live 6-Hour Liquid Glass Countdown Tiles */}
      <div
        className="relative z-10 mt-2 sm:mt-3 flex items-center justify-center gap-1.5 sm:gap-2"
        aria-label={`Prochain dépôt possible dans ${countdown.hours} heures ${countdown.minutes} minutes et ${countdown.seconds} secondes`}
      >
        {[
          { value: countdown.hours, unit: "heures" },
          { value: countdown.minutes, unit: "min" },
          { value: countdown.seconds, unit: "sec" },
        ].map((item, idx) => (
          <React.Fragment key={item.unit}>
            <div className="liquid-glass-pill min-w-[52px] sm:min-w-[66px] rounded-xl sm:rounded-2xl px-2 py-1 sm:px-2.5 sm:py-2">
              <span className="block text-[15px] sm:text-[20px] font-semibold leading-none tabular-nums tracking-[-0.02em] text-[#080808]">
                {item.value}
              </span>
              <span className="mt-0.5 block text-[8.5px] sm:text-[9px] font-semibold tracking-[0.07em] text-[#080808]/45 uppercase">
                {item.unit}
              </span>
            </div>
            {idx < 2 && (
              <span
                aria-hidden="true"
                className="text-sm sm:text-base font-semibold text-[#16A34A]/70"
              >
                :
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Cooldown Elapsed Progress Bar */}
      <div className="relative z-10 mx-auto mt-2 sm:mt-2.5 max-w-xs">
        <div className="h-1 sm:h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06]">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${Math.max(4, countdown.progressPercent)}%`,
              background:
                "linear-gradient(90deg, #16A34A 0%, #22C55E 70%, #C6F536 100%)",
            }}
          />
        </div>
      </div>

      {/* Primary WhatsApp Follow-Up Button */}
      <div className="relative z-10 mt-2.5 sm:mt-3">
        <motion.a
          href={WHATSAPP_BOT_URL}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.985 }}
          transition={{ type: "spring", stiffness: 420, damping: 26 }}
          className="liquid-primary-btn inline-flex h-8.5 sm:h-10.5 w-full items-center justify-center gap-2 rounded-full px-5 text-[12px] sm:text-[13.5px] font-semibold text-white sm:w-auto"
        >
          <WhatsAppIcon className="h-4 w-4 shrink-0" mono />
          <span>Continuer sur WhatsApp</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-85" />
        </motion.a>
      </div>
    </motion.div>
  );
}
