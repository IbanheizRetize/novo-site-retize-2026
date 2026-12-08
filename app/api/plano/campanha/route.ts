import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { Resend } from "resend"
import { z } from "zod"
import { SESSION_COOKIE, verifyToken } from "@/lib/plano/session"
import { PLANO_OWNER_ID, PLANO_STAGE_ID } from "@/lib/plano/config"
import { PLANO_NOTIFY_EMAIL, renderNotificationEmail } from "@/lib/plano/notify"
import { createPlanoDeal, getOrganization } from "@/lib/rd-crm"

export const dynamic = "force-dynamic"

const schema = z.object({
  advertiser: z.string().min(2),
  objectives: z.string().min(2),
  period: z.string().optional().default(""),
  investment: z.string().optional().default(""),
  context: z.string().optional().default(""),
})

export async function POST(request: Request) {
  try {
    const store = await cookies()
    const session = verifyToken(store.get(SESSION_COOKIE)?.value)
    if (!session) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 })
    }

    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 })
    }
    const data = parsed.data

    const org = await getOrganization(session.organizationId)

    const deal = await createPlanoDeal({
      organizationId: session.organizationId,
      dealName: `Campanha — ${org.name} — ${data.advertiser}`,
      stageId: PLANO_STAGE_ID,
      ownerId: PLANO_OWNER_ID,
      contact: { name: session.email, email: session.email },
    })

    const key = process.env.RESEND_API_KEY
    if (key) {
      const resend = new Resend(key)
      await resend.emails
        .send({
          from: "Retize <do-no-reply@retize.com.br>",
          to: PLANO_NOTIFY_EMAIL,
          subject: `Solicitação de campanha — ${org.name}`,
          html: renderNotificationEmail({
            heading: "Nova solicitação de campanha",
            intro: `${org.name} enviou um briefing de campanha pelo Plano de Jogo.`,
            rows: [
              { label: "Agência", value: org.name },
              { label: "Solicitante", value: session.email },
              { label: "Anunciante", value: data.advertiser },
              { label: "Objetivos", value: data.objectives },
              { label: "Período", value: data.period || "não informado" },
              { label: "Investimento", value: data.investment || "não informado" },
              { label: "Contexto", value: data.context || "—" },
              { label: "Negociação (CRM)", value: deal.id },
            ],
            footer: "SLA: retorno à agência em até 24h. Negociação criada no RD Station CRM (etapa Decisão).",
          }),
        })
        .catch((e) => console.error("[plano/campanha] resend", e))
    }

    return NextResponse.json({ ok: true, dealId: deal.id })
  } catch (err) {
    console.error("[plano/campanha]", err)
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 })
  }
}
