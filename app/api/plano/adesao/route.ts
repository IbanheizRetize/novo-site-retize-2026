import { NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { Resend } from "resend"
import { z } from "zod"
import { FieldValue } from "firebase-admin/firestore"
import { PLANO_OWNER_ID, PLANO_STAGE_ID, TERMS_VERSION } from "@/lib/plano/config"
import { computeTermsHash } from "@/lib/plano/terms"
import { PLANO_NOTIFY_EMAIL, renderNotificationEmail } from "@/lib/plano/notify"
import { getDb } from "@/lib/firebase"
import { upsertAgencyRow } from "@/lib/plano/sheets-server"
import {
  createOrganization,
  createPlanoDeal,
  findOrganizationByCnpj,
  normalizeCnpj,
  updateOrganization,
} from "@/lib/rd-crm"

export const dynamic = "force-dynamic"

const schema = z.object({
  cnpj: z.string(),
  razaoSocial: z.string().min(2),
  nomeFantasia: z.string().optional().default(""),
  site: z.string().optional().default(""),
  responsavel: z.string().optional().default(""),
  email: z.string().email(),
  cargo: z.string().optional().default(""),
  telefone: z.string().optional().default(""),
  acceptTerms: z.boolean(),
  fingerprint: z.string().max(128).optional().default(""),
})

function formatCnpj(digits: string): string {
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
}

function clientMeta(request: Request) {
  const h = request.headers
  const xff = h.get("x-forwarded-for") ?? ""
  const ip = (xff.split(",")[0] || h.get("cf-connecting-ip") || h.get("x-real-ip") || "").trim()
  return {
    ip,
    userAgent: h.get("user-agent") ?? "",
    acceptLanguage: h.get("accept-language") ?? "",
  }
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid", issues: parsed.error.flatten() }, { status: 400 })
    }

    const data = parsed.data
    if (!data.acceptTerms) {
      return NextResponse.json({ ok: false, error: "terms_required" }, { status: 400 })
    }

    const cnpj = normalizeCnpj(data.cnpj)
    if (cnpj.length !== 14) {
      return NextResponse.json({ ok: false, error: "invalid_cnpj" }, { status: 400 })
    }

    const agencyName = (data.razaoSocial || data.nomeFantasia).trim()
    const responsavel = (data.responsavel || data.email.split("@")[0] || "").trim()

    let org = await findOrganizationByCnpj(cnpj)
    if (!org) {
      org = await createOrganization({
        name: agencyName,
        url: data.site || undefined,
        cnpj,
      })
    } else if (data.site) {
      try {
        await updateOrganization(org.id, { url: data.site })
      } catch (e) {
        console.error("[plano/adesao] updateOrganization", e)
      }
    }

    const deal = await createPlanoDeal({
      organizationId: org.id,
      dealName: `Plano de Jogo — ${data.nomeFantasia || data.razaoSocial}`,
      stageId: PLANO_STAGE_ID,
      ownerId: PLANO_OWNER_ID,
      contact: {
        name: responsavel,
        email: data.email,
        phone: data.telefone || undefined,
        title: data.cargo || undefined,
      },
    })

    const nowIso = new Date().toISOString()
    const cnpjLabel = formatCnpj(cnpj)
    const meta = clientMeta(request)
    const acceptanceId = randomUUID()

    // Firestore = fonte da verdade
    try {
      const db = getDb()
      await db
        .collection("agencias")
        .doc(org.id)
        .set(
          {
            rdOrgId: org.id,
            razaoSocial: data.razaoSocial,
            nomeFantasia: data.nomeFantasia || data.razaoSocial,
            cnpj: cnpjLabel,
            site: data.site || "",
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        )
      await db.collection("adesoes").add({
        agencyId: org.id,
        responsavel,
        email: data.email,
        cargo: data.cargo || "",
        telefone: data.telefone || "",
        termsVersion: TERMS_VERSION,
        termsHash: computeTermsHash(TERMS_VERSION),
        acceptanceId,
        acceptTerms: true,
        fingerprint: data.fingerprint || "",
        ip: meta.ip,
        userAgent: meta.userAgent,
        acceptLanguage: meta.acceptLanguage,
        acceptedAtIso: nowIso,
        acceptedAt: FieldValue.serverTimestamp(),
        dealId: deal.id,
      })
    } catch (e) {
      console.error("[plano/adesao] firestore", e)
    }

    // View replicada na planilha (aba agencias)
    try {
      await upsertAgencyRow([
        org.id,
        data.razaoSocial,
        data.nomeFantasia || data.razaoSocial,
        cnpjLabel,
        responsavel,
        data.email,
        data.cargo || "",
        data.telefone || "",
        data.site || "",
        nowIso,
        TERMS_VERSION,
        "Adesão recebida",
      ])
    } catch (e) {
      console.error("[plano/adesao] sheets", e)
    }

    const resendKey = process.env.RESEND_API_KEY
    if (resendKey) {
      const resend = new Resend(resendKey)
      const acceptedAt = new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
      await resend.emails
        .send({
          from: "Retize <do-no-reply@retize.com.br>",
          to: PLANO_NOTIFY_EMAIL,
          subject: `Nova adesão — Plano de Jogo — ${agencyName}`,
          html: renderNotificationEmail({
            heading: "Nova adesão ao Plano de Jogo",
            intro: `${data.nomeFantasia || data.razaoSocial} aceitou os termos e solicitou adesão ao programa.`,
            rows: [
              { label: "Agência", value: data.nomeFantasia || data.razaoSocial },
              { label: "Razão social", value: data.razaoSocial },
              { label: "CNPJ", value: formatCnpj(cnpj) },
              { label: "Responsável", value: data.cargo ? `${responsavel} — ${data.cargo}` : responsavel },
              { label: "E-mail", value: data.email },
              { label: "Telefone", value: data.telefone || "não informado" },
              { label: "Site", value: data.site || "não informado" },
              { label: "Termos", value: `Aceitos — versão ${TERMS_VERSION} em ${acceptedAt}` },
              { label: "Negociação (CRM)", value: deal.id },
            ],
            footer: "Negociação criada no RD Station CRM (funil Jornada RevOps · etapa Decisão).",
          }),
        })
        .catch((e) => console.error("[plano/adesao] resend", e))
    }

    return NextResponse.json({ ok: true, dealId: deal.id })
  } catch (err) {
    console.error("[plano/adesao]", err)
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 })
  }
}
