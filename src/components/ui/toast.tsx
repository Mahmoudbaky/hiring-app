import { createContext, useCallback, useContext, useState } from "react"
import { cn } from "@/lib/utils"
import { Check, Info, X } from "lucide-react"

type ToastTone = "success" | "error" | "warn" | "info"

interface Toast {
  id: string
  title: string
  desc?: string
  tone?: ToastTone
}

type PushFn = (t: Omit<Toast, "id">) => void

const ToastCtx = createContext<PushFn | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  // Stable identity: consumers put `toast` in effect/memo dependency lists.
  const push = useCallback<PushFn>((t) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((ts) => [...ts, { id, ...t }])
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 2800)
  }, [])

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        className="fixed start-4 top-4 z-[60] space-y-2"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast flex min-w-[280px] items-start gap-3 rounded-2xl border border-border bg-popover px-4 py-3.5 shadow-[0_24px_48px_-20px_oklch(0.2_0.01_260/0.3)]"
          >
            <div
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                t.tone === "success"
                  ? "tone-emerald"
                  : t.tone === "warn"
                    ? "tone-amber"
                    : t.tone === "error"
                      ? "tone-rose"
                      : "tone-sky"
              )}
            >
              {t.tone === "success" ? (
                <Check className="size-4" />
              ) : t.tone === "error" ? (
                <X className="size-4" />
              ) : (
                <Info className="size-4" />
              )}
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold">{t.title}</div>
              {t.desc && (
                <div className="mt-0.5 text-[12.5px] text-muted-foreground">
                  {t.desc}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error("useToast must be used inside ToastProvider")
  return ctx
}
