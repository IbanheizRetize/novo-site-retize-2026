"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"

const benefits = [
  { key: "b1", icon: "/para-agencias/icons/radar.svg" },
  { key: "b2", icon: "/para-agencias/icons/chart.svg" },
  { key: "b3", icon: "/para-agencias/icons/book.svg" },
  { key: "b4", icon: "/para-agencias/icons/people.svg" },
  { key: "b5", icon: "/para-agencias/icons/survey.svg" },
  { key: "b6", icon: "/para-agencias/icons/search.svg" },
  { key: "b7", icon: "/para-agencias/icons/target.svg" },
  { key: "b8", icon: "/para-agencias/icons/network.svg" },
]

export function BenefitsSection() {
  const { t } = useI18n()

  return (
    <section id="vantagens" className="bg-white">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:py-[74px]">
        <div className="flex flex-col gap-4">
          <p className="text-[12px] font-bold text-[#4700d1]">{t("plano.benefits.eyebrow")}</p>
          <h2 className="text-[30px] font-bold leading-[1.15] text-[#0f0f0f] lg:text-[43px]">
            {t("plano.benefits.title")}
          </h2>
          <p className="max-w-[1000px] text-[16px] leading-[1.4] text-[#62616b] lg:text-[19px]">
            {t("plano.benefits.desc")}
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 sm:grid sm:grid-cols-2 sm:overflow-visible sm:pb-0 lg:grid-cols-4 lg:gap-6">
          {benefits.map((benefit) => (
            <div
              key={benefit.key}
              className="flex w-[310px] shrink-0 snap-start flex-col gap-3 rounded-lg border border-[#ddd5f3] bg-[#f8f6ff] p-5 sm:w-auto lg:p-6"
            >
              <Image src={benefit.icon} alt="" width={28} height={28} className="h-7 w-7" />
              <p className="text-[18px] font-bold leading-[1.25] text-[#0f0f0f] lg:text-[19px]">
                {t(`plano.benefits.${benefit.key}.title`)}
              </p>
              <p className="text-[14px] leading-[1.3] text-[#62616b]">{t(`plano.benefits.${benefit.key}.desc`)}</p>
              <div className="mt-auto h-px w-full bg-[#e5e5e5]" />
              <p className="text-[13px] font-semibold leading-[1.3] text-[#4700d1]">
                {t(`plano.benefits.${benefit.key}.value`)}
              </p>
            </div>
          ))}
        </div>

        <p className="text-[13px] font-semibold text-[#4700d1] sm:hidden">{t("plano.cases.swipeHint")}</p>

        <a
          href="/para-agencias/adesao"
          onClick={() => trackCtaClick({ cta_id: "plano_benefits_cta", cta_text: t("plano.benefits.cta") })}
          className="inline-flex w-fit items-center rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a00a8]"
        >
          {t("plano.benefits.cta")}
        </a>
      </div>
    </section>
  )
}
