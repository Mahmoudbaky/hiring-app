import { cn } from "@/lib/utils"

interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Shows a coral attention dot before the description (e.g. "12 طلب لم تتم مراجعته") */
  attention?: boolean
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({
  title,
  description,
  attention,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "flex flex-wrap items-end justify-between gap-4",
        className
      )}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-extrabold sm:text-[30px]">{title}</h1>
        {description && (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {attention && (
              <span
                className="size-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
            )}
            {description}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </header>
  )
}
