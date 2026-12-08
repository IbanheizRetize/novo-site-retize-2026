"use client"

import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import Image from "next/image"
import { CONSULTANTS_CALENDAR_URL } from "@/lib/plano/links"
import { trackConsultantsOpen, trackExternalLinkClick } from "@/lib/gtag"

function Modal({ onClose }: { onClose: () => void }) {
  const [mounted, setMounted] = useState(false)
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

  if (!mounted) return null

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-8" onClick={onClose}>
      <div
        className="relative max-h-[calc(100vh-2rem)] w-full max-w-[540px] overflow-y-auto rounded-[14px] border border-[#e5e0ed] bg-white px-6 py-6 sm:px-8 sm:py-[25px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <p className="flex-1 text-[11px] font-bold text-[#4700d1]">PLANO DE JOGO 2027</p>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-[24px] leading-none text-[#625d70]">
            ×
          </button>
        </div>

        <div className="mt-[18px] flex items-center gap-4">
          <div className="flex flex-1 flex-col gap-2.5">
            <h2 className="text-[24px] font-bold leading-tight text-[#141123] sm:text-[29px]">
              Vamos desenhar seu Plano de Jogo?
            </h2>
            <p className="text-[14px] leading-[1.35] text-[#625d70]">
              Converse com nossos consultores e descubra como transformar a verba dos seus clientes em oportunidades no
              esporte.
            </p>
          </div>
          <div className="relative h-[100px] w-[90px] shrink-0 overflow-hidden rounded-[8px] sm:h-[124px] sm:w-[120px]">
            <Image src="/para-agencias/prancheta-tatica.png" alt="" fill sizes="120px" className="object-cover" />
          </div>
        </div>

        <div className="mt-[18px] rounded-[8px] bg-[#f4f0fc] px-[18px] py-4">
          <p className="text-[15px] font-bold text-[#141123]">Uma conversa para a sua agência</p>
          <ul className="mt-2.5 flex flex-col gap-1 text-[14px] leading-[1.4] text-[#625d70]">
            <li>• Objetivos de mídia e carteira de anunciantes</li>
            <li>• Formatos, segmentações e oportunidades</li>
            <li>• Condições comerciais e próximos passos</li>
          </ul>
        </div>

        <a
          href={CONSULTANTS_CALENDAR_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackExternalLinkClick({ link_url: CONSULTANTS_CALENDAR_URL, link_text: "Ver horários e agendar" })}
          className="mt-[18px] flex h-12 w-full items-center justify-center rounded-[24px] bg-[#4700d1] text-[14px] font-semibold text-white transition-colors hover:bg-[#3a00a8]"
        >
          Ver horários e agendar
        </a>

        <p className="mt-3 text-center text-[12px] leading-snug text-[#625d70]">
          Você será direcionado à agenda oficial dos consultores da Retize.
        </p>
        <button type="button" onClick={onClose} className="mt-2 w-full text-center text-[13px] font-semibold text-[#4700d1]">
          Voltar para o Plano de Jogo
        </button>
      </div>
    </div>,
    document.body,
  )
}

export function ConsultantsLink({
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
          trackConsultantsOpen()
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
