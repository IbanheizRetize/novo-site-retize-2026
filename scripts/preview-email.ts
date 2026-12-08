import { Resend } from "resend"
import { renderNotificationEmail } from "../lib/plano/notify"

async function main() {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error("RESEND_API_KEY ausente")
    process.exit(1)
  }

  const to = process.env.PLANO_NOTIFY_EMAIL ?? "growth@retize.com.br"

  const html = renderNotificationEmail({
    heading: "Nova adesão ao Plano de Jogo",
    intro: "Este é um e-mail de TESTE do novo template de notificação do Plano de Jogo 2027.",
    rows: [
      { label: "Agência", value: "Agência Exemplo (TESTE)" },
      { label: "Razão social", value: "Agência Exemplo Comunicação Ltda." },
      { label: "CNPJ", value: "11.222.333/0001-81" },
      { label: "Responsável", value: "Fulano de Tal — Head de Mídia" },
      { label: "E-mail", value: "fulano@agenciaexemplo.com.br" },
      { label: "Telefone", value: "(11) 99999-0000" },
      { label: "Site", value: "https://agenciaexemplo.com.br" },
      { label: "Termos", value: "Aceitos — versão 2027.1 em 08/12/2026 10:00" },
      { label: "Negociação (CRM)", value: "ID_DE_EXEMPLO" },
    ],
    footer: "E-mail de teste do template — nenhuma negociação real foi criada.",
  })

  const resend = new Resend(key)
  const { data, error } = await resend.emails.send({
    from: "Retize <do-no-reply@retize.com.br>",
    to,
    subject: "[TESTE] Novo template — Nova adesão — Plano de Jogo",
    html,
  })

  console.log(JSON.stringify({ to, id: data?.id ?? null, error: error ?? null }))
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
