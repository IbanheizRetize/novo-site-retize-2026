export const GA_MEASUREMENT_ID = "G-8NX7K07YH0"

declare global {
  interface Window {
    gtag: (...args: unknown[]) => void
    dataLayer: unknown[]
    __gtagFlush?: ReturnType<typeof setInterval>
  }
}

const pending: Array<() => void> = []

/** Low-level wrapper — safe to call during SSR (no-ops) and before gtag loads (queues). */
export function event(action: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined") return
  if (typeof window.gtag === "function") {
    window.gtag("event", action, params)
    return
  }
  pending.push(() => window.gtag("event", action, params))
  if (!window.__gtagFlush) {
    let attempts = 0
    window.__gtagFlush = setInterval(() => {
      attempts += 1
      if (typeof window.gtag === "function") {
        if (window.__gtagFlush) clearInterval(window.__gtagFlush)
        window.__gtagFlush = undefined
        pending.splice(0).forEach((fn) => fn())
      } else if (attempts > 60) {
        if (window.__gtagFlush) clearInterval(window.__gtagFlush)
        window.__gtagFlush = undefined
        pending.length = 0
      }
    }, 200)
  }
}

// ─── GTM dataLayer ───────────────────────────────────────────────────────────

/** Push a plain object to the GTM dataLayer (feeds GTM Data Layer Variables/tags). */
export function pushDataLayer(payload: Record<string, unknown>) {
  if (typeof window === "undefined") return
  const dl = (window.dataLayer = window.dataLayer || [])
  dl.push(payload)
}

// ─── Typed event helpers ─────────────────────────────────────────────────────

/** Contact form sent successfully. */
export function trackContactFormSubmit(params: { form_id: string }) {
  event("contact_form_submit", params)
}

/** Lead capture form sent (PDF gated). */
export function trackGenerateLead(params: { form_id: string }) {
  event("generate_lead", params)
}

/** PDF file opened after successful lead form submission. */
export function trackFileDownload(params: { file_name: string; link_text?: string }) {
  event("file_download", params)
}

/** Any anchor that opens an external URL. */
export function trackExternalLinkClick(params: { link_url: string; link_text: string }) {
  event("external_link_click", params)
}

/** Video play triggered by the user (or autoplay becoming ready). */
export function trackVideoPlay(params: { video_id: string }) {
  event("video_start", params)
}

/** Carousel arrow / dot / swipe navigation. */
export function trackCarouselNavigate(params: {
  carousel_id: string
  slide_index: number
  direction?: "prev" | "next" | "dot" | "swipe_prev" | "swipe_next"
}) {
  event("carousel_navigate", params)
}

/** User switched the UI language. */
export function trackLanguageChange(params: { from_locale: string; to_locale: string }) {
  event("language_change", params)
}

/** Internal CTA button clicked (navigation / scroll). */
export function trackCtaClick(params: { cta_id: string; cta_text?: string }) {
  event("cta_click", params)
}

// ─── Intention / funnel events ───────────────────────────────────────────────

/** Page scroll depth milestone (25/50/75/90/100). */
export function trackScrollDepth(params: { page: string; percent: number }) {
  event("scroll_depth", params)
}

/** A page section entered the viewport. */
export function trackSectionView(params: { page: string; section_id: string }) {
  event("section_view", params)
}

/** A step of a conversion funnel was reached. */
export function trackFunnelStep(params: { funnel: string; step: number; step_name: string }) {
  event("funnel_step", params)
}

/** Agency/CNPJ lookup result during the funnel. */
export function trackFunnelLookup(params: { funnel: string; found: boolean }) {
  event("funnel_lookup", { funnel: params.funnel, found: params.found ? "true" : "false" })
}

/** User scrolled the terms to the end (enabled the checkbox). */
export function trackFunnelTermsRead(params: { funnel: string }) {
  event("funnel_terms_read", params)
}

/** User toggled the terms acceptance checkbox. */
export function trackFunnelTermsAccept(params: { funnel: string; accepted: boolean }) {
  event("funnel_terms_accept", { funnel: params.funnel, accepted: params.accepted ? "true" : "false" })
}

/** Funnel submission outcome. */
export function trackFunnelSubmit(params: { funnel: string; status: string }) {
  event("funnel_submit", params)
}

/** User opened the participant / extract modal. */
export function trackExtratoOpen() {
  event("extrato_open")
}

/** Extract request outcome. */
export function trackExtratoSubmit(params: { status: string; error?: string }) {
  event("extrato_submit", params)
}

/** User opened the consultants modal. */
export function trackConsultantsOpen() {
  event("consultants_open")
}
