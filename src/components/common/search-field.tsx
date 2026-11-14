import { Search } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchFieldProps extends Omit<
  React.ComponentProps<"input">,
  "onChange" | "value"
> {
  value: string
  onValueChange: (value: string) => void
  label?: string
  containerClassName?: string
}

/** Pill-shaped search input used in table toolbars. */
export function SearchField({
  value,
  onValueChange,
  label = "بحث",
  placeholder,
  className,
  containerClassName,
  ...props
}: SearchFieldProps) {
  return (
    <label className={cn("relative block", containerClassName)}>
      <span className="sr-only">{label}</span>
      <Search
        className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-[46px] w-full rounded-full border border-input bg-surface ps-10 pe-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/40",
          className
        )}
        {...props}
      />
    </label>
  )
}
