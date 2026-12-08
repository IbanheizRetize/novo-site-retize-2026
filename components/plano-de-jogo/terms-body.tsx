import { TERMO_BLOCKS } from "@/lib/plano/termo-texto"

export function TermsBody({ compact = true }: { compact?: boolean }) {
  const text = compact ? "text-[13px]" : "text-[15px]"
  const heading = compact ? "text-[13px]" : "text-[16px]"

  return (
    <div className="flex flex-col gap-3 text-[#3a3646]">
      {TERMO_BLOCKS.map((block, i) => {
        if (block.type === "title") {
          return (
            <h2 key={i} className={`text-center font-bold uppercase leading-tight text-[#151226] ${compact ? "text-[15px]" : "text-[22px]"}`}>
              {block.text}
            </h2>
          )
        }
        if (block.type === "subtitle") {
          return (
            <p key={i} className={`text-center font-bold uppercase leading-tight text-[#151226] ${compact ? "text-[13px]" : "text-[16px]"}`}>
              {block.text}
            </p>
          )
        }
        if (block.type === "h") {
          return (
            <h3 key={i} className={`mt-2 font-bold uppercase leading-snug text-[#151226] ${heading}`}>
              {block.text}
            </h3>
          )
        }
        if (block.type === "lead") {
          return (
            <p key={i} className={`font-bold leading-[1.5] text-[#151226] ${text}`}>
              {block.text}
            </p>
          )
        }
        if (block.type === "li") {
          return (
            <p key={i} className={`pl-4 text-justify leading-[1.5] ${text}`}>
              {block.text}
            </p>
          )
        }
        return (
          <p key={i} className={`text-justify leading-[1.5] ${text}`}>
            {block.text}
          </p>
        )
      })}
      {compact && (
        <p className="text-[13px] font-semibold text-[#4700d1]">Role até o final para habilitar o aceite.</p>
      )}
    </div>
  )
}
