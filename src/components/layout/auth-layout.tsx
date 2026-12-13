import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { BrandMark } from "@/components/brand"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"

/* ── Decorative left panel ────────────────────────────────────────── */

const SAMPLE = [
  {
    i: "ع",
    name: "عبدالرحمن القحطاني",
    status: "جديد",
    tone: "sky",
    av: "bg-[oklch(0.6_0.17_295)]",
  },
  {
    i: "ن",
    name: "نورة السبيعي",
    status: "قيد المراجعة",
    tone: "amber",
    av: "bg-[oklch(0.58_0.13_160)]",
  },
  {
    i: "ف",
    name: "فهد الشمري",
    status: "تم الترشيح",
    tone: "emerald",
    av: "bg-[oklch(0.62_0.13_230)]",
  },
] as const

export interface AuthPanelCopy {
  eyebrow: string
  lead: string
  highlight: string
  tail?: string
  description: string
}

function AuthPanel({
  eyebrow,
  lead,
  highlight,
  tail,
  description,
}: AuthPanelCopy) {
  return (
    <section className="bg-dots relative hidden h-full min-h-[560px] flex-col justify-between gap-8 overflow-hidden rounded-4xl p-10 lg:flex">
      <Link
        to="/"
        className="flex w-fit items-center gap-2.5 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring"
      >
        <BrandMark />
        <span className="text-xl font-extrabold">ضم</span>
      </Link>

      <div className="flex max-w-[460px] flex-col gap-5">
        <span className="w-fit rounded-full bg-card px-3.5 py-2 text-[13px] font-extrabold text-brand-soft-foreground">
          {eyebrow}
        </span>
        <h2 className="text-[44px] leading-tight font-extrabold">
          {lead} <span className="text-highlight">{highlight}</span>
          {tail ? ` ${tail}` : null}
        </h2>
        <p className="text-base leading-[1.9] text-muted-foreground">
          {description}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="shadow-float flex w-[300px] max-w-full flex-col gap-1 rounded-[22px] bg-card p-4"
      >
        {SAMPLE.map((c) => (
          <div key={c.name} className="flex items-center gap-2.5 px-1 py-2">
            <span
              className={cn(
                "flex size-[34px] items-center justify-center rounded-xl text-sm font-bold text-white",
                c.av
              )}
            >
              {c.i}
            </span>
            <span className="flex-1 text-[13.5px] font-bold">{c.name}</span>
            <Badge
              tone={c.tone}
              className="border-transparent px-2.5 py-0.5 text-[11.5px]"
            >
              {c.status}
            </Badge>
          </div>
        ))}
      </div>

      <span className="text-[13px] text-muted-foreground">
        © {new Date().getFullYear()} ضم. جميع الحقوق محفوظة.
      </span>
    </section>
  )
}

/* ── Split layout ─────────────────────────────────────────────────── */

interface AuthLayoutProps {
  panel: AuthPanelCopy
  children: React.ReactNode
  /** Wider form column for registration */
  wide?: boolean
}

export function AuthLayout({ panel, children, wide }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen gap-4 bg-card p-4 lg:grid-cols-2">
      <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
        <AuthPanel {...panel} />
      </div>
      <main className="relative flex justify-center px-2 py-10 sm:px-6 lg:items-center">
        <div className="absolute end-0 top-0 flex items-center gap-2 lg:end-2 lg:top-2">
          <Link
            to="/"
            className="flex items-center gap-2 rounded-xl px-2 outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
          >
            <BrandMark size={34} />
            <span className="text-lg font-extrabold">ضم</span>
          </Link>
          <ThemeToggle />
        </div>
        <div
          className={cn(
            "w-full pt-10 lg:pt-0",
            wide ? "max-w-[560px]" : "max-w-[420px]"
          )}
        >
          {children}
        </div>
      </main>
    </div>
  )
}

/* ── Building blocks for auth forms ───────────────────────────────── */

export function AuthHeading({
  title,
  description,
  badge,
  icon,
}: {
  title: string
  description: React.ReactNode
  badge?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      {icon}
      {badge && (
        <Badge
          tone="emerald"
          className="mb-0.5 border-transparent px-3 py-1.5 text-[12.5px] font-extrabold"
        >
          {badge}
        </Badge>
      )}
      <h1 className="text-[28px] font-extrabold sm:text-[32px]">{title}</h1>
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

/** Auth inputs use the slightly taller, tinted variant from the design. */
export const authInputClass = "h-[52px] bg-surface text-[15px]"

export function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        className={cn(authInputClass, "pe-14", className)}
        {...props}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        aria-pressed={visible}
        className="absolute end-1 top-1 flex size-11 items-center justify-center rounded-xl text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring"
      >
        {visible ? (
          <EyeOff className="size-[18px]" />
        ) : (
          <Eye className="size-[18px]" />
        )}
      </button>
    </div>
  )
}

/** Grey card linking to the sibling portal ("شركة باحثة؟ سجّل الدخول من هنا"). */
export function PortalSwitchLink({
  to,
  icon,
  children,
}: {
  to: string
  icon?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Link
      to={to}
      className="flex items-center justify-between gap-3 rounded-[18px] bg-muted px-[18px] py-4 text-sm font-bold transition-colors outline-none hover:bg-muted/70 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <span className="flex items-center gap-3">
        {icon && (
          <span className="flex size-[38px] items-center justify-center rounded-xl bg-card">
            {icon}
          </span>
        )}
        {children}
      </span>
      <ChevronLeft className="size-4 shrink-0" aria-hidden="true" />
    </Link>
  )
}
