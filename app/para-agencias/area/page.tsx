import type { Metadata } from "next"
import { cookies } from "next/headers"
import { Header } from "@/components/header"
import { AreaDashboard } from "@/components/plano-de-jogo/area-dashboard"
import { AcessoForm } from "@/components/plano-de-jogo/acesso-form"
import { SESSION_COOKIE, verifyToken } from "@/lib/plano/session"
import { getOrganization } from "@/lib/rd-crm"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Retize | Plano de Jogo 2027 — Área da agência",
  description: "Área da agência participante do Plano de Jogo 2027 da Retize.",
}

export default async function AreaPage() {
  const store = await cookies()
  const session = verifyToken(store.get(SESSION_COOKIE)?.value)

  if (!session) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-[#f7f7f8] px-5 pb-20 pt-28">
          <AcessoForm />
        </main>
      </>
    )
  }

  let agencyName = "Sua agência"
  try {
    const org = await getOrganization(session.organizationId)
    agencyName = org.name
  } catch (err) {
    console.error("[plano/area] getOrganization", err)
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-[#f7f7f8] px-5 pb-20 pt-28">
        <AreaDashboard agencyName={agencyName} email={session.email} />
      </main>
    </>
  )
}
