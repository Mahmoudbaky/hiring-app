import type { BadgeTone } from "@/components/ui/badge"
import type { RequestStatus } from "@/types/api"

export const REQUEST_STATUS: Record<
  RequestStatus,
  { label: string; tone: BadgeTone; dot: string }
> = {
  new: { label: "جديد", tone: "sky", dot: "oklch(0.62 0.13 230)" },
  review: { label: "قيد المراجعة", tone: "amber", dot: "oklch(0.68 0.15 65)" },
  shortlisted: {
    label: "تم الترشيح",
    tone: "emerald",
    dot: "oklch(0.58 0.13 160)",
  },
  interview: {
    label: "موعد مقابلة",
    tone: "violet",
    dot: "oklch(0.6 0.17 295)",
  },
  rejected: { label: "مرفوض", tone: "rose", dot: "oklch(0.62 0.17 25)" },
  hired: { label: "تم التعيين", tone: "success", dot: "oklch(0.5 0.13 155)" },
}

export const REQUEST_STATUS_ORDER: RequestStatus[] = [
  "new",
  "review",
  "shortlisted",
  "interview",
  "rejected",
  "hired",
]
