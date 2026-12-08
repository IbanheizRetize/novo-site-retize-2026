import fs from "node:fs"
import crypto from "node:crypto"

const SPREADSHEET_ID = "1rrE38W_ZGSFJ6AyOP_YFUbgvvMOkgKMAkBLzlLhqL8o"
const SHEETS = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`

interface ServiceAccount {
  client_email: string
  private_key: string
  token_uri: string
}

function getCredentials(): ServiceAccount | null {
  const raw = process.env.GOOGLE_SA_JSON
  if (raw) {
    try {
      return JSON.parse(raw) as ServiceAccount
    } catch {
      return null
    }
  }
  const path = process.env.GOOGLE_SA_JSON_PATH
  if (path) {
    try {
      return JSON.parse(fs.readFileSync(path, "utf8")) as ServiceAccount
    } catch {
      return null
    }
  }
  return null
}

async function getAccessToken(): Promise<string> {
  const sa = getCredentials()
  if (!sa) throw new Error("Service account do Sheets não configurada")

  const iat = Math.floor(Date.now() / 1000)
  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url")
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: "https://www.googleapis.com/auth/spreadsheets",
      aud: sa.token_uri,
      iat,
      exp: iat + 3600,
    }),
  ).toString("base64url")

  const signer = crypto.createSign("RSA-SHA256")
  signer.update(`${header}.${claim}`)
  signer.end()
  const signature = signer.sign(sa.private_key, "base64url")

  const res = await fetch(sa.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claim}.${signature}`,
    }),
  })
  const json = await res.json()
  if (!json.access_token) throw new Error("Falha ao obter token do Sheets")
  return json.access_token as string
}

/**
 * Insere ou atualiza uma linha na aba `agencias` (view replicada).
 * A coluna A é o ID_RD (id da organização no RD Station).
 */
export async function upsertAgencyRow(row: string[]): Promise<void> {
  const token = await getAccessToken()
  const id = String(row[0] ?? "").trim()

  const readRes = await fetch(`${SHEETS}/values/${encodeURIComponent("agencias!A:A")}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const readJson = await readRes.json()
  const values: string[][] = readJson.values ?? []
  const rowIndex = values.findIndex((r, i) => i > 0 && String(r[0] ?? "").trim() === id)

  if (rowIndex > 0) {
    const range = `agencias!A${rowIndex + 1}`
    const res = await fetch(`${SHEETS}/values/${encodeURIComponent(range)}?valueInputOption=RAW`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [row] }),
    })
    if (!res.ok) throw new Error(`Sheets update ${res.status}`)
    return
  }

  const res = await fetch(
    `${SHEETS}/values/${encodeURIComponent("agencias!A1")}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ values: [row] }),
    },
  )
  if (!res.ok) throw new Error(`Sheets append ${res.status}`)
}
