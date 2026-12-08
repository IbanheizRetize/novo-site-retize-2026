"use client"

import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { Toaster, toast } from "sonner"
import { maskCnpj, onlyDigits } from "@/lib/plano/masks"
import { trackExtratoOpen, trackExtratoSubmit } from "@/lib/gtag"

function Modal({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false)
  const [cnpj, setCnpj] = useState("")
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => setMounted(true), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      document.body.style.overflow = ""
    }
  }, [onClose])

  async function submit() {
    if (onlyDigits(cnpj).length !== 14) {
      toast.error("Informe um CNPJ válido.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Informe um e-mail válido.")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/plano/extrato", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cnpj: onlyDigits(cnpj), email }),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        const code = data?.error
        trackExtratoSubmit({ status: "error", error: String(code ?? "unknown") })
        if (code === "agency_not_found") toast.error("CNPJ não encontrado na nossa base de agências.")
        else if (code === "email_domain_mismatch") toast.error("O e-mail não corresponde ao domínio cadastrado da agência.")
        else toast.error("Algo deu errado. Tente novamente.")
        return
      }
      trackExtratoSubmit({ status: "success" })
      setDone(true)
    } catch {
      trackExtratoSubmit({ status: "error", error: "exception" })
      toast.error("Algo deu errado. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-8" onClick={onClose}>
      <div
        className="relative max-h-[calc(100vh-2rem)] w-full max-w-[540px] overflow-y-auto rounded-[14px] border border-[#e5e0ed] bg-white px-6 py-6 sm:px-8 sm:py-[25px]"
        onClick={(e) => e.stopPropagation()}
      >
        <Toaster position="top-center" richColors />
        <div className="flex items-center gap-3">
          <p className="flex-1 text-[11px] font-bold text-[#4700d1]">PLANO DE JOGO 2027</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-[24px] leading-none text-[#625d70]">
            ×
          </button>
        </div>

        {done ? (
          <div className="mt-4 flex flex-col items-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#4700d1]/10 text-2xl">✓</div>
            <h2 className="text-[24px] font-bold text-[#141123]">Solicitação recebida!</h2>
            <p className="text-[14px] leading-relaxed text-[#625d70]">
              Vamos enviar o extrato consolidado para <strong>{email}</strong>. Você também pode falar com nossos
              consultores se precisar de ajuda.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 rounded-[28px] bg-[#4700d1] px-5 py-3 text-[14px] font-semibold text-white hover:bg-[#3a00a8]"
            >
              Voltar para o Plano de Jogo
            </button>
          </div>
        ) : (
          <>
            <h2 className="mt-[18px] text-[24px] font-bold leading-tight text-[#141123] sm:text-[29px]">Solicitar extrato</h2>
            <p className="mt-2 text-[14px] leading-[1.35] text-[#625d70]">
              Informe o CNPJ da agência e seu e-mail corporativo. Validamos o domínio e enviamos o extrato por e-mail.
            </p>

            <label className="mt-4 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-[#141123]">CNPJ da agência</span>
              <input
                value={maskCnpj(cnpj)}
                onChange={(e) => setCnpj(e.target.value)}
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                className="h-11 rounded-[10px] border border-[#e5e5e5] px-3.5 text-[15px] text-[#141123] outline-none focus:border-[#4700d1]"
              />
            </label>
            <label className="mt-3 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-[#141123]">E-mail corporativo</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@suaagencia.com"
                className="h-11 rounded-[10px] border border-[#e5e5e5] px-3.5 text-[15px] text-[#141123] outline-none focus:border-[#4700d1]"
              />
            </label>

            <button
              type="button"
              onClick={submit}
              disabled={loading}
              className="mt-4 flex h-12 w-full items-center justify-center rounded-[24px] bg-[#4700d1] text-[14px] font-semibold text-white hover:bg-[#3a00a8] disabled:opacity-60"
            >
              {loading ? "Enviando..." : "Solicitar extrato por e-mail"}
            </button>
            <p className="mt-3 text-center text-[12px] leading-snug text-[#625d70]">
              Por segurança, o e-mail precisa ser do domínio cadastrado da agência.
            </p>
            <button type="button" onClick={onClose} className="mt-2 w-full text-center text-[13px] font-semibold text-[#4700d1]">
              Voltar para o Plano de Jogo
            </button>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}

export function ParticipantLink({
  className,
  children,
  onClick,
}: {
  className?: string
  children: ReactNode
  onClick?: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          trackExtratoOpen()
          onClick?.()
          setOpen(true)
        }}
      >
        {children}
      </button>
      {open && <Modal onClose={() => setOpen(false)} />}
    </>
  )
}
