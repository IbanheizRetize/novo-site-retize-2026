"use client"

import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"
import { ConsultantsLink } from "@/components/plano-de-jogo/consultants-link"
import { ParticipantLink } from "@/components/plano-de-jogo/participant-modal"

export function ConversionSection() {
  const { t } = useI18n()

  return (
    <section id="adesao" className="bg-[#100b20]">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:py-[74px]">
        <div className="flex flex-col gap-4">
          <p className="text-[12px] font-bold text-[#cdbcf9]">{t("plano.conversion.eyebrow")}</p>
          <h2 className="max-w-[1000px] text-[30px] font-bold leading-[1.15] text-white lg:text-[43px]">
            {t("plano.conversion.title")}
          </h2>
          <p className="max-w-[1000px] text-[16px] leading-[1.4] text-white lg:text-[19px]">
            {t("plano.conversion.desc")}
          </p>
        </div>

        <div className="flex flex-col items-start gap-4 lg:flex-row lg:items-center lg:gap-[30px]">
          <a
            href="/para-agencias/adesao"
            onClick={() => trackCtaClick({ cta_id: "plano_conversion_primary", cta_text: t("plano.conversion.cta.primary") })}
            className="inline-flex items-center rounded-[28px] bg-white px-5 py-3.5 text-[14px] font-semibold text-[#4700d1] transition-colors hover:bg-[#f0ebff]"
          >
            {t("plano.conversion.cta.primary")}
          </a>
          <ConsultantsLink
            onClick={() => trackCtaClick({ cta_id: "plano_conversion_consultants", cta_text: t("plano.conversion.cta.consultants") })}
            className="cursor-pointer text-[15px] font-semibold text-white underline-offset-4 hover:underline lg:text-[16px]"
          >
            {t("plano.conversion.cta.consultants")}
          </ConsultantsLink>
          <ParticipantLink
            onClick={() => trackCtaClick({ cta_id: "plano_conversion_member", cta_text: t("plano.conversion.cta.member") })}
            className="cursor-pointer text-[14px] font-medium text-[#cdbcf9] underline-offset-4 hover:underline"
          >
            {t("plano.conversion.cta.member")}
          </ParticipantLink>
        </div>
      </div>
    </section>
  )
}
