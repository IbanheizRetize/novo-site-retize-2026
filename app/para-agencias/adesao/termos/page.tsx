import type { Metadata } from "next"
import { Header } from "@/components/header"
import { TermsBody } from "@/components/plano-de-jogo/terms-body"

export const metadata: Metadata = {
  title: "Retize | Termos de Adesão — Plano de Jogo 2027",
  description: "Termos de adesão ao programa Plano de Jogo 2027 da Retize.",
}

export default function TermosPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-white px-5 pb-24 pt-28">
        <article className="mx-auto max-w-[760px] text-[#141123]">
          <p className="text-[12px] font-bold tracking-[0.04em] text-[#4700d1]">PLANO DE JOGO 2027</p>
          <h1 className="mt-3 text-[32px] font-bold leading-tight">Termo de Adesão</h1>
          <div className="mt-8">
            <TermsBody compact={false} />
          </div>
        </article>
      </main>
    </>
  )
}
