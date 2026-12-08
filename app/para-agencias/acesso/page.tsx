import type { Metadata } from "next"
import { Header } from "@/components/header"
import { AcessoForm } from "@/components/plano-de-jogo/acesso-form"

export const metadata: Metadata = {
  title: "Retize | Plano de Jogo 2027 — Acesso",
  description: "Acesse a área da sua agência no programa Plano de Jogo 2027 da Retize.",
}

export default function AcessoPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f7f7f8] px-5 pb-20 pt-28">
        <AcessoForm />
      </main>
    </>
  )
}
