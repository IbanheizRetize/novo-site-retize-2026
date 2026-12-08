"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"
import { trackCtaClick } from "@/lib/gtag"

export function SportSection() {
  const { t } = useI18n()

  const stages = [
    { num: "01", key: "s1" },
    { num: "02", key: "s2" },
    { num: "03", key: "s3" },
    { num: "04", key: "s4" },
  ]

  const factors = [
    { icon: "/para-agencias/icons/target.svg", key: "f1" },
    { icon: "/para-agencias/icons/calendar.svg", key: "f2" },
    { icon: "/para-agencias/icons/people.svg", key: "f3" },
    { icon: "/para-agencias/icons/network.svg", key: "f4" },
  ]

  return (
    <section id="esporte" className="bg-white">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:py-[74px]">
        {/* Abertura editorial */}
        <div className="relative overflow-hidden rounded-lg">
          <div className="absolute inset-0">
            <Image
              src="/para-agencias/editorial-esporte.png"
              alt=""
              fill
              sizes="(min-width: 1024px) 1248px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#100b20]/95 to-[#100b20]/40" />
          </div>
          <div className="relative flex min-h-[360px] max-w-[720px] flex-col justify-center gap-4 px-6 py-8 lg:min-h-[370px] lg:px-10 lg:py-[42px]">
            <p className="text-[12px] font-bold text-[#ffce00]">{t("plano.sport.eyebrow")}</p>
            <h2 className="text-[28px] font-bold leading-[1.1] text-white lg:text-[44px]">
              {t("plano.sport.editorial.title")}
            </h2>
            <p className="text-[16px] leading-[1.4] text-white lg:text-[19px]">
              {t("plano.sport.editorial.desc")}
            </p>
          </div>
        </div>

        {/* Jornada */}
        <div className="flex flex-col gap-[18px] rounded-xl bg-[#100b20] p-5 lg:p-6">
          <h3 className="text-[24px] font-bold leading-tight text-white lg:text-[28px]">
            {t("plano.sport.journey.title")}
          </h3>
          <p className="text-[16px] font-semibold leading-snug text-white lg:text-[17px]">
            {t("plano.sport.journey.desc")}
          </p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((stage, i) => {
              const highlight = i === stages.length - 1
              return (
                <div
                  key={stage.key}
                  className={`flex flex-col gap-[10px] rounded-[5px] p-5 lg:h-[275px] ${
                    highlight ? "bg-[#4700d1]" : "bg-[#241745]"
                  }`}
                >
                  <p className="text-[30px] font-bold leading-none text-[#ffce00] lg:text-[34px]">{stage.num}</p>
                  <p className="text-[12px] font-bold text-[#d4c8ff]">{t(`plano.sport.${stage.key}.label`)}</p>
                  <p className="text-[19px] font-bold leading-[1.2] text-white lg:text-[21px]">
                    {t(`plano.sport.${stage.key}.title`)}
                  </p>
                  <p className="text-[14px] leading-[1.3] text-[#e2dcf2] lg:text-[15px]">
                    {t(`plano.sport.${stage.key}.desc`)}
                  </p>
                  <p className="mt-auto text-[13px] font-semibold text-[#ffce00]">
                    {t(`plano.sport.${stage.key}.business`)}
                  </p>
                </div>
              )
            })}
          </div>
          <p className="text-[15px] leading-[1.3] text-[#cdbcf9] lg:text-[16px]">{t("plano.sport.journey.footer")}</p>
        </div>

        {/* Fatores */}
        <div className="flex flex-col gap-6">
          <h3 className="text-[24px] font-bold leading-tight text-[#141123] lg:text-[28px]">
            {t("plano.sport.factors.title")}
          </h3>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {factors.map((factor) => (
              <div key={factor.key} className="flex flex-col gap-[10px]">
                <div className="h-[2px] w-full bg-[#4700d1]" />
                <Image src={factor.icon} alt="" width={28} height={28} className="h-7 w-7" />
                <p className="text-[20px] font-bold leading-[1.25] text-[#0f0f0f]">
                  {t(`plano.sport.${factor.key}.title`)}
                </p>
                <p className="text-[15px] leading-[1.3] text-[#62616b]">
                  {t(`plano.sport.${factor.key}.desc`)}
                </p>
                <p className="text-[13px] font-semibold text-[#4700d1]">
                  {t(`plano.sport.${factor.key}.tag`)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Duas estratégias */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { key: "e1", tone: "bg-[#100b20]" },
            { key: "e2", tone: "bg-[#4700d1]" },
          ].map((strategy) => (
            <div key={strategy.key} className={`flex flex-col gap-3 rounded-[2px] px-7 py-6 ${strategy.tone}`}>
              <p className="text-[12px] font-bold text-[#ffce00]">{t(`plano.sport.${strategy.key}.tag`)}</p>
              <p className="text-[22px] font-bold leading-[1.25] text-white lg:text-[26px]">
                {t(`plano.sport.${strategy.key}.title`)}
              </p>
              <p className="text-[15px] leading-[1.3] text-[#f0ebfa] lg:text-[16px]">
                {t(`plano.sport.${strategy.key}.desc`)}
              </p>
              <p className="text-[13px] font-semibold text-[#ffce00]">{t(`plano.sport.${strategy.key}.pointers`)}</p>
            </div>
          ))}
        </div>

        {/* Inventário + CTA */}
        <div className="flex flex-col gap-3">
          <p className="text-[22px] font-bold leading-tight text-[#0f0f0f] lg:text-[25px]">
            {t("plano.sport.inventory.title")}
          </p>
          <p className="text-[15px] font-medium leading-snug text-[#62616b] lg:text-[17px]">
            {t("plano.sport.inventory.desc")}
          </p>
        </div>

        <a
          href="/para-agencias/adesao"
          onClick={() => trackCtaClick({ cta_id: "plano_sport_cta", cta_text: t("plano.sport.cta") })}
          className="inline-flex w-fit items-center rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#3a00a8]"
        >
          {t("plano.sport.cta")}
        </a>
      </div>
    </section>
  )
}
