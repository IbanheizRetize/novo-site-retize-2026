// Regras comerciais do Plano de Jogo 2027 (fonte: planilha "Retize - Comissões e BV" / Calculadora)
// Usar como referência de cálculo; valores definitivos devem ser validados pelo comercial.

export interface BvTier {
  min: number
  max: number
  rate: number
}

export const BV_TIERS: BvTier[] = [
  { min: 100_000, max: 300_000, rate: 0.1 },
  { min: 300_000, max: 500_000, rate: 0.14 },
  { min: 500_000, max: 1_000_000, rate: 0.17 },
  { min: 1_000_000, max: Number.POSITIVE_INFINITY, rate: 0.2 },
]

export function bvRateFor(accumulatedFinancial: number): number {
  if (accumulatedFinancial < 100_000) return 0
  const tier = BV_TIERS.find((t) => accumulatedFinancial >= t.min && accumulatedFinancial < t.max)
  return tier?.rate ?? 0.2
}

// Parâmetros da calculadora (atualizado: CPM de venda R$20 + imposto 6%)
export const COMMISSION_RATE = 0.05 // comissão financeira (Plano de Jogo)
export const CPM_SALE = 20 // CPM de venda
export const CPM_TRANSFER = 5 // CPM de repasse aos clubes
export const COMMERCIAL_CPM_FLOOR = 15 // piso comercial
export const TAX_RATE = 0.06 // imposto sobre o aporte
export const MIN_MARGIN = 0.35 // margem mínima
export const LAUNCH_CASHBACK = 0.4 // bonificação de lançamento
export const STANDARD_CASHBACK_MAX = 0.3 // teto comercial padrão

// Benefícios progressivos (referência; valores a validar)
export interface BenefitTier {
  min: number
  benefits: string[]
}

export const BENEFIT_TIERS: BenefitTier[] = [
  { min: 100_000, benefits: ["Radar de Oportunidades Premium"] },
  { min: 200_000, benefits: ["Estudos do mercado esportivo"] },
  { min: 300_000, benefits: ["Cursos Retize", "Workshops exclusivos"] },
  { min: 500_000, benefits: ["Pesquisas gamificadas", "Análise de patrocínios da concorrência"] },
  { min: 1_000_000, benefits: ["Assessment de Patrocínio Esportivo", "Afinidade de audiências"] },
]

// Validade dos créditos de lançamento
export const CREDIT_VALIDITY = {
  fullCashbackUntil: "2027-07-31",
  cashbackHalfReductionAt: "2027-08-01", // reduz 50% do cashback remanescente
  cashbackExpiryAt: "2028-01-01", // expira cashback restante + reduz 30% do saldo financeiro
} as const
