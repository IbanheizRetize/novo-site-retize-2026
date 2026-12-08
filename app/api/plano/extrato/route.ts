import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { Resend } from "resend"
import { z } from "zod"
import { SESSION_COOKIE, verifyToken } from "@/lib/plano/session"
import { PLANO_NOTIFY_EMAIL, renderNotificationEmail } from "@/lib/plano/notify"
import { renderExtratoEmail } from "@/lib/plano/extrato-email"
import { buildExtrato } from "@/lib/plano/extrato"
import { getDb } from "@/lib/firebase"
import { findOrganizationByCnpj, getOrganization, normalizeCnpj } from "@/lib/rd-crm"

export const dynamic = "force-dynamic"

const schema = z.object({
  cnpj: z.string().optional(),
  email: z.string().email().optional(),
  // mantidos para compatibilidade, mas o extrato é sempre consolidado
  scope: z.string().optional(),
  advertiser: z.string().optional(),
})

function hostnameOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase()
  } catch {
    return null
  }
}

function formatCnpj(digits: string): string {
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 })
    }
    const data = parsed.data
    const scopeLabel = "Visão consolidada"

    const store = await cookies()
    const session = verifyToken(store.get(SESSION_COOKIE)?.value)
    const db = getDb()

    let agencyId = ""
    let agencyName = ""
    let requesterEmail = ""
    let cnpjLabel = ""

    if (session) {
      agencyId = session.organizationId
      requesterEmail = session.email
      try {
        const org = await getOrganization(agencyId)
        agencyName = org.name
      } catch {
        const ag = await db.collection("agencias").doc(agencyId).get()
        agencyName = String(ag.data()?.razaoSocial ?? ag.data()?.nomeFantasia ?? "Sua agência")
      }
    } else {
      if (!data.cnpj || !data.email) {
        return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 })
      }
      const cnpjDigits = normalizeCnpj(data.cnpj)
      if (cnpjDigits.length !== 14) {
        return NextResponse.json({ ok: false, error: "invalid_cnpj" }, { status: 400 })
      }
      cnpjLabel = formatCnpj(cnpjDigits)
      requesterEmail = data.email
      const emailLower = data.email.trim().toLowerCase()
      const emailDomain = emailLower.split("@")[1] ?? ""

      // 1) Firestore (fonte da verdade)
      const agSnap = await db.collection("agencias").where("cnpj", "==", cnpjLabel).limit(1).get()
      if (!agSnap.empty) {
        const agDoc = agSnap.docs[0]
        const ag = agDoc.data()
        agencyId = agDoc.id
        agencyName = String(ag.razaoSocial ?? ag.nomeFantasia ?? "Agência")
        const site = String(ag.site ?? "")

        const adSnap = await db.collection("adesoes").where("agencyId", "==", agencyId).get()
        const responsavelEmails = adSnap.docs
          .map((d) => String(d.data().email ?? "").toLowerCase())
          .filter(Boolean)
        const responsavelDomains = new Set(responsavelEmails.map((e) => e.split("@")[1]).filter(Boolean))
        const siteDomain = site ? hostnameOf(site) : null

        const ok =
          responsavelEmails.includes(emailLower) ||
          (emailDomain && responsavelDomains.has(emailDomain)) ||
          (siteDomain && emailDomain === siteDomain)

        if (!ok) {
          return NextResponse.json({ ok: false, error: "email_domain_mismatch" }, { status: 403 })
        }
      } else {
        // 2) Fallback: RD Station
        const org = await findOrganizationByCnpj(cnpjDigits)
        if (!org) {
          return NextResponse.json({ ok: false, error: "agency_not_found" }, { status: 404 })
        }
        const detail = await getOrganization(org.id)
        const contactEmails = (detail.contacts ?? [])
          .flatMap((c) => (c.emails ?? []).map((e) => (e.email ?? "").toLowerCase()))
          .filter(Boolean)
        const contactDomains = new Set(contactEmails.map((e) => e.split("@")[1]).filter(Boolean))
        const orgDomain = detail.url ? hostnameOf(detail.url) : null
        const ok =
          contactEmails.includes(emailLower) ||
          (emailDomain && contactDomains.has(emailDomain)) ||
          (orgDomain && emailDomain === orgDomain)
        if (!ok) {
          return NextResponse.json({ ok: false, error: "email_domain_mismatch" }, { status: 403 })
        }
        agencyId = org.id
        agencyName = detail.name
      }
    }

    // Dados financeiros no Firestore (sempre consolidado)
    let aportes: Array<Record<string, unknown>> = []
    let campanhas: Array<Record<string, unknown>> = []
    try {
      const [aportesSnap, campanhasSnap] = await Promise.all([
        db.collection("aportes").where("ID_RD_Agencia", "==", agencyId).get(),
        db.collection("campanhas").where("ID_RD_Agencia", "==", agencyId).get(),
      ])
      aportes = aportesSnap.docs.map((d: { data: () => Record<string, unknown> }) => d.data())
      campanhas = campanhasSnap.docs.map((d: { data: () => Record<string, unknown> }) => d.data())
    } catch (e) {
      console.error("[plano/extrato] firestore dados", e)
    }

    const generatedAt = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    const extrato = buildExtrato({ agencyName, cnpj: cnpjLabel, scopeLabel, generatedAt, aportes, campanhas })
    const extratoHtml = renderExtratoEmail(extrato)

    const key = process.env.RESEND_API_KEY
    if (key) {
      const resend = new Resend(key)
      await resend.emails
        .send({
          from: "Retize <do-no-reply@retize.com.br>",
          to: requesterEmail,
          subject: `Seu extrato Plano de Jogo | ${agencyName}`,
          html: extratoHtml,
        })
        .catch((e) => console.error("[plano/extrato] resend extrato", e))

      await resend.emails
        .send({
          from: "Retize <do-no-reply@retize.com.br>",
          to: PLANO_NOTIFY_EMAIL,
          subject: `Extrato enviado — ${agencyName}`,
          html: renderNotificationEmail({
            heading: "Extrato enviado ao solicitante",
            intro: "O extrato consolidado foi gerado a partir do Firestore e enviado por e-mail.",
            rows: [
              { label: "Agência", value: agencyName },
              { label: "CNPJ", value: cnpjLabel || "—" },
              { label: "Solicitante", value: requesterEmail },
              { label: "Visão", value: scopeLabel },
              { label: "Campanhas", value: String(extrato.summary.campaignCount) },
            ],
            footer: "Envio automático do extrato do Plano de Jogo 2027.",
          }),
        })
        .catch((e) => console.error("[plano/extrato] resend interno", e))
    }

    return NextResponse.json({ ok: true, summary: extrato.summary, campaigns: extrato.summary.campaignCount })
  } catch (err) {
    console.error("[plano/extrato]", err)
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 })
  }
}
