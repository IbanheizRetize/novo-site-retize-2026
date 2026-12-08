export const RD_BASE_URL = process.env.RD_CRM_BASE_URL ?? "https://crm.rdstation.com/api/v1"

// Funil "Jornada RevOps" → etapa "Decisão"
export const PLANO_PIPELINE_ID = process.env.RD_PLANO_PIPELINE_ID ?? "6a1f1fda65b5b4001ec20044"
export const PLANO_STAGE_ID = process.env.RD_PLANO_STAGE_ID ?? "6a1f1fda65b5b4001ec20048"

// Campo personalizado "CNPJ" na entidade organization
export const CNPJ_FIELD_ID = process.env.RD_CNPJ_FIELD_ID ?? "6b176973d369bc001d600772"

// Responsável padrão das negociações (Alê Galliotti)
export const PLANO_OWNER_ID = process.env.RD_PLANO_OWNER_ID ?? "6ab1736bc5192b0020ed0c94"

export const TERMS_VERSION = process.env.PLANO_TERMS_VERSION ?? "2027.1"
