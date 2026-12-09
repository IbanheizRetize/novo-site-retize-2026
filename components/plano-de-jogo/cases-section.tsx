"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"

const cards = [
  { key: "c1", headerBg: "bg-[#262052]" },
  { key: "c2", headerBg: "bg-[#301653]" },
  { key: "c3", headerBg: "bg-[#262052]" },
]

function CaseLogos({ id }: { id: string }) {
  if (id === "c2") {
    return (
      <>
        <div className="flex size-[50px] shrink-0 items-center justify-center overflow-hidden bg-white">
          <Image src="/para-agencias/cases/burgerking.svg" alt="Burger King" width={42} height={42} className="size-[42px]" />
        </div>
        <div className="relative h-[50px] w-[142px] shrink-0">
          <Image src="/para-agencias/cases/atletico.png" alt="Atlético-MG" fill sizes="142px" className="object-contain" />
        </div>
      </>
    )
  }
  const src = id === "c1" ? "/para-agencias/cases/carrefour.png" : "/para-agencias/cases/unifecaf.png"
  const width = id === "c1" ? "w-[238px]" : "w-[187px]"
  const alt = id === "c1" ? "Banco Carrefour, Portuguesa e Máquina do Esporte" : "UniFECAF e CBV"
  return (
    <div className={`relative h-[50px] ${width}`}>
      <Image src={src} alt={alt} fill sizes="238px" className="object-contain object-left" />
    </div>
  )
}

export function CasesSection() {
  const { t } = useI18n()

  return (
    <section id="cases" className="bg-[#f7f7f8]">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:py-[74px]">
        <div className="flex flex-col gap-4">
          <p className="text-[12px] font-bold text-[#4700d1]">{t("plano.cases.eyebrow")}</p>
          <h2 className="max-w-[1000px] text-[30px] font-bold leading-[1.15] text-[#0f0f0f] lg:text-[43px]">
            {t("plano.cases.title")}
          </h2>
          <p className="max-w-[1000px] text-[16px] leading-[1.4] text-[#62616b] lg:text-[19px]">
            {t("plano.cases.desc")}
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.key}
              className="flex w-[310px] shrink-0 snap-start flex-col overflow-hidden rounded-[2px] border border-[#d8d3e1] bg-white md:w-auto"
            >
              <div className={`flex h-[132px] flex-col gap-3 px-[22px] pb-4 pt-[18px] ${card.headerBg}`}>
                <p className="text-[13px] font-semibold text-white">{t(`plano.cases.${card.key}.title`)}</p>
                <div className="flex items-center gap-[10px]">
                  <CaseLogos id={card.key} />
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 px-[22px] py-5">
                <div>
                  <p className="text-[26px] font-bold leading-[1.15] text-[#4700d1] lg:text-[30px]">
                    {t(`plano.cases.${card.key}.number`)}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-[#666071]">
                    {t(`plano.cases.${card.key}.numberSub`)}
                  </p>
                </div>

                <div className="flex flex-col gap-[10px] lg:min-h-[164px]">
                  <p className="text-[20px] font-bold leading-[1.2] text-[#171324] lg:text-[21px]">
                    {t(`plano.cases.${card.key}.challenge`)}
                  </p>
                  <p className="text-[14px] leading-[1.4] text-[#4d4857]">
                    {t(`plano.cases.${card.key}.challengeDesc`)}
                  </p>
                </div>

                <div className="h-px w-full bg-[#ded9e8]" />

                <div className="flex flex-col gap-[7px] lg:min-h-[120px]">
                  <p className="text-[10px] font-bold text-[#716b7c]">{t("plano.cases.mediaStrategy")}</p>
                  <p className="text-[14px] leading-[1.4] text-[#4d4857]">{t(`plano.cases.${card.key}.strategy`)}</p>
                </div>

                <div className="bg-[#f0ebfb] px-[13px] py-3 lg:min-h-[116px]">
                  <p className="text-[10px] font-bold text-[#4700d1]">{t("plano.cases.campaignHighlight")}</p>
                  <p className="mt-1 text-[13px] font-semibold leading-[1.4] text-[#34215c]">
                    {t(`plano.cases.${card.key}.evidence`)}
                  </p>
                </div>

                <div className="flex flex-col gap-[7px]">
                  <p className="text-[10px] font-bold text-[#4700d1]">{t("plano.cases.valueLabel")}</p>
                  <p className="text-[14px] leading-[1.4] text-[#4d4857]">{t(`plano.cases.${card.key}.value`)}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="text-[13px] font-semibold text-[#4700d1] md:hidden">{t("plano.cases.swipeHint")}</p>

        <p className="text-[12px] leading-[1.4] text-[#716b7c]">{t("plano.cases.disclaimer")}</p>

        <div className="flex flex-col gap-3">
          <p className="text-[22px] font-bold leading-tight text-[#0f0f0f] lg:text-[28px]">{t("plano.cases.sla.title")}</p>
          <p className="text-[16px] font-semibold leading-snug text-[#4700d1] lg:text-[18px]">
            {t("plano.cases.sla.steps")}
          </p>
          <p className="text-[15px] leading-snug text-[#62616b] lg:text-[16px]">{t("plano.cases.sla.desc")}</p>
        </div>

        <a
          href="/para-agencias/adesao"
          onClick={() => trackCtaClick({ cta_id: "plano_cases_cta", cta_text: t("plano.cases.cta") })}
          className="inline-flex w-fit items-center rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a00a8]"
        >
          {t("plano.cases.cta")}
        </a>
      </div>
    </section>
  )
}
