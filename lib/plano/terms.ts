import { createHash } from "node:crypto"
import { TERMS_VERSION } from "@/lib/plano/config"

export function computeTermsHash(version: string = TERMS_VERSION): string {
  return createHash("sha256").update(`plano-de-jogo-2027::${version}`).digest("hex")
}
