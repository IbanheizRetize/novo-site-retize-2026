import type { Metadata } from "next"
import { Header } from "@/components/header"
import { SiteFooter } from "@/components/site-footer"
import { HeroSection } from "@/components/plano-de-jogo/hero-section"
import { ActivationSection } from "@/components/plano-de-jogo/activation-section"
import { NetworkSection } from "@/components/plano-de-jogo/network-section"
import { SportSection } from "@/components/plano-de-jogo/sport-section"
import { CasesSection } from "@/components/plano-de-jogo/cases-section"
import { InvestmentSection } from "@/components/plano-de-jogo/investment-section"
import { BenefitsSection } from "@/components/plano-de-jogo/benefits-section"
import { ConversionSection } from "@/components/plano-de-jogo/conversion-section"
import { ScrollTracker } from "@/components/analytics/scroll-tracker"

export const metadata: Metadata = {
  title: "Retize | Plano de Jogo 2027 | Para Agências",
  description:
    "Programa Plano de Jogo 2027 da Retize para agências: antecipe investimentos, transforme orçamento de mídia em créditos e ative campanhas esportivas com condições comerciais exclusivas.",
}

export default function ParaAgenciasPage() {
  return (
    <>
      <ScrollTracker
        page="para_agencias"
        sections={["hero", "possibilidades", "network", "esporte", "cases", "investimento", "vantagens", "adesao"]}
      />
      <Header />
      <main>
        <HeroSection />
        <ActivationSection />
        <NetworkSection />
        <SportSection />
        <CasesSection />
        <InvestmentSection />
        <BenefitsSection />
        <ConversionSection />
      </main>
      <SiteFooter />
    </>
  )
}
