export const PLANO_NOTIFY_EMAIL = process.env.PLANO_NOTIFY_EMAIL ?? "growth@retize.com.br"

function esc(value: string): string {
  return (value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
}

export interface EmailRow {
  label: string
  value: string
}

export function renderNotificationEmail(input: {
  heading: string
  intro?: string
  rows: EmailRow[]
  ctaText?: string
  ctaUrl?: string
  footer?: string
}): string {
  const rowsHtml = input.rows
    .map(
      (row) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #eee;font-size:13px;font-weight:600;color:#6b6b6b;width:150px;vertical-align:top;background:#ffffff;">${esc(
            row.label,
          )}</td>
          <td style="padding:10px 14px;border-bottom:1px solid #eee;font-size:14px;color:#141123;background:#ffffff;white-space:pre-wrap;">${esc(
            row.value || "—",
          )}</td>
        </tr>`,
    )
    .join("")

  const ctaHtml =
    input.ctaText && input.ctaUrl
      ? `<p style="margin:24px 0 0;">
           <a href="${esc(input.ctaUrl)}" style="background:#4700d1;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 22px;border-radius:26px;display:inline-block;">${esc(
             input.ctaText,
           )}</a>
         </p>`
      : ""

  return `
  <div style="background:#f4f1fb;padding:24px 12px;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;margin:0 auto;border-collapse:collapse;">
      <tr>
        <td style="background:#4700d1;border-radius:14px 14px 0 0;padding:20px 22px;">
          <div style="color:#ffffff;font-size:18px;font-weight:800;letter-spacing:.02em;">Retize</div>
          <div style="color:#cdbcf9;font-size:11px;font-weight:700;letter-spacing:.14em;margin-top:4px;">PLANO DE JOGO 2027</div>
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;padding:26px 22px 8px;">
          <h1 style="margin:0;font-size:22px;line-height:1.25;color:#141123;">${esc(input.heading)}</h1>
          ${input.intro ? `<p style="margin:10px 0 0;font-size:14px;line-height:1.5;color:#54505f;">${esc(input.intro)}</p>` : ""}
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;padding:16px 22px 4px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #eee;border-radius:10px;overflow:hidden;">
            ${rowsHtml}
          </table>
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;padding:0 22px 24px;">
          ${ctaHtml}
        </td>
      </tr>
      <tr>
        <td style="background:#ffffff;border-radius:0 0 14px 14px;padding:16px 22px;border-top:1px solid #eee;">
          <p style="margin:0;font-size:11px;color:#9b9b9b;">${esc(
            input.footer ?? "Notificação automática do site Retize — Plano de Jogo 2027.",
          )}</p>
        </td>
      </tr>
    </table>
  </div>`
}
