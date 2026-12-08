import type { Metadata } from "next"
import { PlanoFlow } from "@/components/plano-de-jogo/plano-flow"

export const metadata: Metadata = {
  title: "Retize | Plano de Jogo 2027 — Adesão",
  description:
    "Faça a adesão da sua agência ao Plano de Jogo 2027 da Retize. Identifique sua agência e aceite os termos do programa.",
}

export default function AdesaoPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0a0819] px-4 py-10">
      <PlanoFlow />
    </main>
  )
}
