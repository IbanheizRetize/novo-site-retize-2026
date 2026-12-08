"use client"

import { useState } from "react"
import { Toaster, toast } from "sonner"
import { ConsultantsLink } from "@/components/plano-de-jogo/consultants-link"

function Field({
  label,
  ...props
}: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 text-left">
      <span className="text-[13px] font-semibold text-[#141123]">{label}</span>
      <input
        {...props}
        className="h-11 rounded-lg border border-[#d8d3e1] bg-white px-3.5 text-[15px] text-[#141123] outline-none focus:border-[#4700d1]"
      />
    </label>
  )
}

export function AreaDashboard({ agencyName, email }: { agencyName: string; email: string }) {
  const [campaignMode, setCampaignMode] = useState<"schedule" | "briefing">("schedule")
  const [campaign, setCampaign] = useState({ advertiser: "", objectives: "", period: "", investment: "", context: "" })
  const [campaignLoading, setCampaignLoading] = useState(false)
  const [campaignDone, setCampaignDone] = useState(false)

  const [extratoLoading, setExtratoLoading] = useState(false)
  const [extratoDone, setExtratoDone] = useState(false)

  async function submitCampaign() {
    if (campaign.advertiser.trim().length < 2 || campaign.objectives.trim().length < 2) {
      toast.error("Informe o anunciante e os objetivos.")
      return
    }
    setCampaignLoading(true)
    try {
      const res = await fetch("/api/plano/campanha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(campaign),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error()
      setCampaignDone(true)
    } catch {
      toast.error("Algo deu errado. Tente novamente.")
    } finally {
      setCampaignLoading(false)
    }
  }

  async function submitExtrato() {
    setExtratoLoading(true)
    try {
      const res = await fetch("/api/plano/extrato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "consolidated" }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error()
      setExtratoDone(true)
    } catch {
      toast.error("Algo deu errado. Tente novamente.")
    } finally {
      setExtratoLoading(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6">
      <Toaster position="top-center" richColors />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-bold tracking-[0.04em] text-[#4700d1]">ÁREA DA AGÊNCIA · PLANO DE JOGO 2027</p>
          <h1 className="mt-2 text-[28px] font-bold text-[#141123]">{agencyName}</h1>
          <p className="text-[14px] text-[#62616b]">{email}</p>
        </div>
        <a href="/api/plano/auth/logout" className="text-[14px] font-semibold text-[#62616b] hover:text-[#141123]">
          Sair
        </a>
      </div>

      {/* Solicitar campanha */}
      <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
        <h2 className="text-[20px] font-bold text-[#141123]">Solicitar uma campanha</h2>
        <p className="mt-1 text-[14px] text-[#62616b]">
          Use os créditos dos seus anunciantes. Agende uma conversa ou envie um briefing.
        </p>

        <div className="mt-4 inline-flex rounded-full bg-[#f2eefb] p-1">
          <button
            type="button"
            onClick={() => setCampaignMode("schedule")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold ${campaignMode === "schedule" ? "bg-[#4700d1] text-white" : "text-[#4700d1]"}`}
          >
            Agendar conversa
          </button>
          <button
            type="button"
            onClick={() => setCampaignMode("briefing")}
            className={`rounded-full px-4 py-2 text-[13px] font-semibold ${campaignMode === "briefing" ? "bg-[#4700d1] text-white" : "text-[#4700d1]"}`}
          >
            Enviar briefing
          </button>
        </div>

        {campaignMode === "schedule" ? (
          <div className="mt-4">
            <p className="text-[14px] text-[#62616b]">
              Escolha um horário com um consultor da Retize. Retornamos com a proposta em até 24h após o briefing.
            </p>
            <ConsultantsLink className="mt-4 inline-flex items-center rounded-[28px] bg-[#4700d1] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#3a00a8]">
              Abrir agenda
            </ConsultantsLink>
          </div>
        ) : campaignDone ? (
          <p className="mt-4 rounded-lg bg-[#f0ebfb] px-4 py-3 text-[14px] font-medium text-[#34215c]">
            Briefing recebido! Nossa equipe entrará em contato em até 24 horas.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-4">
            <Field label="Anunciante" value={campaign.advertiser} onChange={(e) => setCampaign((s) => ({ ...s, advertiser: e.target.value }))} placeholder="Nome do anunciante" />
            <Field label="Objetivos" value={campaign.objectives} onChange={(e) => setCampaign((s) => ({ ...s, objectives: e.target.value }))} placeholder="Ex.: awareness, leads, conversão" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Período pretendido" value={campaign.period} onChange={(e) => setCampaign((s) => ({ ...s, period: e.target.value }))} placeholder="Ex.: mar/2027" />
              <Field label="Investimento" value={campaign.investment} onChange={(e) => setCampaign((s) => ({ ...s, investment: e.target.value }))} placeholder="Ex.: R$ 100 mil" />
            </div>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-[#141123]">Contexto / necessidades</span>
              <textarea
                value={campaign.context}
                onChange={(e) => setCampaign((s) => ({ ...s, context: e.target.value }))}
                rows={3}
                className="rounded-lg border border-[#d8d3e1] bg-white px-3.5 py-2.5 text-[15px] text-[#141123] outline-none focus:border-[#4700d1]"
                placeholder="Detalhes da campanha, canais desejados, restrições..."
              />
            </label>
            <button
              type="button"
              onClick={submitCampaign}
              disabled={campaignLoading}
              className="inline-flex h-11 w-fit items-center justify-center rounded-[28px] bg-[#4700d1] px-6 text-[14px] font-semibold text-white hover:bg-[#3a00a8] disabled:opacity-60"
            >
              {campaignLoading ? "Enviando..." : "Enviar briefing"}
            </button>
          </div>
        )}
      </section>

      {/* Solicitar extrato */}
      <section className="rounded-2xl border border-[#e5e5e5] bg-white p-6">
        <h2 className="text-[20px] font-bold text-[#141123]">Solicitar extrato</h2>
        <p className="mt-1 text-[14px] text-[#62616b]">Receba por e-mail o extrato de investimentos da sua agência.</p>

        {extratoDone ? (
          <p className="mt-4 rounded-lg bg-[#f0ebfb] px-4 py-3 text-[14px] font-medium text-[#34215c]">
            Solicitação recebida! Você receberá o extrato por e-mail.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            <p className="text-[14px] text-[#62616b]">Você receberá por e-mail o extrato consolidado da agência.</p>
            <button
              type="button"
              onClick={submitExtrato}
              disabled={extratoLoading}
              className="mt-1 inline-flex h-11 w-fit items-center justify-center rounded-[28px] bg-[#4700d1] px-6 text-[14px] font-semibold text-white hover:bg-[#3a00a8] disabled:opacity-60"
            >
              {extratoLoading ? "Enviando..." : "Solicitar extrato"}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
