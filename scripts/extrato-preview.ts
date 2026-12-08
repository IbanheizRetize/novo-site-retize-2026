import fs from "node:fs"
import { buildExtrato } from "../lib/plano/extrato"
import { renderExtratoEmail } from "../lib/plano/extrato-email"

const data = buildExtrato({
  agencyName: "Agência Exemplo",
  cnpj: "11.222.333/0001-81",
  scopeLabel: "Visão consolidada",
  generatedAt: "08/12/2026 10:00",
  aportes: [
    { Anunciante: "Anunciante A", ValorFinanceiro: 100000, CreditosBonus: 40000, Data: "2027-01-10" },
    { Anunciante: "Anunciante B", ValorFinanceiro: 100000, CreditosBonus: 40000, Data: "2027-01-20" },
  ],
  campanhas: [
    {
      Nome: "Campanha de abertura da temporada",
      Anunciante: "Anunciante A",
      Inicio: "2027-02-15",
      Fim: "2027-02-28",
      Canais: "Display, Social, Transmissões, CRM",
      ConsumoFinanceiro: 50000,
      ConsumoBonus: 20000,
      Impressoes: 2400000,
    },
    {
      Nome: "Campanha de calendário esportivo",
      Anunciante: "Anunciante B",
      Inicio: "2027-03-15",
      Fim: "2027-03-31",
      Canais: "Display, Social, Transmissões, CRM",
      ConsumoFinanceiro: 40000,
      ConsumoBonus: 16000,
      Impressoes: 1600000,
    },
  ],
})

const html = renderExtratoEmail(data)
fs.writeFileSync("/tmp/extrato-preview.html", html)
console.log("len:", html.length)
console.log("saldoTotal:", data.summary.saldoTotal, "campanhas:", data.summary.campaignCount, "bv:", data.bv.currentPct)
console.log("sections:", ["01 / CRÉDITOS", "02 / ATIVAÇÕES", "03 / CARTEIRA", "04 / MOVIMENTAÇÕES", "05 / VANTAGENS", "06 / PLANEJAMENTO"].map((s) => `${s}:${html.includes(s)}`).join(" | "))
