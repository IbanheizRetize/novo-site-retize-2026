"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Toaster, toast } from "sonner"
import { ConsultantsLink } from "@/components/plano-de-jogo/consultants-link"
import { maskCnpj, maskPhone, onlyDigits } from "@/lib/plano/masks"
import { deviceFingerprint } from "@/lib/plano/fingerprint"
import {
  trackFunnelLookup,
  trackFunnelStep,
  trackFunnelSubmit,
  trackFunnelTermsAccept,
  trackFunnelTermsRead,
} from "@/lib/gtag"

const TERMS_SECTIONS: Array<{ title: string; body: string }> = [
  {
    title: "1. Objeto",
    body: "Estes termos regem a adesão da agência ao programa Plano de Jogo 2027 da Retize, que permite antecipar investimentos de mídia dos seus anunciantes, convertendo-os em créditos para utilização em projetos de mídia e ativações no esporte ao longo de 2027.",
  },
  {
    title: "2. Adesão",
    body: "A adesão é gratuita e não implica contratação de investimento. O aporte financeiro é feito posteriormente, em condições comerciais específicas. A adesão depende do aceite explícito destes termos pelo responsável da agência.",
  },
  {
    title: "3. Investimento e créditos",
    body: "O modelo é pré-pago. Os recursos aportados são convertidos em créditos vinculados ao respectivo anunciante e não são transferíveis livremente entre anunciantes. Condições de aporte inicial, recarga e investimento mínimo por campanha seguem a tabela vigente do programa.",
  },
  {
    title: "4. Bonificações",
    body: "A bonificação promocional de lançamento e a Bonificação por Volume (BV) da agência são condições comerciais distintas e não se confundem com o saldo de créditos de mídia. A bonificação de lançamento é temporária e a BV é apurada pelo investimento financeiro acumulado.",
  },
  {
    title: "5. Validade",
    body: "Para os aportes de lançamento, aplicam-se as regras de validade e redução progressiva dos créditos conforme os marcos de 31/07/2027, 01/08/2027 e 01/01/2028. Diferentes aportes podem ter condições comerciais distintas.",
  },
  {
    title: "6. BV e benefícios",
    body: "O investimento acumulado desbloqueia benefícios de inteligência, capacitação e novos negócios, além de patamares progressivos de BV, conforme regras comerciais vigentes.",
  },
  {
    title: "7. Privacidade",
    body: "Os dados informados são tratados para a gestão da adesão e do relacionamento comercial, conforme a Política de Privacidade da Retize e a legislação aplicável (LGPD).",
  },
  {
    title: "8. Contato",
    body: "Dúvidas sobre estes termos podem ser enviadas para contato@retize.com.br.",
  },
]

const FUNNEL = "plano_adesao"
const STEP_NAMES: Record<number, string> = {
  1: "email_cnpj",
  2: "confirmar_vinculo",
  3: "dados_agencia",
  4: "termos",
  5: "concluido",
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  inputMode,
  readOnly,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder: string
  type?: string
  inputMode?: "text" | "numeric" | "tel" | "email" | "url"
  readOnly?: boolean
}) {
  return (
    <label className="flex flex-col gap-[7px]">
      <span className="text-[13px] font-semibold text-[#0f0f0f]">{label}</span>
      <input
        type={type}
        inputMode={inputMode}
        value={value}
        readOnly={readOnly}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`h-12 rounded-[10px] border border-[#e5e5e5] bg-white px-[14px] text-[15px] text-[#0f0f0f] outline-none focus:border-[#4700d1] ${
          readOnly ? "bg-[#f7f7f8] text-[#62616b]" : ""
        }`}
      />
    </label>
  )
}

function TermsBody() {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[14px] font-bold text-[#4700d1]">TERMOS DO PROGRAMA</p>
      {TERMS_SECTIONS.map((section) => (
        <div key={section.title} className="flex flex-col gap-1">
          <p className="text-[15px] font-bold text-[#151226]">{section.title}</p>
          <p className="text-[14px] leading-[1.4] text-[#54505f]">{section.body}</p>
        </div>
      ))}
      <p className="text-[13px] font-semibold text-[#4700d1]">Role até o final para habilitar o aceite.</p>
    </div>
  )
}

export function PlanoFlow() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)

  const [email, setEmail] = useState("")
  const [cnpj, setCnpj] = useState("")
  const [agencyName, setAgencyName] = useState("")
  const [found, setFound] = useState(false)
  const [responsavel, setResponsavel] = useState("")
  const [razaoSocial, setRazaoSocial] = useState("")
  const [cargo, setCargo] = useState("")
  const [telefone, setTelefone] = useState("")
  const [site, setSite] = useState("")

  const [termsRead, setTermsRead] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const termsReadFired = useRef(false)

  useEffect(() => {
    trackFunnelStep({ funnel: FUNNEL, step, step_name: STEP_NAMES[step] ?? String(step) })
  }, [step])

  function markTermsRead() {
    setTermsRead(true)
    if (!termsReadFired.current) {
      termsReadFired.current = true
      trackFunnelTermsRead({ funnel: FUNNEL })
    }
  }

  function closeOrBack() {
    if (step === 1) router.push("/para-agencias")
    else setStep((s) => s - 1)
  }

  async function handleStep1() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Informe um e-mail válido.")
      return
    }
    if (onlyDigits(cnpj).length !== 14) {
      toast.error("Informe um CNPJ válido.")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/plano/adesao/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cnpj: onlyDigits(cnpj) }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error()
      setFound(Boolean(data.found))
      trackFunnelLookup({ funnel: FUNNEL, found: Boolean(data.found) })
      if (data.found) {
        if (data.agencyName) setAgencyName(data.agencyName)
        if (data.prefill) {
          if (data.prefill.site) setSite(data.prefill.site)
          if (data.prefill.responsavel) setResponsavel(data.prefill.responsavel)
          if (data.prefill.cargo) setCargo(data.prefill.cargo)
          if (data.prefill.telefone) setTelefone(data.prefill.telefone)
        }
      }
      setStep(data.found ? 2 : 3)
    } catch {
      toast.error("Não foi possível verificar o CNPJ. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  function handleStep2() {
    if (responsavel.trim().length < 2) {
      toast.error("Informe o nome do responsável.")
      return
    }
    setStep(4)
  }

  function handleStep3() {
    if (razaoSocial.trim().length < 2) {
      toast.error("Informe a razão social / nome fantasia.")
      return
    }
    if (responsavel.trim().length < 2) {
      toast.error("Informe o nome do responsável.")
      return
    }
    setStep(4)
  }

  async function handleConfirm() {
    if (!termsRead) {
      trackFunnelSubmit({ funnel: FUNNEL, status: "blocked_terms_not_read" })
      toast.error("Leia os termos até o final.")
      return
    }
    if (!accepted) {
      trackFunnelSubmit({ funnel: FUNNEL, status: "blocked_terms_not_accepted" })
      toast.error("É necessário aceitar os termos.")
      return
    }
    setLoading(true)
    try {
      const fingerprint = await deviceFingerprint()
      const payload = {
        cnpj: onlyDigits(cnpj),
        razaoSocial: found ? agencyName || razaoSocial : razaoSocial,
        nomeFantasia: found ? agencyName || razaoSocial : razaoSocial,
        site,
        responsavel: responsavel || email.split("@")[0],
        email,
        cargo,
        telefone: onlyDigits(telefone),
        acceptTerms: accepted,
        fingerprint,
      }
      const res = await fetch("/api/plano/adesao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) throw new Error()
      trackFunnelSubmit({ funnel: FUNNEL, status: "success" })
      setStep(5)
    } catch {
      trackFunnelSubmit({ funnel: FUNNEL, status: "error" })
      toast.error("Algo deu errado. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const eyebrow = `PLANO DE JOGO 2027  /  0${step}`

  return (
    <div className="w-full max-w-[500px] rounded-[20px] border border-[#e5e5e5] bg-white p-6 sm:p-8">
      <Toaster position="top-center" richColors />

      {step !== 5 && <p className="text-[11px] font-bold text-[#4700d1]">{eyebrow}</p>}

      {step === 1 && (
        <div className="mt-[18px] flex flex-col gap-[18px]">
          <h1 className="text-[26px] font-bold leading-[1.25] text-[#0f0f0f] sm:text-[30px]">Vamos começar pelo seu e-mail</h1>
          <p className="text-[15px] leading-[1.25] text-[#62616b]">
            Identifique sua agência para aproveitar um cadastro existente ou iniciar uma nova adesão.
          </p>
          <Field label="E-mail corporativo" value={email} onChange={setEmail} placeholder="nome@agencia.com.br" type="email" inputMode="email" />
          <Field label="CNPJ da agência" value={maskCnpj(cnpj)} onChange={setCnpj} placeholder="00.000.000/0000-00" inputMode="numeric" />
          <button
            type="button"
            onClick={handleStep1}
            disabled={loading}
            className="w-fit rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#3a00a8] disabled:opacity-60"
          >
            {loading ? "Verificando..." : "Continuar"}
          </button>
          <button type="button" onClick={closeOrBack} className="w-fit text-[13px] font-medium text-[#62616b]">
            Voltar / fechar
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-[18px] flex flex-col gap-[18px]">
          <h1 className="text-[26px] font-bold leading-[1.25] text-[#0f0f0f] sm:text-[30px]">Confirme seu vínculo</h1>
          <p className="text-[15px] leading-[1.25] text-[#62616b]">
            Encontramos um possível registro. Valide seu e-mail antes de associar seu cadastro.
          </p>
          <Field label="Agência" value={agencyName || "Dados apresentados após validação"} onChange={() => {}} placeholder="" readOnly />
          <Field label="Nome do responsável" value={responsavel} onChange={setResponsavel} placeholder="Seu nome completo" />
          <Field label="Cargo" value={cargo} onChange={setCargo} placeholder="Seu cargo" />
          <Field label="Telefone ou WhatsApp" value={maskPhone(telefone)} onChange={setTelefone} placeholder="(00) 00000-0000" inputMode="tel" />
          <Field label="Site" value={site} onChange={setSite} placeholder="https://" type="url" inputMode="url" />
          <button
            type="button"
            onClick={handleStep2}
            className="w-fit rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#3a00a8]"
          >
            Validar meu vínculo
          </button>
          <button type="button" onClick={closeOrBack} className="w-fit text-[13px] font-medium text-[#62616b]">
            Voltar / fechar
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="mt-[18px] flex flex-col gap-[18px]">
          <h1 className="text-[26px] font-bold leading-[1.25] text-[#0f0f0f] sm:text-[30px]">Conte um pouco mais sobre você</h1>
          <p className="text-[15px] leading-[1.25] text-[#62616b]">Preencha somente os campos ainda não disponíveis na base.</p>
          <Field label="Razão social / nome fantasia" value={razaoSocial} onChange={setRazaoSocial} placeholder="Nome da agência" />
          <Field label="Nome do responsável" value={responsavel} onChange={setResponsavel} placeholder="Seu nome completo" />
          <Field label="Cargo" value={cargo} onChange={setCargo} placeholder="Seu cargo" />
          <Field label="Telefone ou WhatsApp" value={maskPhone(telefone)} onChange={setTelefone} placeholder="(00) 00000-0000" inputMode="tel" />
          <Field label="Site" value={site} onChange={setSite} placeholder="https://" type="url" inputMode="url" />
          <button
            type="button"
            onClick={handleStep3}
            className="w-fit rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#3a00a8]"
          >
            Revisar condições e assinar
          </button>
          <button type="button" onClick={closeOrBack} className="w-fit text-[13px] font-medium text-[#62616b]">
            Voltar / fechar
          </button>
        </div>
      )}

      {step === 4 && (
        <div className="mt-[18px] flex flex-col gap-[18px]">
          <h1 className="text-[26px] font-bold leading-[1.25] text-[#0f0f0f] sm:text-[30px]">Revise e assine a adesão</h1>
          <p className="text-[15px] leading-[1.25] text-[#62616b]">Leia as condições completas do Plano de Jogo.</p>
          <div className="flex items-center gap-6 text-[14px] font-semibold text-[#4700d1]">
            <button type="button" onClick={() => setFullscreen(true)}>
              Abrir em tela cheia
            </button>
            <a href="/para-agencias/adesao/termos" target="_blank" rel="noopener noreferrer">
              Baixar termos (PDF)
            </a>
          </div>
          <div
            onScroll={(e) => {
              const el = e.currentTarget
              if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) markTermsRead()
            }}
            className="h-[460px] max-h-[50vh] overflow-y-auto rounded-[12px] border border-[#e5e5e5] bg-[#f7f7f8] p-4"
          >
            <TermsBody />
          </div>
          <label className={`flex items-start gap-3 text-[13px] text-[#0f0f0f] ${termsRead ? "" : "opacity-60"}`}>
            <input
              type="checkbox"
              disabled={!termsRead}
              checked={accepted}
              onChange={(e) => {
                setAccepted(e.target.checked)
                trackFunnelTermsAccept({ funnel: FUNNEL, accepted: e.target.checked })
              }}
              className="mt-0.5 h-[18px] w-[18px] rounded-[4px] border border-[#e5e5e5] accent-[#4700d1]"
            />
            <span>Li e aceito os termos e tenho poderes para representar a agência.</span>
          </label>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!termsRead || !accepted || loading}
            className={`w-fit rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#3a00a8] ${
              termsRead && accepted && !loading ? "" : "cursor-not-allowed opacity-45"
            }`}
          >
            {loading ? "Enviando..." : "Confirmar adesão"}
          </button>
          <button type="button" onClick={closeOrBack} className="w-fit text-[13px] font-medium text-[#62616b]">
            Voltar / fechar
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="flex flex-col gap-[18px]">
          <p className="text-[11px] font-bold text-[#4700d1]">PLANO DE JOGO 2027  /  05</p>
          <h1 className="text-[26px] font-bold leading-[1.25] text-[#0f0f0f] sm:text-[30px]">Seu Plano de Jogo começa aqui</h1>
          <p className="text-[15px] leading-[1.25] text-[#62616b]">
            Cadastro recebido. A equipe Retize confirmará a adesão e orientará os próximos passos.
          </p>
          <ConsultantsLink className="w-fit rounded-[28px] bg-[#4700d1] px-5 py-3.5 text-[14px] font-semibold text-white hover:bg-[#3a00a8]">
            Fale com nossos consultores
          </ConsultantsLink>
          <button type="button" onClick={() => router.push("/para-agencias")} className="w-fit text-[13px] font-medium text-[#62616b]">
            Voltar / fechar
          </button>
        </div>
      )}

      {fullscreen && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4">
          <div className="relative flex max-h-[90vh] w-full max-w-[720px] flex-col gap-4 rounded-[12px] border border-[#dcd7e4] bg-[#f7f6f9] p-6">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-bold text-[#4700d1]">TERMOS DO PROGRAMA</p>
              <button type="button" onClick={() => setFullscreen(false)} aria-label="Fechar" className="text-[24px] leading-none text-[#625d70]">
                ×
              </button>
            </div>
            <div
              onScroll={(e) => {
                const el = e.currentTarget
                if (el.scrollTop + el.clientHeight >= el.scrollHeight - 8) markTermsRead()
              }}
              className="overflow-y-auto"
            >
              <TermsBody />
            </div>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="w-fit rounded-[28px] bg-[#4700d1] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#3a00a8]"
            >
              Voltar aos termos
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
