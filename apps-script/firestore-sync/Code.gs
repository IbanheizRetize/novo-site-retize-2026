/**
 * Plano de Jogo 2027 — Sync planilha → Firestore
 *
 * Abas sincronizadas:
 *   aportes    -> coleção Firestore "aportes"    (id = ID_Aporte)
 *   campanhas  -> coleção Firestore "campanhas"  (id = ID_Campanha)
 *
 * Regras:
 *  - Cada linha vira um documento no Firestore (upsert idempotente pelo ID).
 *  - Se a coluna de ID estiver vazia, o script gera um UUID e grava de volta na planilha.
 *  - Use o menu "Plano de Jogo" na planilha para sincronizar manualmente ou criar o gatilho.
 */

const PROJECT_ID = "retize-prod"
const FIRESTORE_DB = "(default)"
const SPREADSHEET_ID = "1rrE38W_ZGSFJ6AyOP_YFUbgvvMOkgKMAkBLzlLhqL8o"

const TABS = {
  aportes: { idCol: "ID_Aporte" },
  campanhas: { idCol: "ID_Campanha" },
}

const NUMERIC_FIELDS = new Set([
  "ValorFinanceiro",
  "BonificacaoPct",
  "CreditosBonus",
  "ConsumoFinanceiro",
  "ConsumoBonus",
  "Impressoes",
  "Cliques",
  "CTR",
  "ConsumoDisplay",
  "ConsumoSocial",
  "ConsumoTransmissoes",
  "ConsumoCRM",
  "ImpactosDisplay",
  "ImpactosSocial",
  "ImpactosTransmissoes",
  "ImpactosCRM",
])

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Plano de Jogo")
    .addItem("Sincronizar com Firestore", "syncAll")
    .addItem("Criar gatilho (diário 06:00)", "createTrigger")
    .addToUi()
}

function getSpreadsheet() {
  return SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.openById(SPREADSHEET_ID)
}

function toastSafe(message) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    if (ss) ss.toast(message, "Plano de Jogo", 5)
  } catch (e) {
    // sem UI (ex.: execução pelo editor) — ignora
  }
}

function syncAll() {
  const ss = getSpreadsheet()
  let total = 0
  Object.keys(TABS).forEach(function (tab) {
    total += syncTab(ss, tab)
  })
  toastSafe("Sincronizado: " + total + " linha(s) com o Firestore")
}

function syncTab(ss, tabName) {
  const sheet = ss.getSheetByName(tabName)
  if (!sheet) return 0

  const values = sheet.getDataRange().getValues()
  if (values.length < 2) return 0

  const headers = values[0].map(function (h) {
    return String(h).trim()
  })
  const idIndex = headers.indexOf(TABS[tabName].idCol)
  if (idIndex < 0) {
    throw new Error("Coluna " + TABS[tabName].idCol + " não encontrada na aba " + tabName)
  }

  const token = ScriptApp.getOAuthToken()
  let count = 0

  for (let r = 1; r < values.length; r++) {
    const row = values[r]
    const isEmpty = row.every(function (c) {
      return c === "" || c === null
    })
    if (isEmpty) continue

    let id = String(row[idIndex] || "").trim()
    if (!id) {
      id = Utilities.getUuid()
      sheet.getRange(r + 1, idIndex + 1).setValue(id)
    }

    const fields = {}
    const fieldPaths = []
    headers.forEach(function (header, c) {
      if (!header) return
      fields[header] = toFirestoreValue(header, row[c])
      fieldPaths.push(header)
    })
    fields.source = { stringValue: "sheets" }
    fields.syncedAt = { timestampValue: new Date().toISOString() }
    fieldPaths.push("source", "syncedAt")

    writeDocument(token, tabName, id, fields, fieldPaths)
    count++
  }

  return count
}

function toFirestoreValue(header, value) {
  if (value === "" || value === null || value === undefined) return { nullValue: null }
  if (value instanceof Date) return { timestampValue: value.toISOString() }
  if (typeof value === "number") return { doubleValue: value }

  const text = String(value).trim()
  if (NUMERIC_FIELDS.has(header)) {
    const parsed = parseNumber(text)
    if (parsed !== null) return { doubleValue: parsed }
  }
  return { stringValue: text }
}

function parseNumber(text) {
  if (!text) return null
  let s = text.replace(/[R$\s]/g, "").replace(/%/g, "")
  if (s.indexOf(",") >= 0 && s.indexOf(".") >= 0) {
    s = s.replace(/\./g, "").replace(",", ".")
  } else if (s.indexOf(",") >= 0) {
    s = s.replace(",", ".")
  }
  const n = Number(s)
  return isNaN(n) ? null : n
}

function writeDocument(token, collection, id, fields, fieldPaths) {
  const url =
    "https://firestore.googleapis.com/v1/projects/" +
    PROJECT_ID +
    "/databases/" +
    FIRESTORE_DB +
    "/documents/" +
    collection +
    "/" +
    encodeURIComponent(id)
  const mask = fieldPaths
    .map(function (f) {
      return "updateMask.fieldPaths=" + encodeURIComponent(f)
    })
    .join("&")

  const res = UrlFetchApp.fetch(url + "?" + mask, {
    method: "patch",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + token },
    payload: JSON.stringify({ fields: fields }),
    muteHttpExceptions: true,
  })

  const code = res.getResponseCode()
  if (code >= 300) {
    throw new Error("Firestore " + collection + "/" + id + " -> " + code + ": " + res.getContentText())
  }
}

function createTrigger() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncAll") ScriptApp.deleteTrigger(t)
  })
  ScriptApp.newTrigger("syncAll").timeBased().everyDays(1).atHour(6).create()
  toastSafe("Gatilho diário criado (06:00).")
}

function testConnection() {
  const token = ScriptApp.getOAuthToken()
  const url =
    "https://firestore.googleapis.com/v1/projects/" +
    PROJECT_ID +
    "/databases/" +
    FIRESTORE_DB +
    "/documents/aportes?pageSize=1"
  const res = UrlFetchApp.fetch(url, {
    headers: { Authorization: "Bearer " + token },
    muteHttpExceptions: true,
  })
  Logger.log(res.getResponseCode() + " " + res.getContentText().slice(0, 300))
}
