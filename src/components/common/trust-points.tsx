import { Check } from "lucide-react"

const TRUST = ["بياناتك محفوظة", "مجاني تماماً", "لا يلزم إنشاء حساب"]

export function TrustPoints({
  variant = "plain",
}: {
  variant?: "plain" | "chips"
}) {
  if (variant === "chips") {
    return (
      <ul className="flex flex-wrap gap-2">
        {TRUST.map((t) => (
          <li
            key={t}
            className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[13.5px] font-bold"
          >
            <Check
              className="size-4 text-[oklch(0.5_0.13_155)]"
              aria-hidden="true"
            />
            {t}
          </li>
        ))}
      </ul>
    )
  }
  return (
    <ul className="flex flex-wrap gap-[18px]">
      {TRUST.map((t) => (
        <li
          key={t}
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <span className="tone-emerald flex size-6 items-center justify-center rounded-full">
            <Check className="size-3.5" aria-hidden="true" />
          </span>
          {t}
        </li>
      ))}
    </ul>
  )
}
