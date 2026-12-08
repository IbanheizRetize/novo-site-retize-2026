"use client"

import Image from "next/image"
import { useI18n } from "@/lib/i18n/context"
import { LocalizedLink } from "@/components/ui/localized-link"

const logos = [
  { name: "Flamengo", src: "/para-agencias/logos/flamengo.png" },
  { name: "Grêmio", src: "/logos/gremio.png" },
  { name: "Atlético-MG", src: "/logos/atletico-mg.png" },
  { name: "Cruzeiro", src: "/logos/cruzeiro.png" },
  { name: "Vasco da Gama", src: "/logos/vasco.png" },
  { name: "Portuguesa", src: "/logos/portuguesa.png" },
  { name: "CBV", src: "/logos/cbv.png" },
  { name: "LNF", src: "/para-agencias/logos/lnf.png" },
  { name: "Grande Prêmio", src: "/logos/grande-premio.png" },
  { name: "LOUD.GG", src: "/logos/loud.png" },
]

function CtaLink({ className = "" }: { className?: string }) {
  const { t } = useI18n()
  return (
    <LocalizedLink
      href="/marcas-anunciantes"
      className={`inline-flex items-center gap-2 text-[14px] font-semibold text-[#4700d1] hover:underline lg:text-[16px] ${className}`}
    >
      {t("plano.network.cta")}
      <span aria-hidden="true">→</span>
    </LocalizedLink>
  )
}

export function NetworkSection() {
  const { t } = useI18n()

  return (
    <section id="network" className="border-y border-[#e9e6f0] bg-white">
      <div className="mx-auto flex max-w-[1248px] flex-col gap-[22px] px-5 py-10 lg:px-0 lg:py-16">
        <div className="flex flex-col gap-[28px] lg:flex-row lg:items-center lg:gap-12">
          <div className="flex w-full flex-col gap-[18px] lg:w-[460px] lg:shrink-0">
            <p className="text-[12px] font-bold text-[#4700d1]">{t("plano.network.eyebrow")}</p>
            <h2 className="text-[30px] font-bold leading-[1.1] text-[#141123] lg:text-[37px]">
              {t("plano.network.title")}
            </h2>
            <p className="text-[15px] leading-[1.4] text-[#54505f] lg:text-[17px]">
              {t("plano.network.description")}
            </p>
            <CtaLink className="hidden lg:inline-flex" />
          </div>

          <div className="grid w-full grid-cols-5 gap-y-[14px] lg:w-[740px] lg:gap-y-[22px]">
            {logos.map((logo) => (
              <div key={logo.name} className="flex flex-col items-center gap-2 lg:gap-3">
                <div className="relative h-[58px] w-[61px] lg:h-[105px] lg:w-[132px]">
                  <Image
                    src={logo.src}
                    alt={logo.name}
                    fill
                    sizes="(min-width: 1024px) 132px, 61px"
                    className="object-contain"
                  />
                </div>
                <span className="text-center text-[10px] font-medium text-[#333041] lg:text-[13px]">
                  {logo.name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <CtaLink className="lg:hidden" />

        <p className="text-[11px] leading-[1.4] text-[#716b7c] lg:text-[12px]">
          {t("plano.network.disclaimer")}
        </p>
      </div>
    </section>
  )
}
