export async function deviceFingerprint(): Promise<string> {
  if (typeof window === "undefined" || typeof crypto === "undefined" || !crypto.subtle) return ""
  const parts = [
    navigator.userAgent,
    navigator.platform,
    navigator.language,
    (navigator.languages ?? []).join(","),
    `${screen.width}x${screen.height}x${screen.colorDepth}`,
    String(window.devicePixelRatio ?? ""),
    Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
    String(navigator.hardwareConcurrency ?? ""),
    String(navigator.maxTouchPoints ?? ""),
  ]
  try {
    const data = new TextEncoder().encode(parts.join("|"))
    const digest = await crypto.subtle.digest("SHA-256", data)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
  } catch {
    return ""
  }
}
