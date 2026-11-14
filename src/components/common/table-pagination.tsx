import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface TablePaginationProps {
  page: number
  pageCount: number
  total: number
  pageSize: number
  onPageChange: (page: number) => void
  /** Noun shown in "عرض 1–6 من 146 طلب" */
  noun?: string
  /** Show numbered page buttons (incoming requests) vs. prev/next only */
  numbered?: boolean
  className?: string
  /** Extra controls rendered at the start (e.g. rows-per-page) */
  children?: React.ReactNode
}

function pageWindow(page: number, count: number, size = 5): number[] {
  const half = Math.floor(size / 2)
  let start = Math.max(1, page - half)
  const end = Math.min(count, start + size - 1)
  start = Math.max(1, end - size + 1)
  return Array.from({ length: end - start + 1 }, (_, i) => start + i)
}

export function TablePagination({
  page,
  pageCount,
  total,
  pageSize,
  onPageChange,
  noun = "",
  numbered = false,
  className,
  children,
}: TablePaginationProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const count = Math.max(1, pageCount)

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3.5 text-[13.5px] text-muted-foreground",
        className
      )}
    >
      {children}
      <span className="tabular">
        عرض {from}–{to} من {total} {noun}
      </span>
      <div className="flex items-center gap-1.5">
        <Button
          variant="outline"
          size="icon"
          aria-label="الصفحة السابقة"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronRight />
        </Button>
        {numbered &&
          pageWindow(page, count).map((p) => (
            <Button
              key={p}
              variant={p === page ? "ink" : "outline"}
              size="icon"
              aria-current={p === page ? "page" : undefined}
              className="tabular font-bold"
              onClick={() => onPageChange(p)}
            >
              {p}
            </Button>
          ))}
        <Button
          variant="outline"
          size="icon"
          aria-label="الصفحة التالية"
          disabled={page >= count}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronLeft />
        </Button>
      </div>
    </nav>
  )
}
