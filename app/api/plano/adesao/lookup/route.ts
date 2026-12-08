import { NextResponse } from "next/server"
import { z } from "zod"
import { getDb } from "@/lib/firebase"
import { findOrganizationByCnpj, getOrganization, normalizeCnpj } from "@/lib/rd-crm"

export const dynamic = "force-dynamic"

const schema = z.object({ cnpj: z.string() })

function formatCnpj(digits: string): string {
  return digits.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5")
}

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 })
    }

    const cnpj = normalizeCnpj(parsed.data.cnpj)
    if (cnpj.length !== 14) {
      return NextResponse.json({ ok: false, error: "invalid_cnpj" }, { status: 400 })
    }
    const cnpjLabel = formatCnpj(cnpj)

    // 1) Firestore (fonte da verdade)
    try {
      const db = getDb()
      const snap = await db.collection("agencias").where("cnpj", "==", cnpjLabel).limit(1).get()
      if (!snap.empty) {
        const doc = snap.docs[0]
        const ag = doc.data()
        const ads = await db.collection("adesoes").where("agencyId", "==", doc.id).get()
        let latest: Record<string, unknown> | null = null
        for (const d of ads.docs) {
          const data = d.data() as Record<string, unknown>
          if (!latest) latest = data
          else {
            const a = String(data.acceptedAt ?? "")
            const b = String(latest.acceptedAt ?? "")
            if (a > b) latest = data
          }
        }
        return NextResponse.json({
          ok: true,
          found: true,
          agencyName: String(ag.razaoSocial ?? ag.nomeFantasia ?? ""),
          prefill: {
            site: String(ag.site ?? ""),
            responsavel: String(latest?.responsavel ?? ""),
            cargo: String(latest?.cargo ?? ""),
            telefone: String(latest?.telefone ?? ""),
          },
        })
      }
    } catch (e) {
      console.error("[plano/lookup] firestore", e)
    }

    // 2) RD Station (fallback)
    const org = await findOrganizationByCnpj(cnpj)
    if (org) {
      let site = ""
      let agencyName = org.name
      try {
        const detail = await getOrganization(org.id)
        agencyName = detail.name
        site = detail.url ?? ""
      } catch {
        // mantém o nome da listagem
      }
      return NextResponse.json({
        ok: true,
        found: true,
        agencyName,
        prefill: { site, responsavel: "", cargo: "", telefone: "" },
      })
    }

    return NextResponse.json({ ok: true, found: false, agencyName: null, prefill: null })
  } catch (err) {
    console.error("[plano/adesao/lookup]", err)
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 })
  }
}
