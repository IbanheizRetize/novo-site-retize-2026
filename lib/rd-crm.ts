import { CNPJ_FIELD_ID, RD_BASE_URL } from "@/lib/plano/config"

export function normalizeCnpj(value: string): string {
  return (value ?? "").replace(/\D/g, "")
}

interface RdRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  query?: Record<string, string>
}

async function rdRequest<T>(path: string, opts: RdRequestOptions = {}): Promise<T> {
  const token = process.env.RD_CRM_TOKEN
  if (!token) throw new Error("RD_CRM_TOKEN não configurado no ambiente")

  const params = new URLSearchParams(opts.query ?? {})
  params.set("token", token)

  const res = await fetch(`${RD_BASE_URL}${path}?${params.toString()}`, {
    method: opts.method ?? "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
    cache: "no-store",
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => "")
    throw new Error(`RD CRM ${res.status} em ${path}: ${detail.slice(0, 300)}`)
  }

  return (await res.json()) as T
}

export interface RdOrganization {
  id: string
  _id?: string
  name: string
  url?: string | null
  contacts?: Array<{ id?: string; name?: string; emails?: Array<{ email: string }> }>
  custom_fields?: Array<{ custom_field_id: string; value: string }>
  organization_custom_fields?: Array<{ custom_field_id: string; value: string }>
}

interface RdOrganizationsPage {
  total: number
  has_more: boolean
  organizations: RdOrganization[]
}

async function listOrganizationsPage(page: number, limit = 200): Promise<RdOrganizationsPage> {
  return rdRequest<RdOrganizationsPage>("/organizations", {
    query: { limit: String(limit), page: String(page) },
  })
}

export async function findOrganizationByCnpj(cnpj: string): Promise<RdOrganization | null> {
  const target = normalizeCnpj(cnpj)
  if (!target) return null

  let page = 1
  for (;;) {
    const data = await listOrganizationsPage(page)
    const found = data.organizations.find((org) => {
      const fields = [...(org.custom_fields ?? []), ...(org.organization_custom_fields ?? [])]
      return fields.some(
        (field) => field.custom_field_id === CNPJ_FIELD_ID && normalizeCnpj(field.value) === target,
      )
    })
    if (found) return found
    if (!data.has_more) return null
    page += 1
    if (page > 50) return null
  }
}

export async function createOrganization(input: {
  name: string
  url?: string
  cnpj: string
}): Promise<RdOrganization> {
  return rdRequest<RdOrganization>("/organizations", {
    method: "POST",
    body: {
      organization: {
        name: input.name,
        url: input.url || undefined,
        organization_custom_fields: [
          { custom_field_id: CNPJ_FIELD_ID, value: normalizeCnpj(input.cnpj) },
        ],
      },
    },
  })
}

export async function updateOrganization(
  id: string,
  input: { url?: string; name?: string },
): Promise<void> {
  await rdRequest(`/organizations/${id}`, {
    method: "PUT",
    body: { organization: input },
  })
}

export interface RdContact {
  id: string
  _id?: string
  name: string
  emails?: Array<{ email: string }>
  organization_id?: string | null
}

export async function findContactByEmail(email: string): Promise<RdContact | null> {
  const target = (email ?? "").trim().toLowerCase()
  if (!target) return null

  let page = 1
  for (;;) {
    const data = await rdRequest<{ total: number; has_more: boolean; contacts: RdContact[] }>("/contacts", {
      query: { limit: "200", page: String(page) },
    })
    const found = data.contacts.find((contact) =>
      (contact.emails ?? []).some((e) => (e.email ?? "").toLowerCase() === target),
    )
    if (found) return found
    if (!data.has_more) return null
    page += 1
    if (page > 50) return null
  }
}

export async function getOrganization(id: string): Promise<RdOrganization> {
  return rdRequest<RdOrganization>(`/organizations/${id}`)
}

export interface DealContactInput {
  name: string
  email: string
  phone?: string
  title?: string
}

export async function createPlanoDeal(input: {
  organizationId: string
  dealName: string
  stageId: string
  ownerId: string
  contact: DealContactInput
  note?: string
}): Promise<{ id: string; _id?: string }> {
  const contact: Record<string, unknown> = {
    name: input.contact.name,
    emails: [{ email: input.contact.email }],
  }
  if (input.contact.phone) {
    contact.phones = [{ phone: input.contact.phone, type: "cellphone" }]
  }
  if (input.contact.title) {
    contact.title = input.contact.title
  }

  return rdRequest<{ id: string; _id?: string }>("/deals", {
    method: "POST",
    body: {
      deal: {
        deal_stage_id: input.stageId,
        name: input.dealName,
        rating: 1,
        user_id: input.ownerId,
      },
      organization: { _id: input.organizationId },
      contacts: [contact],
    },
  })
}
