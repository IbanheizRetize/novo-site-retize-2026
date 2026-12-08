"use client"

import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"

export function InvestmentSection() {
  const { t } = useI18n()

  const conditions = ["aporte", "recarga", "min", "bv"]
  const steps = ["1", "2", "3"]

  return (
    <section id="investimento" className="bg-[#ece4fe]">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:py-[74px]">
        <div className="flex flex-col gap-4">
          <p className="text-[12px] font-bold text-[#4700d1]">{t("plano.invest.eyebrow")}</p>
          <h2 className="text-[30px] font-bold leading-[1.15] text-[#0f0f0f] lg:text-[43px]">
            {t("plano.invest.title")}
          </h2>
          <p className="max-w-[1000px] text-[16px] leading-[1.4] text-[#62616b] lg:text-[19px]">
            {t("plano.invest.desc")}
          </p>
        </div>

        <div className="flex flex-col gap-[14px] rounded-[20px] bg-[#4700d1] p-6">
          <p className="text-[12px] font-bold text-[#cdbcf9]">{t("plano.invest.wallet.eyebrow")}</p>
          <p className="text-[32px] font-bold leading-[1.1] text-white lg:text-[44px]">
            {t("plano.invest.wallet.amount")}
          </p>
          <p className="text-[20px] font-bold leading-tight text-white lg:text-[26px]">
            {t("plano.invest.wallet.total")}
          </p>
          <div className="flex gap-[6px]">
            <div className="h-[14px] w-[71.4%] rounded-[7px] bg-white" />
            <div className="h-[14px] w-[28.6%] rounded-[7px] bg-[#ffce00]" />
          </div>
          <p className="text-[12px] leading-snug text-[#cdbcf9] lg:text-[13px]">{t("plano.invest.wallet.note")}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {conditions.map((key) => (
            <div key={key} className="flex flex-col gap-3 rounded-2xl border border-[#e5e5e5] bg-white p-5 lg:p-6">
              <p className="text-[24px] font-bold leading-none text-[#4700d1] lg:text-[30px]">
                {t(`plano.invest.${key}.value`)}
              </p>
              <p className="text-[13px] font-medium text-[#0f0f0f] lg:text-[14px]">{t(`plano.invest.${key}.label`)}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-6">
          {steps.map((n) => (
            <div key={n} className="flex flex-col gap-3 rounded-2xl border border-[#e5e5e5] bg-white p-6">
              <p className="text-[26px] font-bold leading-none text-[#4700d1] lg:text-[28px]">0{n}</p>
              <p className="text-[19px] font-bold leading-tight text-[#0f0f0f] lg:text-[20px]">
                {t(`plano.invest.how.${n}.title`)}
              </p>
              <p className="text-[14px] leading-snug text-[#62616b] lg:text-[15px]">
                {t(`plano.invest.how.${n}.desc`)}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <p className="text-[19px] font-bold leading-tight text-[#0f0f0f] lg:text-[20px]">
            {t("plano.invest.validity.title")}
          </p>
          <p className="text-[14px] leading-snug text-[#62616b] lg:text-[15px]">{t("plano.invest.validity.desc")}</p>
          <p className="text-[14px] font-semibold text-[#4700d1]">{t("plano.invest.validity.terms")}</p>
        </div>

        <a
          href="/para-agencias/adesao"
          onClick={() => trackCtaClick({ cta_id: "plano_invest_cta", cta_text: t("plano.invest.cta") })}
          className="inline-flex w-fit items-center rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a00a8]"
        >
          {t("plano.invest.cta")}
        </a>
      </div>
    </section>
  )
}
