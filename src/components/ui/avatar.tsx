import { cn } from "@/lib/utils"
import { toneFor, type AvatarTone } from "@/lib/avatar-tone"

export type { AvatarTone }

const toneClasses: Record<AvatarTone, string> = {
  sky: "bg-[oklch(0.62_0.13_230)]",
  violet: "bg-[oklch(0.6_0.17_295)]",
  emerald: "bg-[oklch(0.58_0.13_160)]",
  amber: "bg-[oklch(0.68_0.15_65)]",
  rose: "bg-[oklch(0.62_0.17_25)]",
  slate: "bg-[oklch(0.5_0.01_260)]",
  navy: "bg-ink text-ink-foreground",
}

interface AvatarProps {
  name: string
  tone?: AvatarTone
  size?: number
  src?: string | null
  /** "squircle" matches the design's rounded-square avatars; "circle" for topbar/user menus */
  shape?: "squircle" | "circle"
  /** How many leading characters to show (company logos use 2: "الأ") */
  chars?: number
  className?: string
}

export function Avatar({
  name,
  tone,
  size = 40,
  src,
  shape = "squircle",
  chars = 1,
  className,
}: AvatarProps) {
  const radius = shape === "circle" ? 9999 : Math.round(size * 0.34)
  const style = {
    width: size,
    height: size,
    borderRadius: radius,
    fontSize: size * 0.4,
  }

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        style={style}
        className={cn("shrink-0 object-cover", className)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "flex shrink-0 items-center justify-center font-bold text-white",
        toneClasses[tone ?? toneFor(name)],
        className
      )}
    >
      {name.trim().slice(0, chars) || "؟"}
    </span>
  )
}
