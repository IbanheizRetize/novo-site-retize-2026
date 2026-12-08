import { getDb } from "../lib/firebase"

async function main() {
  const db = getDb()
  const snap = await db.collection("agencias").limit(1).get()
  console.log("firestore ok — docs lidos:", snap.size)
  const ss = await db.collection("aportes").limit(1).get()
  console.log("aportes ok — docs lidos:", ss.size)
}

main().catch((err) => {
  console.error("erro:", err?.message ?? err)
  process.exit(1)
})
