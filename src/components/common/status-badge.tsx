import { ChevronDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { REQUEST_STATUS } from "@/lib/request-status"
import { cn } from "@/lib/utils"
import type { RequestStatus } from "@/types/api"

export function StatusBadge({
  status,
  className,
}: {
  status: RequestStatus
  className?: string
}) {
  const meta = REQUEST_STATUS[status] ?? REQUEST_STATUS.new
  return (
    <Badge tone={meta.tone} className={className}>
      {meta.label}
    </Badge>
  )
}

/** Status pill that doubles as a dropdown trigger (incoming requests table). */
export function StatusTrigger({
  status,
  className,
  ...props
}: React.ComponentProps<"button"> & { status: RequestStatus }) {
  const meta = REQUEST_STATUS[status] ?? REQUEST_STATUS.new
  return (
    <button
      type="button"
      className={cn(
        `tone-${meta.tone} inline-flex h-[34px] items-center gap-1.5 rounded-full border ps-3 pe-2.5 text-[12.5px] font-bold whitespace-nowrap outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-60`,
        className
      )}
      {...props}
    >
      {meta.label}
      <ChevronDown className="size-3.5" aria-hidden="true" />
    </button>
  )
}

/** Dot + label used for active/frozen account states. */
export function ActiveDot({
  active,
  on = "نشط",
  off = "مجمّد",
}: {
  active: boolean
  on?: string
  off?: string
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[13px] font-bold",
        active
          ? "text-[oklch(0.45_0.12_155)] dark:text-[oklch(0.78_0.12_155)]"
          : "text-muted-foreground"
      )}
    >
      <span className="size-2 rounded-full bg-current" aria-hidden="true" />
      {active ? on : off}
    </span>
  )
}
