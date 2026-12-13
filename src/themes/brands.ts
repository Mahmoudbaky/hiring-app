import { useLayoutEffect, useSyncExternalStore } from "react"
import alsaedyMark from "@/assets/brands/alsaedy/logo-mark.png"
import alsaedyHorizontal from "@/assets/brands/alsaedy/logo-horizontal.png"

/**
 * Per-company brand themes.
 *
 * A hiring company opts in through `hiring_companies.theme_key` (set with the
 * backend's `pnpm set:company-theme`). While a brand is active its key is put on
 * <html data-brand="…">, so the overrides in src/themes/<key>.css also reach
 * portalled content (dialogs, sheets, popovers, toasts). Brand themes are
 * light-only: dark mode is switched off while one is active.
 */
export const BRANDS = {
  alsaedy: {
    name: "مجمع الصاعدي",
    mark: { src: alsaedyMark, ratio: 553 / 612 },
    logo: { src: alsaedyHorizontal, ratio: 2083 / 596 },
  },
} as const

export type BrandKey = keyof typeof BRANDS

export function isBrandKey(key: unknown): key is BrandKey {
  return typeof key === "string" && Object.hasOwn(BRANDS, key)
}

/* ── Active brand store ───────────────────────────────────────────── */
let activeBrand: BrandKey | null = null
const listeners = new Set<() => void>()

function setActiveBrand(key: BrandKey | null) {
  activeBrand = key
  const root = document.documentElement
  if (key) {
    root.dataset.brand = key
    // Light-only: drop dark mode right away so there is no dark frame.
    // ThemeProvider restores the user's choice when the brand is cleared.
    root.classList.remove("dark")
    root.classList.add("light")
  } else {
    delete root.dataset.brand
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The brand theme currently applied to the page, if any. */
export function useActiveBrand(): BrandKey | null {
  return useSyncExternalStore(subscribe, () => activeBrand)
}

/**
 * Apply a company's brand theme while the calling component is mounted.
 * Unknown or empty keys leave the default theme in place.
 */
export function useBrandTheme(key: string | null | undefined) {
  const brand = isBrandKey(key) ? key : null
  useLayoutEffect(() => {
    if (!brand) return
    setActiveBrand(brand)
    return () => setActiveBrand(null)
  }, [brand])
}
