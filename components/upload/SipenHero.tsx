"use client";

import React from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight, Handshake, Rocket, Star } from "lucide-react";
import { WhatsAppIcon } from "@/components/upload/WhatsAppIcon";
import { WHATSAPP_BOT_URL } from "@/lib/upload-cv";

const BENEFITS = [
  {
    icon: Rocket,
    title: "Boostez votre carrière",
    detail: "Mettez votre profil en avant auprès des acteurs du numérique.",
  },
  {
    icon: Handshake,
    title: "Rencontrez les bons recruteurs",
    detail: "Connectez-vous aux entreprises partenaires du salon.",
  },
  {
    icon: Star,
    title: "Explorez de nouvelles opportunités",
    detail: "Accédez à des postes et missions exclusifs SIPEN 2026.",
  },
] as const;

export function SipenHeroDesktop() {
  return (
    <aside className="relative hidden md:flex md:col-span-5 h-dvh flex-col justify-between overflow-hidden bg-[#080808] text-white border-r border-black/15">
      {/* Full-bleed background exhibition photography */}
      <Image
        src="/images/sipen-salon-bg.jpg"
        alt=""
        fill
        priority
        sizes="42vw"
        className="object-cover object-bottom opacity-45 grayscale-[25%]"
      />

      {/* Deep obsidian gradient overlay for readability */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(170deg, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.72) 48%, rgba(8,8,8,0.94) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Pure CSS blurred radial light halos (green + subtle lime) */}
      <div
        className="pointer-events-none absolute -top-24 -right-20 h-72 w-72 rounded-full opacity-55 blur-3xl lg:h-80 lg:w-80"
        style={{
          background:
            "radial-gradient(circle, rgba(22, 163, 74, 0.72) 0%, rgba(198, 245, 54, 0.25) 45%, transparent 72%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full opacity-55 blur-3xl lg:h-80 lg:w-80"
        style={{
          background:
            "radial-gradient(circle, rgba(198, 245, 54, 0.45) 0%, rgba(22, 163, 74, 0.45) 42%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* Inner Content */}
      <div className="relative z-10 flex h-full flex-col justify-between px-7 py-7 lg:px-10 lg:py-8 xl:px-12 xl:py-9">
        {/* Top-left: Real SIPEN Logo + HYBRIDE 2026 badge */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-wrap items-center gap-3"
        >
          <Image
            src="/images/logo-sipen.webp"
            alt="Logo SIPEN 2026"
            width={1054}
            height={223}
            priority
            className="h-8 w-auto object-contain lg:h-10"
          />
          <span className="inline-flex shrink-0 items-center rounded-full border border-white/15 bg-[#C6F536] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.07em] text-[#080808] uppercase shadow-[0_6px_18px_-6px_rgba(198,245,54,0.75)]">
            HYBRIDE 2026
          </span>
        </motion.div>

        {/* Middle: Headline + Description + 3 Liquid Glass Capsules */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="my-auto py-4"
        >
          <h2 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.03em] lg:text-[38px] xl:text-[44px]">
            <span className="block text-white">Votre talent,</span>
            <span className="block text-[#C6F536]">notre opportunité</span>
          </h2>

          <p className="mt-3 max-w-[330px] text-[13.5px] leading-relaxed text-white/75 lg:mt-4 lg:text-[15px]">
            Déposez votre CV et accédez à des opportunités uniques au SIPEN
            2026.
          </p>

          <ul className="mt-6 space-y-2.5 lg:mt-8 lg:space-y-3">
            {BENEFITS.map(({ icon: Icon, title, detail }, index) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.38,
                  delay: 0.14 + index * 0.07,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="liquid-glass-dark-pill flex items-center gap-3 rounded-2xl px-3.5 py-2.5 transition-colors hover:border-white/25 lg:px-4 lg:py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#C6F536]/30 bg-[#16A34A]/20 text-[#C6F536] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                  <Icon className="h-4 w-4" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold tracking-[-0.01em] text-white lg:text-[14px]">
                    {title}
                  </p>
                  <p className="hidden text-[11.5px] leading-snug text-white/60 lg:block">
                    {detail}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.div>

        {/* Bottom subtle event caption */}
        <div className="flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] text-white/50">
          <span className="truncate">
            Salon International des Professionnels de l&apos;Économie Numérique
          </span>
          <span className="shrink-0 pl-2 font-medium text-white/75">2026</span>
        </div>
      </div>
    </aside>
  );
}

export function SipenHeroMobile() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 w-full shrink-0 overflow-hidden rounded-t-[30px] bg-[#080808] text-white shadow-[inset_0_1.5px_0_rgba(255,255,255,0.28)] md:hidden"
    >
      {/* Background salon photo + glossy obsidian liquid glass wave */}
      <Image
        src="/images/sipen-salon-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-35 grayscale-[20%]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(165deg, rgba(16,24,14,0.82) 0%, rgba(8,8,8,0.88) 55%, rgba(8,8,8,0.96) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Specular curved glass top dome reflection */}
      <div
        className="pointer-events-none absolute -top-10 inset-x-4 h-24 rounded-full opacity-35 blur-md"
        style={{
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.65) 0%, rgba(198,245,54,0.2) 45%, transparent 72%)",
        }}
        aria-hidden="true"
      />

      {/* Translucent green liquid glass orbs on left & right rims (matching mockup) */}
      <div
        className="pointer-events-none absolute -top-8 -left-10 h-28 w-28 rounded-full border border-[#C6F536]/30 opacity-75 blur-[1px]"
        style={{
          background:
            "radial-gradient(circle at 60% 45%, rgba(198,245,54,0.5) 0%, rgba(22,163,74,0.38) 45%, transparent 75%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -top-4 -right-8 h-28 w-28 rounded-full border border-[#C6F536]/35 opacity-75"
        style={{
          background:
            "radial-gradient(circle at 35% 45%, rgba(198,245,54,0.36) 0%, rgba(22,163,74,0.28) 52%, transparent 78%)",
          boxShadow: "inset 0 1px 1px rgba(255,255,255,0.35)",
        }}
        aria-hidden="true"
      />

      {/* Hero Copy + Compact Smoked-Glass WhatsApp Pill */}
      <div className="relative z-10 px-5 pt-3.5 pb-7">
        <h2 className="text-[22px] leading-[1.08] font-bold tracking-[-0.03em]">
          <span className="block text-white">Votre talent,</span>
          <span className="block text-[#C6F536]">notre opportunité</span>
        </h2>

        <p className="mt-1.5 max-w-[270px] text-[11px] leading-snug text-white/80">
          Déposez votre CV et accédez à des opportunités uniques au SIPEN 2026.
        </p>

        <div className="mt-2.5">
          <a
            href={WHATSAPP_BOT_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Continuer sur WhatsApp (+221 78 440 39 39)"
            className="liquid-glass-dark-pill inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] font-medium text-white/95 transition-colors hover:border-[#C6F536]/45"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
            <span>Continuer sur WhatsApp</span>
            <ArrowUpRight className="h-3 w-3 text-[#C6F536]" strokeWidth={2.2} />
          </a>
        </div>
      </div>
    </motion.section>
  );
}
