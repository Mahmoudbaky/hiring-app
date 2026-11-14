import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold whitespace-nowrap [&>svg]:size-3.5",
  {
    variants: {
      tone: {
        neutral: "tone-neutral",
        sky: "tone-sky",
        amber: "tone-amber",
        emerald: "tone-emerald",
        rose: "tone-rose",
        violet: "tone-violet",
        success: "tone-success",
        slate: "tone-neutral",
        brand: "border-transparent bg-brand-soft text-brand-soft-foreground",
        ink: "border-transparent bg-ink text-ink-foreground",
      },
      shape: {
        pill: "",
        tag: "rounded-lg border-transparent px-2.5",
      },
    },
    defaultVariants: { tone: "neutral", shape: "pill" },
  }
)

type BadgeTone = NonNullable<VariantProps<typeof badgeVariants>["tone"]>

function Badge({
  className,
  tone,
  shape,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ tone, shape }), className)}
      {...props}
    />
  )
}

export { Badge, type BadgeTone }
