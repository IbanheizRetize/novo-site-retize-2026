"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"
import { ConsultantsLink } from "@/components/plano-de-jogo/consultants-link"
import { ParticipantLink } from "@/components/plano-de-jogo/participant-modal"

export function HeroSection() {
  const { t } = useI18n()

  return (
    <section id="hero" className="relative isolate overflow-hidden bg-[#090718]">
      <div className="absolute inset-0 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[718px]">
        <Image
          src="/para-agencias/prancheta-tatica.png"
          alt={t("plano.hero.artAlt")}
          fill
          priority
          sizes="(min-width: 1024px) 718px, 100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="absolute inset-0 bg-[#090718]/85 lg:bg-black/[0.08]" />
      <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-[150px] bg-gradient-to-r from-[#090718] to-transparent lg:left-[calc(100%-718px)] lg:block" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[85px] bg-gradient-to-b from-transparent to-[#090718] lg:hidden" />

      <div className="relative mx-auto flex min-h-[735px] w-full max-w-[1440px] items-center px-5 pb-12 pt-[108px] lg:min-h-[690px] lg:px-24 lg:pb-[87px] lg:pt-[152px]">
        <div className="flex w-full max-w-[670px] flex-col gap-5 lg:gap-6">
          <p className="text-[12px] font-bold uppercase leading-[1.25] tracking-[0.04em] text-[#cdbcf9]">
            {t("plano.hero.eyebrow")}
          </p>

          <h1 className="text-[46px] font-bold leading-[1.05] text-white lg:text-[78px] lg:leading-[1.1]">
            {t("plano.hero.title")}
          </h1>

          <p className="text-[26px] font-bold leading-[1.25] text-white lg:text-[32px]">
            <span className="block">{t("plano.hero.subtitle1")}</span>
            <span className="block">{t("plano.hero.subtitle2")}</span>
          </p>

          <p className="max-w-[620px] text-[16px] font-normal leading-[1.35] text-white lg:text-[18px] lg:leading-[1.3]">
            {t("plano.hero.description")}
          </p>

          <div className="flex flex-col gap-[7px]">
            <p className="text-[23px] font-bold leading-[1.2] text-[#ffce00] lg:text-[30px]">
              {t("plano.hero.offer.title")}
            </p>
            <p className="text-[15px] font-medium leading-[1.3] text-white lg:text-[16px]">
              {t("plano.hero.offer.desc")}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:gap-[14px]">
            <a
              href="/para-agencias/adesao"
              onClick={() => trackCtaClick({ cta_id: "plano_hero_primary", cta_text: t("plano.hero.cta.primary") })}
              className="inline-flex items-center rounded-[28px] bg-white px-5 py-3.5 text-[14px] font-semibold text-[#4700d1] transition-colors hover:bg-[#f0ebff]"
            >
              {t("plano.hero.cta.primary")}
            </a>
            <ParticipantLink
              onClick={() => trackCtaClick({ cta_id: "plano_hero_member", cta_text: t("plano.hero.cta.member") })}
              className="cursor-pointer text-[14px] font-semibold text-white underline-offset-4 hover:underline lg:text-[13px]"
            >
              {t("plano.hero.cta.member")}
            </ParticipantLink>
            <ConsultantsLink
              onClick={() => trackCtaClick({ cta_id: "plano_hero_consultants", cta_text: t("plano.hero.cta.consultants") })}
              className="cursor-pointer text-[14px] font-medium text-[#cdbcf9] underline-offset-4 hover:underline lg:text-[13px] lg:text-white"
            >
              {t("plano.hero.cta.consultants")}
            </ConsultantsLink>
          </div>

          <p className="text-[12px] leading-[1.3] text-white/80">
            {t("plano.hero.disclaimer")}
          </p>
        </div>
      </div>
    </section>
  )
}
