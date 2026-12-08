import { BENEFIT_TIERS, BV_TIERS, CREDIT_VALIDITY, bvRateFor } from "@/lib/plano/commercial"

export interface ExtratoCampaign {
  name: string
  advertiser: string
  period: string
  consumedFinancial: number
  consumedBonus: number
  impacts: number
  channels: string[]
  channelEntries: Array<{ name: string; consumed: number; impacts: number }>
}

export interface ExtratoAdvertiser {
  name: string
  creditsFinancial: number
  creditsBonus: number
  consumedFinancial: number
  consumedBonus: number
  saldoFinancial: number
  saldoBonus: number
  saldoTotal: number
  campaigns: ExtratoCampaign[]
  channelText: string
  channelEntries: Array<{ name: string; consumed: number; impacts: number }>
  movements: ExtratoMovement[]
}

export interface ExtratoMonthly {
  label: string
  financial: number
  bonus: number
  balance: number
}

export interface ExtratoChannel {
  name: string
  consumed: number
  impacts: number
}

export interface ExtratoMovement {
  date: string
  title: string
  detail: string
  amount: number
}

export interface ExtratoData {
  agencyName: string
  cnpj: string
  scopeLabel: string
  generatedAt: string
  summary: {
    aportes: number
    bonus: number
    consumedFinancial: number
    consumedBonus: number
    saldoFinancial: number
    saldoBonus: number
    saldoTotal: number
    creditsTotal: number
    impacts: number
    campaignCount: number
    availablePct: number
  }
  monthly: ExtratoMonthly[]
  channels: ExtratoChannel[]
  advertisers: ExtratoAdvertiser[]
  movements: ExtratoMovement[]
  bv: {
    currentPct: number
    nextPct: number | null
    accumulated: number
    nextThreshold: number | null
    remainingToNext: number
    benefits: string[]
    nextBenefits: string | null
  }
  alerts: Array<{ date: string; text: string }>
}

function num(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0
  const text = String(value ?? "").replace(/[^\d,.-]/g, "")
  if (!text) return 0
  const normalized = text.includes(",") ? text.replace(/\./g, "").replace(",", ".") : text
  const n = Number(normalized)
  return Number.isFinite(n) ? n : 0
}

function brl(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(
    Number.isFinite(value) ? value : 0,
  )
}

function compact(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
  if (Math.abs(value) >= 1_000) return `${Math.round(value / 1_000)}K`
  return String(Math.round(value))
}

function esc(value: string): string {
  return (value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function toDate(value: unknown): Date | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value
  const text = String(value ?? "").trim()
  if (!text) return null
  const br = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (br) return new Date(Number(br[3]), Number(br[2]) - 1, Number(br[1]))
  const iso = text.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (iso) return new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]))
  const d = new Date(text)
  return Number.isNaN(d.getTime()) ? null : d
}

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

function splitChannels(value: unknown): string[] {
  return String(value ?? "")
    .split(/[,;•]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function buildMovements(
  ads: Array<Record<string, unknown>>,
  cs: ExtratoCampaign[],
  includeAdvertiser: boolean,
): ExtratoMovement[] {
  const movements: ExtratoMovement[] = []
  const dateLabel = (d: Date | null) =>
    d ? `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}` : "—"

  for (const a of ads) {
    const d = toDate(a.Data)
    const advertiser = String(a.Anunciante ?? "Anunciante")
    movements.push({
      date: d ? d.toISOString() : "",
      title: includeAdvertiser ? `${dateLabel(d)} · ${advertiser}` : dateLabel(d),
      detail: `Aporte ${brl(num(a.ValorFinanceiro))} + bônus ${brl(num(a.CreditosBonus))}`,
      amount: num(a.ValorFinanceiro) + num(a.CreditosBonus),
    })
  }
  for (const c of cs) {
    const d = toDate(c.period.split(" – ")[0])
    movements.push({
      date: d ? d.toISOString() : "",
      title: includeAdvertiser ? `${dateLabel(d)} · ${c.advertiser}` : dateLabel(d),
      detail: `Consumo: ${brl(c.consumedFinancial)} financeiro + ${brl(c.consumedBonus)} bônus`,
      amount: -(c.consumedFinancial + c.consumedBonus),
    })
  }
  movements.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
  return movements
}

export function buildExtrato(input: {
  agencyName: string
  cnpj: string
  scopeLabel: string
  generatedAt: string
  aportes: Array<Record<string, unknown>>
  campanhas: Array<Record<string, unknown>>
}): ExtratoData {
  const { aportes, campanhas } = input

  const CHANNEL_KEYS = [
    { name: "Display", consumo: "ConsumoDisplay", impactos: "ImpactosDisplay" },
    { name: "Social", consumo: "ConsumoSocial", impactos: "ImpactosSocial" },
    { name: "Transmissões", consumo: "ConsumoTransmissoes", impactos: "ImpactosTransmissoes" },
    { name: "CRM", consumo: "ConsumoCRM", impactos: "ImpactosCRM" },
  ]

  const campaigns: ExtratoCampaign[] = campanhas.map((c) => {
    const consumedFinancial = num(c.ConsumoFinanceiro)
    const consumedBonus = num(c.ConsumoBonus)
    const impacts = num(c.Impressoes)
    const names = splitChannels(c.Canais)
    const explicit = CHANNEL_KEYS.map((k) => ({
      name: k.name,
      consumed: num(c[k.consumo]),
      impacts: num(c[k.impactos]),
    })).filter((e) => e.consumed > 0 || e.impacts > 0)
    const list = names.length ? names : ["Outros"]
    const total = consumedFinancial + consumedBonus
    const channelEntries =
      explicit.length > 0
        ? explicit
        : list.map((name) => ({ name, consumed: total / list.length, impacts: impacts / list.length }))

    return {
      name: String(c.Nome ?? "Campanha"),
      advertiser: String(c.Anunciante ?? "Anunciante"),
      period: [c.Inicio, c.Fim].filter(Boolean).join(" – "),
      consumedFinancial,
      consumedBonus,
      impacts,
      channels: names,
      channelEntries,
    }
  })

  const aportesFinancial = aportes.reduce((s, a) => s + num(a.ValorFinanceiro), 0)
  const aportesBonus = aportes.reduce((s, a) => s + num(a.CreditosBonus), 0)
  const consumedFinancial = campaigns.reduce((s, c) => s + c.consumedFinancial, 0)
  const consumedBonus = campaigns.reduce((s, c) => s + c.consumedBonus, 0)
  const impacts = campaigns.reduce((s, c) => s + c.impacts, 0)
  const saldoFinancial = aportesFinancial - consumedFinancial
  const saldoBonus = aportesBonus - consumedBonus
  const saldoTotal = saldoFinancial + saldoBonus
  const creditsTotal = aportesFinancial + aportesBonus
  const availablePct = creditsTotal > 0 ? Math.round((saldoTotal / creditsTotal) * 100) : 0

  // Série mensal
  const monthsSet = new Set<string>()
  for (const a of aportes) {
    const d = toDate(a.Data)
    if (d) monthsSet.add(monthKey(d))
  }
  for (const c of campanhas) {
    const d = toDate(c.Inicio)
    if (d) monthsSet.add(monthKey(d))
  }
  const months = Array.from(monthsSet).sort()
  const monthly: ExtratoMonthly[] = months.map((key) => {
    const [y, m] = key.split("-").map(Number)
    const monthCampaigns = campanhas.filter((c) => {
      const d = toDate(c.Inicio)
      return d && d.getFullYear() === y && d.getMonth() + 1 === m
    })
    const financial = monthCampaigns.reduce((s, c) => s + num(c.ConsumoFinanceiro), 0)
    const bonus = monthCampaigns.reduce((s, c) => s + num(c.ConsumoBonus), 0)
    const aportesUpTo = aportes
      .filter((a) => {
        const d = toDate(a.Data)
        return d && monthKey(d) <= key
      })
      .reduce((s, a) => s + num(a.ValorFinanceiro) + num(a.CreditosBonus), 0)
    const consumedUpTo = campanhas
      .filter((c) => {
        const d = toDate(c.Inicio)
        return d && monthKey(d) <= key
      })
      .reduce((s, c) => s + num(c.ConsumoFinanceiro) + num(c.ConsumoBonus), 0)
    return { label: MONTHS[m - 1] ?? key, financial, bonus, balance: aportesUpTo - consumedUpTo }
  })

  // Distribuição por canal
  const channelMap = new Map<string, ExtratoChannel>()
  for (const c of campaigns) {
    for (const e of c.channelEntries) {
      const current = channelMap.get(e.name) ?? { name: e.name, consumed: 0, impacts: 0 }
      current.consumed += e.consumed
      current.impacts += e.impacts
      channelMap.set(e.name, current)
    }
  }
  const channels = Array.from(channelMap.values()).sort((a, b) => b.consumed - a.consumed)

  // Anunciantes
  const advertiserNames = new Set<string>()
  for (const a of aportes) advertiserNames.add(String(a.Anunciante ?? "Anunciante"))
  for (const c of campaigns) advertiserNames.add(c.advertiser)

  const advertisers: ExtratoAdvertiser[] = Array.from(advertiserNames).map((name) => {
    const ads = aportes.filter((a) => String(a.Anunciante ?? "Anunciante") === name)
    const cs = campaigns.filter((c) => c.advertiser === name)
    const creditsFinancial = ads.reduce((s, a) => s + num(a.ValorFinanceiro), 0)
    const creditsBonus = ads.reduce((s, a) => s + num(a.CreditosBonus), 0)
    const cf = cs.reduce((s, c) => s + c.consumedFinancial, 0)
    const cb = cs.reduce((s, c) => s + c.consumedBonus, 0)
    const chMap = new Map<string, { consumed: number; impacts: number }>()
    for (const c of cs) {
      for (const e of c.channelEntries) {
        const cur = chMap.get(e.name) ?? { consumed: 0, impacts: 0 }
        cur.consumed += e.consumed
        cur.impacts += e.impacts
        chMap.set(e.name, cur)
      }
    }
    const channelEntries = Array.from(chMap.entries())
      .map(([ch, v]) => ({ name: ch, consumed: v.consumed, impacts: v.impacts }))
      .sort((a, b) => b.consumed - a.consumed)
    const channelText = channelEntries.map((e) => `${e.name} ${brl(e.consumed)}`).join(" · ")
    return {
      name,
      creditsFinancial,
      creditsBonus,
      consumedFinancial: cf,
      consumedBonus: cb,
      saldoFinancial: creditsFinancial - cf,
      saldoBonus: creditsBonus - cb,
      saldoTotal: creditsFinancial + creditsBonus - cf - cb,
      campaigns: cs,
      channelText,
      channelEntries,
      movements: buildMovements(ads, cs, false),
    }
  })

  // Movimentações (global)
  const movements = buildMovements(aportes, campaigns, true)

  // BV e benefícios
  const accumulated = aportesFinancial
  const currentRate = bvRateFor(accumulated)
  const nextTier = BV_TIERS.find((t) => t.min > accumulated) ?? null
  const unlockedBenefits = BENEFIT_TIERS.filter((t) => accumulated >= t.min).flatMap((t) => t.benefits)
  const nextBenefitTier = BENEFIT_TIERS.find((t) => accumulated < t.min) ?? null

  const alerts = [
    {
      date: "31/07/2027",
      text: "Último dia de cashback integral dos aportes de lançamento.",
    },
    {
      date: "01/08/2027",
      text: `Redução de 50% do cashback remanescente. Se o saldo atual não mudar: ${brl(saldoBonus * 0.5)} de bonificação em risco.`,
    },
    {
      date: "01/01/2028",
      text: `Expiração do cashback restante e redução de 30% do saldo financeiro remanescente. Em risco: ${brl(
        saldoFinancial * 0.3,
      )}.`,
    },
  ]

  return {
    agencyName: input.agencyName,
    cnpj: input.cnpj,
    scopeLabel: input.scopeLabel,
    generatedAt: input.generatedAt,
    summary: {
      aportes: aportesFinancial,
      bonus: aportesBonus,
      consumedFinancial,
      consumedBonus,
      saldoFinancial,
      saldoBonus,
      saldoTotal,
      creditsTotal,
      impacts,
      campaignCount: campaigns.length,
      availablePct,
    },
    monthly,
    channels,
    advertisers,
    movements,
    bv: {
      currentPct: Math.round(currentRate * 100),
      nextPct: nextTier ? Math.round(nextTier.rate * 100) : null,
      accumulated,
      nextThreshold: nextTier ? nextTier.min : null,
      remainingToNext: nextTier ? Math.max(nextTier.min - accumulated, 0) : 0,
      benefits: unlockedBenefits,
      nextBenefits: nextBenefitTier ? nextBenefitTier.benefits.join(" + ") : null,
    },
    alerts: alerts.map((a) => ({ date: a.date, text: a.text })),
  }
}

export { brl, compact, esc }
