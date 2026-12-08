import { CONSULTANTS_CALENDAR_URL } from "@/lib/plano/links"
import { type ExtratoData, brl, compact, esc } from "@/lib/plano/extrato"

const TRACK = "#eeeaf4"
const PURPLE = "#4700d1"
const LIGHT = "#bda7ff"

function stackBar(parts: Array<{ pct: number; color: string }>, height = 17): string {
  const total = parts.reduce((s, p) => s + Math.max(0, p.pct), 0)
  const clamped = Math.min(total, 100)
  const rest = Math.max(0, 100 - clamped)
  const cells = parts
    .filter((p) => p.pct > 0)
    .map(
      (p) =>
        `<td width="${Math.max(0, Math.min(100, p.pct)).toFixed(2)}%" style="background:${p.color};height:${height}px;font-size:0;line-height:0;">&nbsp;</td>`,
    )
    .join("")
  const restCell =
    rest > 0
      ? `<td width="${rest.toFixed(2)}%" style="background:${TRACK};height:${height}px;font-size:0;line-height:0;">&nbsp;</td>`
      : ""
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background:${TRACK};border-radius:3px;overflow:hidden;"><tr>${cells}${restCell}</tr></table>`
}

function sectionTitle(kicker: string, title: string, desc: string): string {
  return `
    <p style="margin:0;font-size:11px;font-weight:700;color:${PURPLE};letter-spacing:.04em;">${esc(kicker)}</p>
    <p style="margin:6px 0 0;font-size:22px;font-weight:700;color:#141123;line-height:1.25;">${esc(title)}</p>
    <p style="margin:6px 0 0;font-size:13px;color:#625d70;line-height:1.4;">${esc(desc)}</p>`
}

function legend(): string {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;"><tr>
      <td style="padding-right:18px;"><span style="display:inline-block;width:9px;height:9px;background:${PURPLE};border-radius:2px;"></span>
        <span style="font-size:11px;color:#625d70;margin-left:5px;">Financeiro</span></td>
      <td><span style="display:inline-block;width:9px;height:9px;background:${LIGHT};border-radius:2px;"></span>
        <span style="font-size:11px;color:#625d70;margin-left:5px;">Bonificação</span></td>
    </tr></table>`
}

function barRow(label: string, barHtml: string, value: string): string {
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin-top:7px;"><tr>
      <td width="42" style="font-size:12px;color:#625d70;vertical-align:middle;">${esc(label)}</td>
      <td style="vertical-align:middle;">${barHtml}</td>
      <td width="72" align="right" style="font-size:12px;font-weight:600;color:#141123;vertical-align:middle;">${esc(value)}</td>
    </tr></table>`
}

export function renderExtratoEmail(data: ExtratoData): string {
  const s = data.summary
  const periodLabel =
    data.monthly.length > 0 ? `${data.monthly[0].label} a ${data.monthly[data.monthly.length - 1].label}` : "Período atual"

  const maxMonthly = Math.max(1, ...data.monthly.map((m) => m.financial + m.bonus))
  const monthlyHtml = data.monthly
    .map((m) => {
      const total = m.financial + m.bonus
      const bar = stackBar([
        { pct: (m.financial / maxMonthly) * 100, color: PURPLE },
        { pct: (m.bonus / maxMonthly) * 100, color: LIGHT },
      ])
      return barRow(m.label, bar, brl(total))
    })
    .join("")

  const maxBalance = Math.max(1, ...data.monthly.map((m) => m.balance))
  const balanceHtml = data.monthly
    .map((m) => barRow(m.label, stackBar([{ pct: (m.balance / maxBalance) * 100, color: PURPLE }]), brl(m.balance)))
    .join("")

  const maxChannel = Math.max(1, ...data.channels.map((c) => c.consumed))
  const channelsHtml = data.channels
    .map(
      (c) => `
      <div style="margin-top:12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="font-size:13px;font-weight:600;color:#141123;">${esc(c.name)}</td>
          <td align="right" style="font-size:12px;color:#625d70;white-space:nowrap;">${brl(c.consumed)} · ${compact(
            c.impacts,
          )}</td>
        </tr></table>
        ${stackBar([{ pct: (c.consumed / maxChannel) * 100, color: PURPLE }], 9)}
      </div>`,
    )
    .join("")

  const advertisersHtml = data.advertisers
    .map((a) => {
      const campaignsHtml = a.campaigns
        .map(
          (c) => `
          <p style="margin:10px 0 0;font-size:13px;font-weight:600;color:#141123;">${esc(c.name)}</p>
          <p style="margin:2px 0 0;font-size:12px;color:#625d70;">${esc(c.period)} · ${compact(c.impacts)} impactos</p>`,
        )
        .join("")
      return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #e5e0ed;border-radius:6px;margin-top:12px;border-collapse:separate;">
        <tr><td style="padding:14px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="font-size:16px;font-weight:700;color:#141123;">${esc(a.name)}</td>
            <td align="right" style="font-size:18px;font-weight:700;color:${PURPLE};white-space:nowrap;">${brl(
              a.saldoTotal,
            )}</td>
          </tr></table>
          <p style="margin:4px 0 0;font-size:11px;color:#625d70;">Saldo disponível · ${brl(a.saldoFinancial)} financeiro + ${brl(
            a.saldoBonus,
          )} bônus</p>
          <div style="height:1px;background:#e5e0ed;margin:10px 0;"></div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td style="font-size:13px;font-weight:600;color:#141123;">Créditos recebidos</td>
            <td align="right" style="font-size:13px;color:#141123;white-space:nowrap;">${brl(
              a.creditsFinancial + a.creditsBonus,
            )}</td>
          </tr><tr>
            <td style="font-size:13px;font-weight:600;color:#141123;padding-top:6px;">Consumo da campanha</td>
            <td align="right" style="font-size:13px;color:#141123;padding-top:6px;white-space:nowrap;">${brl(
              a.consumedFinancial + a.consumedBonus,
            )}</td>
          </tr></table>
          ${campaignsHtml}
          ${
            a.channelText
              ? `<p style="margin:10px 0 0;font-size:12px;color:#625d70;"><strong style="color:#141123;">Por canal:</strong> ${esc(
                  a.channelText,
                )}</p>`
              : ""
          }
        </td></tr>
      </table>`
    })
    .join("")

  const movementsHtml = data.movements
    .map(
      (m) => `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr>
        <td style="padding:10px 0;border-bottom:1px solid #e5e0ed;">
          <p style="margin:0;font-size:13px;font-weight:600;color:#141123;">${esc(m.title)}</p>
          <p style="margin:2px 0 0;font-size:11px;color:#625d70;">${esc(m.detail)}</p>
        </td>
        <td width="110" align="right" style="padding:10px 0;border-bottom:1px solid #e5e0ed;font-size:13px;font-weight:700;color:#141123;white-space:nowrap;">${
          m.amount >= 0 ? "+" : "−"
        } ${brl(Math.abs(m.amount))}</td>
      </tr></table>`,
    )
    .join("")

  const bvProgress = data.bv.nextThreshold
    ? Math.min(100, Math.max(0, (data.bv.accumulated / data.bv.nextThreshold) * 100))
    : 100

  const bvTiersHtml = [
    { label: "R$100k–<300k", rate: 10 },
    { label: "R$300k–<500k", rate: 14 },
    { label: "R$500k–<1M", rate: 17 },
    { label: "≥ R$1M", rate: 20 },
  ]
    .map(
      (t) => `
      <td width="25%" style="vertical-align:top;">
        <p style="margin:0;font-size:11px;font-weight:${t.rate === data.bv.currentPct ? 700 : 500};color:#141123;">${esc(
          t.label,
        )}</p>
        <p style="margin:2px 0 0;font-size:11px;color:#625d70;">${t.rate}%</p>
      </td>`,
    )
    .join("")

  const alertsHtml = data.alerts
    .map(
      (a) => `
      <p style="margin:8px 0 0;font-size:13px;color:#625d70;line-height:1.4;">
        <strong style="color:#141123;">${esc(a.date)}</strong> · ${esc(a.text)}
      </p>`,
    )
    .join("")

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="x-apple-disable-message-reformatting">
<title>Extrato Plano de Jogo</title>
<style>
  body { margin:0; padding:0; }
  @media screen and (max-width:640px) {
    .container { width:100% !important; }
    .pad { padding-left:20px !important; padding-right:20px !important; }
    .h1 { font-size:30px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background:#f4f1fb;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f1fb;border-collapse:collapse;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" class="container" width="640" cellpadding="0" cellspacing="0" border="0" style="width:640px;max-width:100%;background:#ffffff;border:1px solid #e5e0ed;border-collapse:collapse;">

        <!-- Header -->
        <tr><td class="pad" style="background:#0a0819;padding:28px 32px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
            <td><img src="https://storage.googleapis.com/retize-prod-public/novo-site-retize/retize-logo-white.png" width="112" height="25" alt="Retize" style="display:block;border:0;outline:none;text-decoration:none;" /></td>
            <td align="right" style="font-size:10px;font-weight:700;color:#bda7ff;">EDIÇÃO 2027</td>
          </tr></table>
          <p style="margin:14px 0 0;font-size:11px;font-weight:700;color:#bda7ff;letter-spacing:.04em;">EXTRATO DE INVESTIMENTO</p>
          <p class="h1" style="margin:8px 0 0;font-size:38px;line-height:1.1;font-weight:700;color:#ffffff;">Seu Plano de Jogo<br>em números.</p>
          <p style="margin:10px 0 0;font-size:14px;font-weight:600;color:#ffffff;">${esc(data.agencyName)} • ${esc(
            data.scopeLabel,
          )}</p>
          <p style="margin:4px 0 0;font-size:12px;color:#d7cfe9;">Posição em ${esc(data.generatedAt)} | ${esc(periodLabel)}</p>
        </td></tr>

        <!-- Body -->
        <tr><td class="pad" style="padding:24px 32px 26px;">
          <p style="margin:0;font-size:16px;font-weight:700;color:#141123;">Olá, time!</p>
          <p style="margin:8px 0 0;font-size:14px;color:#625d70;line-height:1.5;">Confira a posição consolidada dos créditos dos seus anunciantes e as oportunidades disponíveis para as próximas ativações.</p>

          <!-- Saldo -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:18px;border-collapse:collapse;">
            <tr><td style="background:#f4f0fc;border-radius:8px;padding:18px 16px;">
              <p style="margin:0;font-size:11px;font-weight:700;color:${PURPLE};letter-spacing:.04em;">SALDO DISPONÍVEL PARA ATIVAÇÕES</p>
              <p style="margin:6px 0 0;font-size:46px;font-weight:700;color:#141123;line-height:1.1;">${brl(s.saldoTotal)}</p>
              <p style="margin:6px 0 0;font-size:13px;color:#625d70;">${brl(s.saldoFinancial)} financeiros + ${brl(
                s.saldoBonus,
              )} de bonificação</p>
              <div style="margin-top:10px;">${stackBar([
                { pct: s.saldoTotal > 0 ? (s.saldoFinancial / s.saldoTotal) * 100 : 0, color: PURPLE },
                { pct: s.saldoTotal > 0 ? (s.saldoBonus / s.saldoTotal) * 100 : 0, color: LIGHT },
              ])}</div>
              ${legend()}
              <p style="margin:10px 0 0;font-size:12px;font-weight:600;color:${PURPLE};">${s.availablePct}% dos créditos recebidos ainda disponíveis.</p>
            </td></tr>
          </table>

          <!-- Indicadores -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;border-collapse:separate;border-spacing:8px 8px;">
            <tr>
              <td width="50%" style="background:#f7f6fa;border-radius:5px;padding:12px;vertical-align:top;">
                <p style="margin:0;font-size:11px;font-weight:600;color:#625d70;">Aportes</p>
                <p style="margin:4px 0 0;font-size:22px;font-weight:700;color:#141123;">${brl(s.aportes)}</p>
                <p style="margin:2px 0 0;font-size:11px;color:#625d70;">Valor financeiro</p>
              </td>
              <td width="50%" style="background:#f7f6fa;border-radius:5px;padding:12px;vertical-align:top;">
                <p style="margin:0;font-size:11px;font-weight:600;color:#625d70;">Bonificação</p>
                <p style="margin:4px 0 0;font-size:22px;font-weight:700;color:#141123;">${brl(s.bonus)}</p>
                <p style="margin:2px 0 0;font-size:11px;color:#625d70;">Créditos adicionais</p>
              </td>
            </tr>
            <tr>
              <td width="50%" style="background:#f7f6fa;border-radius:5px;padding:12px;vertical-align:top;">
                <p style="margin:0;font-size:11px;font-weight:600;color:#625d70;">Consumido</p>
                <p style="margin:4px 0 0;font-size:22px;font-weight:700;color:#141123;">${brl(
                  s.consumedFinancial + s.consumedBonus,
                )}</p>
                <p style="margin:2px 0 0;font-size:11px;color:#625d70;">${100 - s.availablePct}% dos créditos</p>
              </td>
              <td width="50%" style="background:#f7f6fa;border-radius:5px;padding:12px;vertical-align:top;">
                <p style="margin:0;font-size:11px;font-weight:600;color:#625d70;">Impactos</p>
                <p style="margin:4px 0 0;font-size:22px;font-weight:700;color:#141123;">${compact(s.impacts)}</p>
                <p style="margin:2px 0 0;font-size:11px;color:#625d70;">${s.campaignCount} campanha(s)</p>
              </td>
            </tr>
          </table>

          <div style="height:1px;background:#e5e0ed;margin:20px 0;"></div>

          ${sectionTitle("01 / CRÉDITOS", "Consumo ao longo do ano", "Valores em R$ · consumo proporcional entre financeiro e bonificação.")}
          ${legend()}
          ${monthlyHtml || '<p style="font-size:13px;color:#625d70;margin-top:10px;">Sem consumo registrado.</p>'}
          <div style="height:1px;background:#e5e0ed;margin:18px 0;"></div>
          <p style="margin:0;font-size:15px;font-weight:700;color:#141123;">Evolução do saldo disponível</p>
          ${balanceHtml}

          <div style="height:1px;background:#e5e0ed;margin:20px 0;"></div>

          ${sectionTitle("02 / ATIVAÇÕES", "Onde os créditos foram utilizados", "Consumo por canal e impactos de mídia no período.")}
          ${channelsHtml || '<p style="font-size:13px;color:#625d70;margin-top:10px;">Sem ativações registradas.</p>'}
          <p style="margin:10px 0 0;font-size:11px;color:#625d70;">Impactos não representam pessoas únicas; soma das entregas reportadas.</p>

          <div style="height:1px;background:#e5e0ed;margin:20px 0;"></div>

          ${sectionTitle("03 / CARTEIRA", "Campanhas e saldos por anunciante", "Créditos são vinculados a cada anunciante; o total consolidado não constitui saldo transferível.")}
          ${advertisersHtml || '<p style="font-size:13px;color:#625d70;margin-top:10px;">Sem anunciantes registrados.</p>'}

          <div style="height:1px;background:#e5e0ed;margin:20px 0;"></div>

          ${sectionTitle("04 / MOVIMENTAÇÕES", "Histórico de créditos", "Aportes, bonificações e consumo no período.")}
          <div style="margin-top:10px;">${movementsHtml}</div>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;"><tr>
            <td style="font-size:13px;font-weight:600;color:#141123;">Saldo final</td>
            <td align="right" style="font-size:13px;font-weight:700;color:#141123;white-space:nowrap;">${brl(s.saldoTotal)}</td>
          </tr></table>

          <div style="height:1px;background:#e5e0ed;margin:22px 0;"></div>

          <!-- 05 Vantagens -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;"><tr><td style="background:#f4f0fc;border-radius:8px;padding:18px 16px;">
            ${sectionTitle("05 / VANTAGENS", "Seu investimento desbloqueia mais valor", `Aportes financeiros acumulados: ${brl(
              data.bv.accumulated,
            )}.`)}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:12px;"><tr>
              <td style="font-size:32px;font-weight:700;color:${PURPLE};">${data.bv.currentPct}%</td>
              <td style="font-size:13px;font-weight:600;color:#625d70;">BV atual da agência<br>${
                data.bv.nextPct !== null ? `Próximo patamar: ${data.bv.nextPct}%` : "Patamar máximo atingido"
              }</td>
            </tr></table>
            <div style="margin-top:10px;">${stackBar([{ pct: bvProgress, color: PURPLE }], 12)}</div>
            <p style="margin:10px 0 0;font-size:12px;font-weight:600;color:${PURPLE};">${
              data.bv.nextThreshold
                ? `Faltam ${brl(data.bv.remainingToNext)} em aportes para o próximo patamar de BV.`
                : "Você está no patamar máximo de BV."
            }</p>
            <div style="height:1px;background:#e5e0ed;margin:14px 0;"></div>
            <p style="margin:0;font-size:13px;font-weight:700;color:#141123;">Patamares de BV</p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:8px;"><tr>${bvTiersHtml}</tr></table>
            <div style="height:1px;background:#e5e0ed;margin:14px 0;"></div>
            <p style="margin:0;font-size:14px;font-weight:700;color:#141123;">Benefícios disponíveis</p>
            <p style="margin:4px 0 0;font-size:13px;color:#625d70;">${
              data.bv.benefits.length ? esc(data.bv.benefits.join(" · ")) : "Nenhum benefício desbloqueado ainda."
            }</p>
            ${
              data.bv.nextBenefits
                ? `<p style="margin:8px 0 0;font-size:13px;font-weight:600;color:${PURPLE};">Próximo desbloqueio em ${brl(
                    data.bv.nextThreshold ?? 0,
                  )}: ${esc(data.bv.nextBenefits)}.</p>`
                : ""
            }
            <p style="margin:8px 0 0;font-size:11px;color:#625d70;">Os benefícios são cumulativos; a alíquota de BV substitui a anterior. Consulte as condições do programa.</p>
          </td></tr></table>

          <!-- 06 Planejamento -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:16px;border-collapse:collapse;"><tr><td style="background:#fff9e9;border:1px solid #e8d8a7;border-radius:6px;padding:16px 14px;">
            <p style="margin:0;font-size:11px;font-weight:700;color:${PURPLE};letter-spacing:.04em;">06 / PLANEJAMENTO</p>
            <p style="margin:6px 0 0;font-size:22px;font-weight:700;color:#141123;">Aproveite seus créditos dentro do prazo</p>
            ${alertsHtml}
            <p style="margin:10px 0 0;font-size:11px;color:#625d70;">Projeção ilustrativa, sujeita a movimentações futuras. Consulte seus termos de adesão.</p>
          </td></tr></table>
        </td></tr>

        <!-- Footer -->
        <tr><td class="pad" style="background:#0a0819;padding:25px 32px 24px;">
          <p style="margin:0;font-size:23px;font-weight:700;color:#ffffff;line-height:1.25;">Qual é a próxima jogada da sua agência?</p>
          <p style="margin:8px 0 0;font-size:13px;color:#d7cfe9;">Planeje novas campanhas com antecedência mínima de 15 dias. Nossa equipe está pronta para ajudar.</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:14px;"><tr>
            <td align="center" style="background:${PURPLE};border-radius:24px;">
              <a href="${CONSULTANTS_CALENDAR_URL}" style="display:block;padding:14px 16px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;">Agendar com nossos consultores</a>
            </td>
          </tr></table>
          <div style="margin-top:16px;"><img src="https://storage.googleapis.com/retize-prod-public/novo-site-retize/retize-logo-white.png" width="112" height="25" alt="Retize" style="display:block;border:0;outline:none;" /></div>
          <p style="margin:6px 0 0;font-size:10px;color:#bda7ff;letter-spacing:.14em;">SPORTS MEDIA NETWORK</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`
}
