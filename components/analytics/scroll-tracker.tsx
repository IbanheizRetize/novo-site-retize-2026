"use client"

import { useEffect } from "react"
import { trackScrollDepth, trackSectionView } from "@/lib/gtag"

const MILESTONES = [25, 50, 75, 90, 100]

export function ScrollTracker({ page, sections }: { page: string; sections: string[] }) {
  useEffect(() => {
    const fired = new Set<number>()
    const compute = () => {
      const el = document.documentElement
      const scrollable = el.scrollHeight - el.clientHeight
      const top = window.scrollY || el.scrollTop || 0
      const pct = scrollable <= 0 ? 100 : Math.min(100, Math.round((top / scrollable) * 100))
      for (const m of MILESTONES) {
        if (pct >= m && !fired.has(m)) {
          fired.add(m)
          trackScrollDepth({ page, percent: m })
        }
      }
    }
    compute()
    window.addEventListener("scroll", compute, { passive: true })
    window.addEventListener("resize", compute)
    return () => {
      window.removeEventListener("scroll", compute)
      window.removeEventListener("resize", compute)
    }
  }, [page])

  const key = sections.join(",")
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const seen = new Set<string>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const id = (entry.target as HTMLElement).id
          if (!id || seen.has(id)) continue
          seen.add(id)
          trackSectionView({ page, section_id: id })
        }
      },
      { threshold: 0.3 },
    )
    for (const id of key.split(",")) {
      const el = id ? document.getElementById(id) : null
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [page, key])

  return null
}
