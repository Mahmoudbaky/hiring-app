import { cn } from "@/lib/utils"

interface FormSectionProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  step?: number | string
  icon?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
}

/** Numbered white card used by apply / manual-apply forms. */
export function FormSection({
  step,
  icon,
  title,
  description,
  className,
  children,
  ...props
}: FormSectionProps) {
  const headingId = props.id ? `${props.id}-title` : undefined
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        "flex scroll-mt-6 flex-col gap-5 rounded-3xl border border-border bg-card p-5 sm:p-7",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-3.5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-soft font-extrabold text-brand-soft-foreground">
          {icon ?? step}
        </span>
        <div className="flex flex-col gap-1">
          <h2 id={headingId} className="text-lg font-extrabold sm:text-xl">
            {title}
          </h2>
          {description && (
            <p className="text-[13.5px] text-muted-foreground">{description}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}

/** Responsive grid for form fields: auto-fit columns with a minimum width. */
export function FieldGrid({
  className,
  min = 280,
  style,
  ...props
}: React.ComponentProps<"div"> & { min?: number }) {
  return (
    <div
      className={cn("grid gap-x-4 gap-y-[18px]", className)}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(min(${min}px, 100%), 1fr))`,
        ...style,
      }}
      {...props}
    />
  )
}

/** A label + control + hint/error stack. `full` spans the whole grid row. */
export function FormField({
  label,
  htmlFor,
  required,
  optional,
  hint,
  error,
  full,
  className,
  children,
}: {
  label: React.ReactNode
  htmlFor?: string
  required?: boolean
  optional?: boolean
  hint?: React.ReactNode
  error?: string
  full?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn("flex flex-col gap-2", full && "col-span-full", className)}
    >
      <label htmlFor={htmlFor} className="text-[13.5px] font-bold">
        {label}
        {required && <span className="ms-1 text-primary">*</span>}
        {optional && (
          <span className="ms-1 font-normal text-muted-foreground">
            (اختياري)
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p
          role="alert"
          className="text-xs font-bold text-destructive-foreground"
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  )
}

/** Segmented two-option control (e.g. ذكر / أنثى) — accessible radiogroup. */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
  className,
}: {
  value: T | undefined
  onChange: (v: T) => void
  options: { value: T; label: string }[]
  label: string
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex gap-1.5 rounded-[14px] bg-muted p-1", className)}
    >
      {options.map((o) => {
        const on = o.value === value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-[42px] flex-1 rounded-[11px] text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
              on
                ? "bg-card font-extrabold text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
