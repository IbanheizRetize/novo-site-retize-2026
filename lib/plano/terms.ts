import { createHash } from "node:crypto"
import { TERMS_VERSION } from "@/lib/plano/config"
import { TERMO_BLOCKS } from "@/lib/plano/termo-texto"

export function computeTermsHash(version: string = TERMS_VERSION): string {
  const text = TERMO_BLOCKS.map((block) => block.text).join("\n")
  return createHash("sha256").update(`plano-de-jogo-2027::${version}::${text}`).digest("hex")
}
