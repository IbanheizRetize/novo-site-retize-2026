import { NextResponse } from "next/server"
import { Resend } from "resend"
import { z } from "zod"
import { findContactByEmail } from "@/lib/rd-crm"
import { signToken } from "@/lib/plano/session"

export const dynamic = "force-dynamic"

const schema = z.object({ email: z.string().email() })

export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await request.json())
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "invalid_email" }, { status: 400 })
    }

    const email = parsed.data.email.trim().toLowerCase()
    const contact = await findContactByEmail(email)

    if (contact?.organization_id) {
      const token = signToken({
        email,
        contactId: contact.id,
        organizationId: contact.organization_id,
        exp: Math.floor(Date.now() / 1000) + 60 * 20,
      })
      const origin = new URL(request.url).origin
      const link = `${origin}/api/plano/auth/verify?t=${encodeURIComponent(token)}`

      const key = process.env.RESEND_API_KEY
      if (key) {
        const resend = new Resend(key)
        await resend.emails
          .send({
            from: "Retize <do-no-reply@retize.com.br>",
            to: email,
            subject: "Seu acesso ao Plano de Jogo",
            html: `
              <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:24px;">
                <p style="font-size:12px;font-weight:700;color:#4700d1;letter-spacing:.04em;">PLANO DE JOGO 2027</p>
                <h2 style="color:#141123;font-size:22px;margin:12px 0;">Acesse sua área da agência</h2>
                <p style="color:#4d4857;font-size:15px;line-height:1.5;">Clique no botão abaixo para entrar na sua área do Plano de Jogo. O link expira em 20 minutos.</p>
                <p style="margin:24px 0;">
                  <a href="${link}" style="background:#4700d1;color:#fff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 24px;border-radius:28px;display:inline-block;">Entrar na minha área</a>
                </p>
                <p style="color:#9b96a6;font-size:12px;">Se você não solicitou este acesso, ignore este e-mail.</p>
              </div>
            `,
          })
          .catch((e) => console.error("[plano/auth/request] resend", e))
      }
    }

    // Resposta genérica para não revelar se o e-mail existe
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("[plano/auth/request]", err)
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 })
  }
}
