import { cn } from "@/lib/utils"

/** Decorative coral ring that peeks out of navy/coral panels. */
export function DecorRing({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute rounded-full border-[40px] border-chart-1 opacity-15",
        className
      )}
    />
  )
}

export interface BannerStat {
  label: string
  value: React.ReactNode
  /** Values like "12%" or codes read LTR */
  ltr?: boolean
}

interface WelcomeBannerProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  logo?: React.ReactNode
  stats?: BannerStat[]
  className?: string
}

export function WelcomeBanner({
  title,
  subtitle,
  logo,
  stats = [],
  className,
}: WelcomeBannerProps) {
  return (
    <section
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-5 overflow-hidden rounded-2xl bg-navy px-6 py-6 text-white sm:px-7",
        className
      )}
    >
      <DecorRing className="-start-16 -top-24 size-60" />
      <div className="relative flex items-center gap-4">
        {logo}
        <div className="flex flex-col gap-1">
          <span className="text-[13px] opacity-85">مرحباً بك</span>
          <span className="text-xl font-extrabold sm:text-2xl">{title}</span>
          {subtitle && (
            <span className="text-[12.5px] opacity-85">{subtitle}</span>
          )}
        </div>
      </div>
      {stats.length > 0 && (
        <dl className="relative flex flex-wrap gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="flex min-w-[108px] flex-col-reverse gap-1.5 rounded-2xl border border-navy-border bg-navy-raised px-4 py-3"
            >
              <dt className="text-xs opacity-90">{s.label}</dt>
              <dd
                dir={s.ltr ? "ltr" : undefined}
                className={cn(
                  "tabular text-[22px] leading-none font-extrabold",
                  s.ltr && "text-end"
                )}
              >
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
