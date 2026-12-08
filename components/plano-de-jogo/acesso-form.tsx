"use client"

import { useState } from "react"
import { Toaster, toast } from "sonner"

export function AcessoForm() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function submit() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Informe um e-mail válido.")
      return
    }
    setLoading(true)
    try {
      const res = await fetch("/api/plano/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      if (!res.ok) throw new Error()
      setSent(true)
    } catch {
      toast.error("Algo deu errado. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-[#e5e5e5] bg-white p-8 text-center">
        <Toaster position="top-center" richColors />
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#4700d1]/10 text-2xl">✉️</div>
        <h2 className="text-[24px] font-bold text-[#141123]">Verifique seu e-mail</h2>
        <p className="mt-3 text-[15px] leading-relaxed text-[#62616b]">
          Se <strong>{email}</strong> estiver cadastrado em uma agência participante, enviamos um link de acesso.
          O link expira em 20 minutos.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-[#e5e5e5] bg-white p-6 sm:p-8">
      <Toaster position="top-center" richColors />
      <p className="text-[12px] font-bold tracking-[0.04em] text-[#4700d1]">ÁREA DO PARTICIPANTE</p>
      <h2 className="mt-3 text-[26px] font-bold leading-tight text-[#141123]">Já faço parte do programa</h2>
      <p className="mt-2 text-[14px] leading-relaxed text-[#62616b]">
        Informe seu e-mail corporativo para receber um link de acesso à sua área da agência.
      </p>
      <label className="mt-5 flex flex-col gap-1.5">
        <span className="text-[13px] font-semibold text-[#141123]">E-mail corporativo</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="voce@suaagencia.com"
          className="h-11 rounded-lg border border-[#d8d3e1] bg-white px-3.5 text-[15px] text-[#141123] outline-none focus:border-[#4700d1]"
        />
      </label>
      <button
        type="button"
        onClick={submit}
        disabled={loading}
        className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-[28px] bg-[#4700d1] text-[14px] font-semibold text-white hover:bg-[#3a00a8] disabled:opacity-60"
      >
        {loading ? "Enviando..." : "Receber link de acesso"}
      </button>
    </div>
  )
}
