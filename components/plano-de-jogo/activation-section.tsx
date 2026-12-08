"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"

const CARDS = [
  { key: "c1", img: "/para-agencias/possibilidades/varejo.png" },
  { key: "c2", img: "/para-agencias/possibilidades/financeiro.png" },
  { key: "c3", img: "/para-agencias/possibilidades/alimentos.png" },
]

export function ActivationSection() {
  const { t } = useI18n()

  return (
    <section id="possibilidades" className="bg-white">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[30px] px-5 py-16 lg:px-0 lg:pt-[66px] lg:pb-14">
        <div className="flex flex-col gap-4">
          <p className="text-[12px] font-bold text-[#4700d1]">{t("plano.activation.eyebrow")}</p>
          <h2 className="text-[32px] font-bold leading-[1.1] text-[#151225] lg:text-[42px]">
            {t("plano.activation.title1")}
            <br />
            {t("plano.activation.title2")}
          </h2>
          <p className="max-w-[1000px] text-[16px] leading-[1.4] text-[#514d62] lg:text-[17px]">
            {t("plano.activation.desc")}
          </p>
        </div>

        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:pb-0 lg:grid-cols-3">
          {CARDS.map((card, i) => {
            const results = t(`plano.activation.${card.key}.results`).split("|")
            return (
              <article key={card.key} className="flex w-[300px] shrink-0 snap-start flex-col gap-[18px] md:h-full md:w-auto">
                <div className="flex flex-1 flex-col gap-[18px]">
                  <div className="relative aspect-[400/248] overflow-hidden rounded-[12px]">
                    <Image
                      src={card.img}
                      alt={t(`plano.activation.${card.key}.tag`)}
                      fill
                      sizes="(min-width: 1024px) 400px, 100vw"
                      className="object-cover"
                    />
                    <span className="absolute left-[14px] top-[14px] rounded-[5px] bg-[rgba(10,8,26,0.8)] px-[11px] py-[7px] text-[13px] font-bold text-white">
                      0{i + 1}
                    </span>
                  </div>

                  <p className="text-[11px] font-bold text-[#4700d1]">{t(`plano.activation.${card.key}.tag`)}</p>
                  <p className="text-[22px] font-bold leading-[1.15] text-[#151225] lg:text-[26px]">
                    {t(`plano.activation.${card.key}.title`)}
                  </p>
                  <p className="text-[15px] leading-[1.4] text-[#514d62]">{t(`plano.activation.${card.key}.desc`)}</p>
                </div>

                <div className="rounded-[8px] bg-[#f6f1ff] px-4 py-[17px]">
                  <p className="text-[10px] font-bold tracking-[0.04em] text-[#4700d1]">{t("plano.activation.results")}</p>
                  <ul className="mt-2.5 flex flex-col gap-[10px]">
                    {results.map((result, idx) => (
                      <li key={idx} className="flex items-center gap-[9px] text-[13px] font-medium leading-snug text-[#151225]">
                        <span className="h-[15px] w-[3px] shrink-0 rounded-[1.5px] bg-[#4700d1]" />
                        {result}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <p className="text-[13px] font-semibold text-[#4700d1]">{t("plano.activation.swipeHint")}</p>
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4 animate-pulse text-[#4700d1]"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </div>

        <p className="text-[12px] leading-[1.4] text-[#777083]">{t("plano.activation.disclaimer")}</p>
      </div>
    </section>
  )
}
