import { useId } from "react"
import { Link } from "react-router-dom"
import { cn } from "@/lib/utils"
import { BRANDS, useActiveBrand } from "@/themes/brands"

/**
 * The app mark. Default: the "ضم" coral gradient tile with the D-and-dot glyph.
 * Under a company brand theme: that brand's mark on a white tile, so it reads
 * on the navy sidebar as well as on light grounds.
 */
export function BrandMark({
  size = 40,
  className,
}: {
  size?: number
  className?: string
}) {
  const id = useId()
  const brand = useActiveBrand()

  if (brand) {
    const { mark } = BRANDS[brand]
    return (
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-md bg-white p-1",
          className
        )}
        style={{ width: size, height: size }}
      >
        <img src={mark.src} alt="" className="size-full object-contain" />
      </span>
    )
  }

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="oklch(0.68 0.19 30)" />
          <stop offset="1" stopColor="oklch(0.55 0.18 20)" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill={`url(#${id})`} />
      <path
        d="M12 14 L12 26 L20 26 A6 6 0 0 0 20 14 Z"
        fill="#fff"
        opacity="0.96"
      />
      <circle cx="27" cy="20" r="2.6" fill="#fff" opacity="0.9" />
    </svg>
  )
}

/** Logo used in public headers: mark + "ضم" + tagline. */
export function BrandLogo({
  className,
  tagline = "منصة التوظيف",
}: {
  className?: string
  tagline?: string | null
}) {
  const brand = useActiveBrand()

  if (brand) {
    const { logo, name } = BRANDS[brand]
    const height = 44
    return (
      <Link
        to="/"
        className={cn(
          "flex items-center rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring",
          className
        )}
      >
        <img
          src={logo.src}
          alt={name}
          height={height}
          width={Math.round(height * logo.ratio)}
          className="h-9 w-auto sm:h-11"
        />
      </Link>
    )
  }

  return (
    <Link
      to="/"
      className={cn(
        "flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring",
        className
      )}
    >
      <BrandMark />
      <span className="text-lg font-extrabold">ضم</span>
      {tagline && (
        <span className="hidden text-[13px] text-muted-foreground sm:inline">
          {tagline}
        </span>
      )}
    </Link>
  )
}
