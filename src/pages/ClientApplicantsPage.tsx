import { useCallback, useMemo, useState } from "react"
import { format } from "date-fns"
import type { DateRange } from "react-day-picker"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type RowSelectionState,
} from "@tanstack/react-table"
import {
  CalendarIcon,
  Download,
  Eye,
  FileText,
  Loader2,
  RotateCcw,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useApp } from "@/context/AppContext"
import {
  fetchClientApplicantDetail,
  useClientApplicants,
  useUpdateClientStatus,
  type ClientApplicant,
  type ClientStatus,
} from "@/hooks/useClientApplicants"
import { useOpenCv } from "@/hooks/useOpenCv"
import { useQueryClient } from "@tanstack/react-query"
import { useToast } from "@/components/ui/toast"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { PageHeader } from "@/components/common/page-header"
import { SearchField } from "@/components/common/search-field"
import { OptionSelect } from "@/components/common/option-select"
import { StatusTrigger } from "@/components/common/status-badge"
import { TablePagination } from "@/components/common/table-pagination"
import { WelcomeBanner } from "@/components/common/welcome-banner"
import { REQUEST_STATUS, REQUEST_STATUS_ORDER } from "@/lib/request-status"
import {
  genderLabel,
  nationalityFlag,
  relativeTime,
} from "@/features/requests/utils"
import { ApplicantSheet } from "@/features/client-applicants/applicant-sheet"

const col = createColumnHelper<ClientApplicant>()
const ALL = "all"

const SORTS = {
  "date-desc": { label: "الأحدث أولاً", field: "date", dir: "desc" },
  "date-asc": { label: "الأقدم أولاً", field: "date", dir: "asc" },
  "name-asc": { label: "الاسم (أ ← ي)", field: "name", dir: "asc" },
  "status-asc": { label: "الحالة", field: "status", dir: "asc" },
} as const
type SortKey = keyof typeof SORTS

export function ClientApplicantsPage() {
  const toast = useToast()
  const { user } = useApp()
  const queryClient = useQueryClient()
  const { openCv } = useOpenCv()
  const { data: applicants = [], isLoading } = useClientApplicants()
  const { mutate: changeStatus, isPending } = useUpdateClientStatus(
    () => toast({ title: "تم تغيير الحالة بنجاح", tone: "success" }),
    () => toast({ title: "فشل تغيير الحالة", tone: "error" })
  )

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [globalFilter, setGlobalFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>(ALL)
  const [genderFilter, setGenderFilter] = useState<string>(ALL)
  const [nationalityFilter, setNationalityFilter] = useState(ALL)
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [sort, setSort] = useState<SortKey>("date-desc")
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  const nationalities = useMemo(
    () =>
      [
        ...new Set(
          applicants.map((a) => a.nationality).filter(Boolean) as string[]
        ),
      ].sort((a, b) => a.localeCompare(b, "ar")),
    [applicants]
  )

  const stats = useMemo(() => {
    const byStatus = Object.fromEntries(
      REQUEST_STATUS_ORDER.map((s) => [
        s,
        applicants.filter((a) => a.clientStatus === s).length,
      ])
    ) as Record<ClientStatus, number>
    return { total: applicants.length, byStatus }
  }, [applicants])

  const preFiltered = useMemo(() => {
    let data = applicants.filter(
      (a) =>
        (statusFilter === ALL || a.clientStatus === statusFilter) &&
        (genderFilter === ALL || a.gender === genderFilter) &&
        (nationalityFilter === ALL || a.nationality === nationalityFilter)
    )
    if (dateRange?.from) {
      const from = dateRange.from.getTime()
      const to = (dateRange.to ?? dateRange.from).getTime() + 86_399_999
      data = data.filter((a) => {
        const t = new Date(a.createdAt).getTime()
        return t >= from && t <= to
      })
    }
    const { field, dir } = SORTS[sort]
    const key = (a: ClientApplicant) =>
      field === "date"
        ? a.createdAt
        : field === "name"
          ? a.name
          : (a.clientStatus ?? "")
    return [...data].sort(
      (a, b) => (dir === "asc" ? 1 : -1) * key(a).localeCompare(key(b), "ar")
    )
  }, [
    applicants,
    statusFilter,
    genderFilter,
    nationalityFilter,
    dateRange,
    sort,
  ])

  const myCompanyId = user?.clientCompanyId

  /** The list has no CV url, so reuse cached detail or fetch it. */
  const openCvFor = useCallback(
    async (id: string) => {
      const cached = queryClient.getQueryData<{ cvUrl: string | null }>([
        "client-applicant",
        id,
      ])
      if (cached) {
        if (cached.cvUrl) openCv(cached.cvUrl)
        else toast({ title: "لا توجد سيرة ذاتية لهذا المرشح", tone: "info" })
        return
      }
      // Open the tab synchronously (inside the click) so it isn't popup-blocked,
      // then point it at the CV once the detail arrives.
      const tab = window.open("about:blank", "_blank")
      if (tab) tab.opener = null
      try {
        const detail = await queryClient.fetchQuery({
          queryKey: ["client-applicant", id],
          queryFn: () => fetchClientApplicantDetail(id),
        })
        if (detail.cvUrl && tab) tab.location.href = detail.cvUrl
        else {
          tab?.close()
          if (!detail.cvUrl)
            toast({ title: "لا توجد سيرة ذاتية لهذا المرشح", tone: "info" })
        }
      } catch {
        tab?.close()
        toast({ title: "تعذّر فتح السيرة الذاتية", tone: "error" })
      }
    },
    [queryClient, openCv, toast]
  )

  const columns = useMemo(
    () => [
      col.display({
        id: "select",
        header: ({ table }) => (
          <Checkbox
            aria-label="تحديد الكل"
            checked={
              table.getIsAllPageRowsSelected()
                ? true
                : table.getIsSomePageRowsSelected()
                  ? "indeterminate"
                  : false
            }
            onCheckedChange={(v) => table.toggleAllPageRowsSelected(v === true)}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`تحديد ${row.original.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(v === true)}
          />
        ),
      }),
      col.accessor("name", {
        header: "المرشح",
        cell: ({ row }) => {
          const { name, nationality } = row.original
          const flag = nationalityFlag(nationality)
          return (
            <div className="flex items-center gap-3">
              <Avatar name={name} size={42} />
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1 text-sm font-extrabold whitespace-nowrap">
                  {name}
                  {flag && <span aria-hidden="true">{flag}</span>}
                </span>
                <span className="text-[12.5px] text-muted-foreground">
                  {nationality ?? "—"}
                </span>
              </div>
            </div>
          )
        },
      }),
      col.accessor("email", {
        header: "البريد الإلكتروني",
        cell: (info) => (
          <span dir="ltr" className="text-[13px]">
            {info.getValue()}
          </span>
        ),
      }),
      col.accessor("phone", {
        header: "الجوال",
        cell: (info) => (
          <span dir="ltr" className="text-[13px] text-muted-foreground">
            {info.getValue()}
          </span>
        ),
      }),
      col.accessor("gender", {
        header: "الجنس",
        cell: (info) => (
          <span className="text-[13.5px]">{genderLabel(info.getValue())}</span>
        ),
      }),
      col.accessor("currentJobLocation", {
        header: "مكان العمل",
        cell: (info) => (
          <span className="text-[13.5px] whitespace-nowrap">
            {info.getValue() ?? "—"}
          </span>
        ),
      }),
      col.accessor("clientStatus", {
        header: "الحالة",
        cell: ({ row }) => {
          const { id, clientStatus, name, assignedClientCompanyId } =
            row.original
          const status = clientStatus ?? "new"
          const mine = !!myCompanyId && assignedClientCompanyId === myCompanyId
          return (
            <div className="flex flex-col items-start gap-1.5">
              <DropdownMenu dir="rtl">
                <DropdownMenuTrigger asChild>
                  <StatusTrigger
                    status={status}
                    aria-label={`تغيير حالة ${name}`}
                  />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuRadioGroup
                    value={status}
                    onValueChange={(v) =>
                      changeStatus({ id, status: v as ClientStatus })
                    }
                  >
                    {REQUEST_STATUS_ORDER.map((s) => (
                      <DropdownMenuRadioItem key={s} value={s}>
                        {REQUEST_STATUS[s].label}
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              {mine && (
                <span className="text-[11.5px] font-bold whitespace-nowrap text-brand-soft-foreground">
                  مُعيَّن لشركتك
                </span>
              )}
            </div>
          )
        },
      }),
      col.accessor("createdAt", {
        header: "تاريخ التسجيل",
        cell: (info) => {
          const v = info.getValue()
          return (
            <time
              dateTime={v}
              title={new Date(v).toLocaleDateString("ar-SA", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
              className="text-[13px] whitespace-nowrap text-muted-foreground"
            >
              {relativeTime(v)}
            </time>
          )
        },
      }),
      col.display({
        id: "actions",
        header: () => <span className="block text-end">الإجراءات</span>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-0.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="عرض التفاصيل"
                  onClick={() => setSelectedId(row.original.id)}
                >
                  <Eye />
                </Button>
              </TooltipTrigger>
              <TooltipContent>عرض التفاصيل</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="فتح السيرة الذاتية"
                  className="text-destructive-foreground"
                  onClick={() => openCvFor(row.original.id)}
                >
                  <FileText />
                </Button>
              </TooltipTrigger>
              <TooltipContent>فتح السيرة الذاتية</TooltipContent>
            </Tooltip>
          </div>
        ),
      }),
    ],
    [changeStatus, myCompanyId, openCvFor]
  )

  const table = useReactTable({
    data: preFiltered,
    columns,
    state: { globalFilter, rowSelection },
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    getRowId: (r) => r.id,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn: (row, _col, value) => {
      const s = String(value).toLowerCase()
      const { name, email, phone } = row.original
      return (
        name.toLowerCase().includes(s) ||
        email.toLowerCase().includes(s) ||
        phone.includes(s)
      )
    },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
  })

  const onFilter =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v)
      table.setPageIndex(0)
    }

  const resetFilters = () => {
    setGlobalFilter("")
    setStatusFilter(ALL)
    setGenderFilter(ALL)
    setNationalityFilter(ALL)
    setDateRange(undefined)
    setSort("date-desc")
    table.setPageIndex(0)
  }

  const exportToExcel = async () => {
    const XLSX = await import("xlsx")
    const rows =
      Object.keys(rowSelection).length > 0
        ? table.getSelectedRowModel().rows
        : table.getFilteredRowModel().rows
    const sheet = rows.map(({ original: a }) => ({
      الاسم: a.name,
      "البريد الإلكتروني": a.email,
      الجوال: a.phone,
      الجنس: a.gender ? genderLabel(a.gender) : "",
      الجنسية: a.nationality ?? "",
      "مكان العمل": a.currentJobLocation ?? "",
      الحالة: a.clientStatus ? REQUEST_STATUS[a.clientStatus].label : "—",
      "تاريخ التسجيل": new Date(a.createdAt).toLocaleDateString("ar-SA"),
    }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(sheet),
      "المرشحون"
    )
    XLSX.writeFile(wb, "client-applicants.xlsx")
  }

  const selectedCount = Object.keys(rowSelection).length
  const filteredCount = table.getFilteredRowModel().rows.length
  const { pageIndex, pageSize } = table.getState().pagination
  const hasActiveFilters =
    globalFilter !== "" ||
    statusFilter !== ALL ||
    genderFilter !== ALL ||
    nationalityFilter !== ALL ||
    !!dateRange?.from

  const memberSince = user?.companyCreatedAt
    ? new Date(user.companyCreatedAt).toLocaleDateString("ar-SA", {
        month: "long",
        year: "numeric",
      })
    : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="قاعدة المرشحين"
        description="استعرض قاعدة المرشحين المشتركة واختر من يناسب احتياجات شركتك"
        actions={
          <Button
            variant="outline"
            onClick={exportToExcel}
            disabled={!applicants.length}
          >
            <Download />
            {selectedCount > 0
              ? `تصدير Excel (${selectedCount})`
              : "تصدير Excel"}
          </Button>
        }
      />

      {user && (
        <WelcomeBanner
          title={user.companyName ?? user.name}
          subtitle={memberSince ? `عضو منذ ${memberSince}` : undefined}
          stats={[
            { label: "إجمالي المرشحين", value: stats.total },
            { label: "قيد المراجعة", value: stats.byStatus.review },
            { label: "تم التعيين", value: stats.byStatus.hired },
          ]}
        />
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border/70 px-5 py-[18px]">
          <SearchField
            containerClassName="min-w-[240px] flex-[1_1_280px]"
            value={globalFilter}
            onValueChange={onFilter(setGlobalFilter)}
            placeholder="بحث بالاسم أو البريد أو الجوال…"
          />
          <OptionSelect
            variant="filter"
            aria-label="الحالة"
            value={statusFilter}
            onValueChange={onFilter(setStatusFilter)}
            options={[
              { value: ALL, label: "كل الحالات" },
              ...REQUEST_STATUS_ORDER.map((s) => ({
                value: s,
                label: `${REQUEST_STATUS[s].label} (${stats.byStatus[s]})`,
              })),
            ]}
          />
          <OptionSelect
            variant="filter"
            aria-label="الجنس"
            value={genderFilter}
            onValueChange={onFilter(setGenderFilter)}
            options={[
              { value: ALL, label: "الجنس" },
              { value: "male", label: "ذكر" },
              { value: "female", label: "أنثى" },
            ]}
          />
          {nationalities.length > 0 && (
            <OptionSelect
              variant="filter"
              aria-label="الجنسية"
              value={nationalityFilter}
              onValueChange={onFilter(setNationalityFilter)}
              options={[
                { value: ALL, label: "كل الجنسيات" },
                ...nationalities.map((n) => ({ value: n, label: n })),
              ]}
            />
          )}
          <Popover>
            <PopoverTrigger
              render={
                <button
                  type="button"
                  className={cn(
                    "flex h-[46px] items-center gap-2 rounded-full border px-4 text-[13.5px] font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    dateRange?.from
                      ? "border-primary bg-brand-soft text-brand-soft-foreground"
                      : "border-input bg-card hover:bg-muted"
                  )}
                />
              }
            >
              <CalendarIcon className="size-4" aria-hidden="true" />
              {dateRange?.from
                ? `${format(dateRange.from, "dd/MM/yyyy")}${dateRange.to ? ` - ${format(dateRange.to, "dd/MM/yyyy")}` : ""}`
                : "تاريخ التسجيل"}
            </PopoverTrigger>
            <PopoverPopup>
              <Calendar
                mode="range"
                numberOfMonths={2}
                defaultMonth={dateRange?.from}
                selected={dateRange}
                onSelect={onFilter(setDateRange)}
              />
            </PopoverPopup>
          </Popover>
          <OptionSelect
            variant="filter"
            aria-label="الترتيب"
            value={sort}
            onValueChange={(v) => setSort(v as SortKey)}
            options={Object.entries(SORTS).map(([value, s]) => ({
              value,
              label: s.label,
            }))}
          />
          {hasActiveFilters && (
            <Button
              variant="ghost"
              className="h-[46px] text-muted-foreground"
              onClick={resetFilters}
            >
              <RotateCcw />
              إعادة تعيين
            </Button>
          )}
        </div>

        <Table className="min-w-[1040px]">
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id} className="hover:bg-transparent">
                {hg.headers.map((h) => (
                  <TableHead key={h.id}>
                    {h.isPlaceholder
                      ? null
                      : flexRender(h.column.columnDef.header, h.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="py-16 text-center text-muted-foreground"
                >
                  <Loader2
                    className="mx-auto mb-2 size-6 animate-spin text-primary"
                    aria-hidden="true"
                  />
                  جاري التحميل…
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="py-16 text-center text-muted-foreground"
                >
                  لا يوجد مرشحون مطابقون
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  className="border-t border-b-0 border-border/70"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <TablePagination
          noun="مرشح"
          page={pageIndex + 1}
          pageCount={table.getPageCount()}
          pageSize={pageSize}
          total={filteredCount}
          onPageChange={(p) => table.setPageIndex(p - 1)}
        />
      </section>

      <ApplicantSheet
        id={selectedId}
        onClose={() => setSelectedId(null)}
        pending={isPending}
        onStatusChange={(id, status) => changeStatus({ id, status })}
      />
    </div>
  )
}
