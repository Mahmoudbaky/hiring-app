import { cn } from "@/lib/utils"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import type { Option } from "@/lib/options"

interface OptionSelectProps {
  value: string | undefined
  onValueChange: (value: string) => void
  options: Option[]
  placeholder?: string
  disabled?: boolean
  id?: string
  /** "field" = 50px form control, "filter" = 46px pill used in table toolbars */
  variant?: "field" | "filter"
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

/** Thin wrapper over shadcn Select for the common value/options case. */
export function OptionSelect({
  value,
  onValueChange,
  options,
  placeholder = "اختر…",
  disabled,
  id,
  variant = "field",
  className,
  ...aria
}: OptionSelectProps) {
  return (
    <Select
      value={value ?? ""}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        size={variant === "filter" ? "sm" : "default"}
        className={cn(variant === "field" && "w-full", className)}
        {...aria}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-72">
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
