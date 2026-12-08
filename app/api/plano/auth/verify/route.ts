import { NextResponse } from "next/server"
import { SESSION_COOKIE, sessionCookieOptions, signToken, verifyToken } from "@/lib/plano/session"

export const dynamic = "force-dynamic"

const SESSION_TTL = 60 * 60 * 24 * 7 // 7 dias

export async function GET(request: Request) {
  const url = new URL(request.url)
  const payload = verifyToken(url.searchParams.get("t"))

  if (!payload) {
    return NextResponse.redirect(new URL("/para-agencias/acesso?erro=link", request.url))
  }

  const sessionToken = signToken({ ...payload, exp: Math.floor(Date.now() / 1000) + SESSION_TTL })
  const response = NextResponse.redirect(new URL("/para-agencias/area", request.url))
  response.cookies.set(SESSION_COOKIE, sessionToken, sessionCookieOptions(SESSION_TTL))
  return response
}
