import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"

interface DateFieldProps {
  /** ISO date string (yyyy-MM-dd) or "" */
  value: string | undefined
  onChange: (value: string) => void
  placeholder?: string
  id?: string
  fromYear?: number
  /** Allow dates after today (e.g. deadlines); birth dates stay capped at today */
  future?: boolean
  "aria-invalid"?: boolean
}

export function DateField({
  value,
  onChange,
  placeholder = "اختر التاريخ",
  id,
  fromYear = 1950,
  future = false,
  ...aria
}: DateFieldProps) {
  const date = value ? new Date(value) : undefined
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            id={id}
            type="button"
            className={cn(
              "flex h-[50px] w-full items-center justify-between gap-2 rounded-lg border border-input bg-card px-4 text-sm transition-colors outline-none focus-visible:border-primary/60 focus-visible:ring-3 focus-visible:ring-ring/40 aria-invalid:border-destructive",
              date ? "text-foreground" : "text-muted-foreground"
            )}
            {...aria}
          />
        }
      >
        <span>{date ? format(date, "dd/MM/yyyy") : placeholder}</span>
        <CalendarIcon
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      </PopoverTrigger>
      <PopoverPopup align="start">
        <Calendar
          mode="single"
          captionLayout="dropdown"
          startMonth={new Date(fromYear, 0)}
          endMonth={
            future ? new Date(new Date().getFullYear() + 5, 11) : new Date()
          }
          disabled={future ? { before: new Date() } : { after: new Date() }}
          selected={date}
          defaultMonth={date}
          onSelect={(d) => onChange(d ? format(d, "yyyy-MM-dd") : "")}
        />
      </PopoverPopup>
    </Popover>
  )
}
