import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app"
import { getFirestore, type Firestore } from "firebase-admin/firestore"

function init() {
  if (getApps().length) return getApps()[0]
  const projectId = process.env.GOOGLE_CLOUD_PROJECT ?? process.env.GCP_PROJECT ?? "retize-prod"
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT
  const credential = raw ? cert(JSON.parse(raw)) : applicationDefault()
  return initializeApp({ credential, projectId })
}

export function getDb(): Firestore {
  init()
  return getFirestore()
}
