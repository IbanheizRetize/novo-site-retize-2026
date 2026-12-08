import { createHmac, timingSafeEqual } from "crypto"

export const SESSION_COOKIE = "plano_session"

export interface SessionPayload {
  email: string
  contactId: string
  organizationId: string
  exp: number
}

function getSecret(): string {
  const secret = process.env.JWT_SIGNING_SECRET
  if (!secret) throw new Error("JWT_SIGNING_SECRET não configurado no ambiente")
  return secret
}

function b64url(input: string): string {
  return Buffer.from(input).toString("base64url")
}

export function signToken(payload: SessionPayload): string {
  const body = b64url(JSON.stringify(payload))
  const signature = createHmac("sha256", getSecret()).update(body).digest("base64url")
  return `${body}.${signature}`
}

export function verifyToken(token: string | undefined | null): SessionPayload | null {
  if (!token) return null
  const [body, signature] = token.split(".")
  if (!body || !signature) return null

  const expected = createHmac("sha256", getSecret()).update(body).digest("base64url")
  const a = Buffer.from(signature)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf-8")) as SessionPayload
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null
    return payload
  } catch {
    return null
  }
}

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSeconds,
  }
}
