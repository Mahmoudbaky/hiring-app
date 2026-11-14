import { useCallback, useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { format } from "date-fns"
import type { DateRange } from "react-day-picker"
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type Row,
  type RowSelectionState,
} from "@tanstack/react-table"
import {
  CalendarIcon,
  Download,
  Eye,
  FileText,
  ListFilter,
  Loader2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useApp } from "@/context/AppContext"
import {
  useMarkRequestViewed,
  useRequests,
  useUpdateRequestStatus,
} from "@/hooks/useRequests"
import { useOpenCv } from "@/hooks/useOpenCv"
import { useToast } from "@/components/ui/toast"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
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
import { experienceLabel } from "@/lib/options"
import { RequestDetailSheet } from "@/features/requests/request-detail-sheet"
import { usePdfExport } from "@/features/requests/use-pdf-export"
import {
  genderLabel,
  nationalityFlag,
  relativeTime,
  sourceLabel,
} from "@/features/requests/utils"
import type { JobRequest, RequestStatus } from "@/types/api"

const col = createColumnHelper<JobRequest>()

const SORTS = {
  "date-desc": { label: "الأحدث أولاً", field: "date", dir: "desc" },
  "date-asc": { label: "الأقدم أولاً", field: "date", dir: "asc" },
  "name-asc": { label: "الاسم (أ ← ي)", field: "name", dir: "asc" },
  "status-asc": { label: "الحالة", field: "status", dir: "asc" },
  "company-asc": { label: "الشركة", field: "company", dir: "asc" },
} as const
type SortKey = keyof typeof SORTS

const ALL = "all"
const allOpt = (label: string) => ({ value: ALL, label })
const toOpts = (values: string[]) => values.map((v) => ({ value: v, label: v }))
const uniq = (values: (string | null | undefined)[]) =>
  [...new Set(values.filter(Boolean) as string[])].sort((a, b) =>
    a.localeCompare(b, "ar")
  )

/* ── Department summary card ──────────────────────────────────────── */
function DeptCard({
  name,
  count,
  total,
}: {
  name: string
  count: number
  total: number
}) {
  const pct = total ? Math.round((count / total) * 100) : 0
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-[18px]">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-bold">{name}</span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
        </span>
      </div>
      <span className="tabular text-[28px] leading-none font-extrabold">
        {count}
      </span>
      <div className="flex flex-col gap-1.5">
        <span className="h-1.5 overflow-hidden rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-chart-1"
            style={{ width: `${pct}%` }}
          />
        </span>
        <span className="text-xs text-muted-foreground">
          {pct}% من الإجمالي
        </span>
      </div>
    </div>
  )
}

/* ── Page ─────────────────────────────────────────────────────────── */
export function IncomingPage() {
  const { user } = useApp()
  const isSuperAdmin = user?.role === "super_admin"
  const toast = useToast()
  const [searchParams, setSearchParams] = useSearchParams()

  const { data: requests = [], isLoading } = useRequests()
  const { mutate: changeStatus } = useUpdateRequestStatus(
    () => toast({ title: "تم تغيير الحالة بنجاح", tone: "success" }),
    () => toast({ title: "فشل تغيير الحالة", tone: "error" })
  )
  const { mutate: markViewed } = useMarkRequestViewed()
  const { openCv } = useOpenCv()
  const pdf = usePdfExport()
  const { exporting: pdfExporting, exportOne: exportPdf } = pdf

  /* Detail panel — also opened via ?request=<id> (e.g. from the dashboard) */
  const [selectedId, setSelectedId] = useState<string | null>(
    searchParams.get("request")
  )
  useEffect(() => {
    const fromUrl = searchParams.get("request")
    if (fromUrl) setSelectedId(fromUrl)
  }, [searchParams])

  const openDetail = useCallback(
    (r: JobRequest) => {
      setSelectedId(r.id)
      if (isSuperAdmin && !r.isViewedByAdmin) markViewed(r.id)
    },
    [isSuperAdmin, markViewed]
  )
  const closeDetail = () => {
    setSelectedId(null)
    if (searchParams.has("request")) {
      searchParams.delete("request")
      setSearchParams(searchParams, { replace: true })
    }
  }

  /* Filters */
  const [globalFilter, setGlobalFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<RequestStatus | typeof ALL>(
    ALL
  )
  const [unviewedOnly, setUnviewedOnly] = useState(false)
  const [companyFilter, setCompanyFilter] = useState(ALL)
  const [sourceFilter, setSourceFilter] = useState(ALL)
  const [genderFilter, setGenderFilter] = useState(ALL)
  const [nationalityFilter, setNationalityFilter] = useState(ALL)
  const [departmentFilter, setDepartmentFilter] = useState(ALL)
  const [gradeFilter, setGradeFilter] = useState(ALL)
  const [specialtyFilter, setSpecialtyFilter] = useState(ALL)
  const [experienceFilter, setExperienceFilter] = useState(ALL)
  const [qualificationFilter, setQualificationFilter] = useState(ALL)
  const [dateRange, setDateRange] = useState<DateRange | undefined>()
  const [sort, setSort] = useState<SortKey>("date-desc")
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({})

  /* Stats */
  const stats = useMemo(() => {
    const byStatus = Object.fromEntries(
      REQUEST_STATUS_ORDER.map((s) => [
        s,
        requests.filter((r) => r.status === s).length,
      ])
    ) as Record<RequestStatus, number>
    const total = requests.length
    const unviewed = requests.filter((r) => !r.isViewedByAdmin).length
    const employmentRate = total
      ? Math.round((byStatus.hired / total) * 100)
      : 0
    return { total, byStatus, unviewed, employmentRate }
  }, [requests])

  const deptStats = useMemo(() => {
    const map = new Map<string, number>()
    for (const r of requests) {
      if (r.department?.name)
        map.set(r.department.name, (map.get(r.department.name) ?? 0) + 1)
    }
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
  }, [requests])

  /* Filter options derived from data */
  const options = useMemo(
    () => ({
      companies: uniq(requests.map((r) => r.company.companyName)),
      nationalities: uniq(requests.map((r) => r.applicant.nationality)),
      departments: uniq(requests.map((r) => r.department?.name)),
      grades: uniq(requests.map((r) => r.professionalGrade?.name)),
      specialties: uniq(requests.map((r) => r.generalSpecialty?.name)),
      experiences: uniq(requests.map((r) => r.yearsOfExperience)),
      qualifications: uniq(
        requests.flatMap((r) => r.qualifications.map((q) => q.name))
      ),
    }),
    [requests]
  )

  /* Pre-filter + sort before handing to TanStack Table */
  const preFiltered = useMemo(() => {
    const match = (v: string | null | undefined, f: string) =>
      f === ALL || v === f
    let data = requests.filter(
      (r) =>
        (statusFilter === ALL || r.status === statusFilter) &&
        (!unviewedOnly || !r.isViewedByAdmin) &&
        match(r.company.companyName, companyFilter) &&
        match(r.submissionType, sourceFilter) &&
        match(r.applicant.gender, genderFilter) &&
        match(r.applicant.nationality, nationalityFilter) &&
        match(r.department?.name, departmentFilter) &&
        match(r.professionalGrade?.name, gradeFilter) &&
        match(r.generalSpecialty?.name, specialtyFilter) &&
        match(r.yearsOfExperience, experienceFilter) &&
        (qualificationFilter === ALL ||
          r.qualifications.some((q) => q.name === qualificationFilter))
    )
    if (dateRange?.from) {
      const from = dateRange.from.getTime()
      const to = (dateRange.to ?? dateRange.from).getTime() + 86_399_999
      data = data.filter((r) => {
        const t = new Date(r.createdAt).getTime()
        return t >= from && t <= to
      })
    }
    const { field, dir } = SORTS[sort]
    const key = (r: JobRequest) =>
      field === "date"
        ? r.createdAt
        : field === "name"
          ? r.applicant.name
          : field === "status"
            ? r.status
            : r.company.companyName
    return [...data].sort(
      (a, b) => (dir === "asc" ? 1 : -1) * key(a).localeCompare(key(b), "ar")
    )
  }, [
    requests,
    statusFilter,
    unviewedOnly,
    companyFilter,
    sourceFilter,
    genderFilter,
    nationalityFilter,
    departmentFilter,
    gradeFilter,
    specialtyFilter,
    experienceFilter,
    qualificationFilter,
    dateRange,
    sort,
  ])

  /* Columns */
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
            aria-label={`تحديد ${row.original.applicant.name}`}
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(v === true)}
          />
        ),
      }),
      col.accessor((r) => r.applicant.name, {
        id: "applicant",
        header: "المرشح",
        cell: ({ row }) => {
          const { applicant, isViewedByAdmin } = row.original
          const unseen = isSuperAdmin && !isViewedByAdmin
          const flag = nationalityFlag(applicant.nationality)
          return (
            <div className="flex items-center gap-3">
              <span className="relative shrink-0">
                <Avatar name={applicant.name} size={42} />
                {unseen && (
                  <span
                    title="غير مراجَع"
                    className="absolute -end-[3px] -top-[3px] size-3 rounded-full bg-chart-1 ring-2 ring-card"
                  />
                )}
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="flex items-center gap-1 text-sm font-extrabold whitespace-nowrap">
                  {applicant.name}
                  {flag && <span aria-hidden="true">{flag}</span>}
                  {unseen && <span className="sr-only">(غير مراجَع)</span>}
                </span>
                <span
                  dir="ltr"
                  className="text-end text-[12.5px] text-muted-foreground"
                >
                  {applicant.phone}
                </span>
              </div>
            </div>
          )
        },
      }),
      col.accessor("referenceNumber", {
        header: "الرقم المرجعي",
        cell: (info) => (
          <span
            dir="ltr"
            className="font-mono text-[13px] text-muted-foreground"
          >
            {info.getValue() ?? "—"}
          </span>
        ),
      }),
      col.display({
        id: "profile",
        header: "القطاع / التخصص / الدرجة",
        cell: ({ row }) => {
          const {
            department,
            professionalGrade,
            generalSpecialty,
            yearsOfExperience,
            qualifications,
          } = row.original
          if (
            !department &&
            !professionalGrade &&
            !generalSpecialty &&
            !yearsOfExperience
          )
            return <span className="text-muted-foreground">—</span>
          return (
            <div className="flex flex-col gap-1">
              {department && (
                <span className="text-[13.5px] font-bold">
                  {department.name}
                </span>
              )}
              {(generalSpecialty || professionalGrade) && (
                <span className="text-[12.5px] text-muted-foreground">
                  {[generalSpecialty?.name, professionalGrade?.name]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              )}
              {(qualifications[0] || yearsOfExperience) && (
                <div className="flex flex-wrap gap-1">
                  {qualifications[0] && (
                    <Badge
                      tone="amber"
                      shape="tag"
                      className="px-1.5 py-0.5 text-[10.5px]"
                    >
                      {qualifications[0].name}
                    </Badge>
                  )}
                  {yearsOfExperience && (
                    <Badge
                      tone="sky"
                      shape="tag"
                      className="px-1.5 py-0.5 text-[10.5px]"
                    >
                      {experienceLabel(yearsOfExperience)}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          )
        },
      }),
      col.accessor("submissionType", {
        header: "المصدر",
        cell: (info) => (
          <Badge shape="tag" className="text-muted-foreground">
            {sourceLabel(info.getValue())}
          </Badge>
        ),
      }),
      col.accessor("status", {
        header: "الحالة",
        cell: ({ row }) => {
          const { id, status, applicant } = row.original
          return (
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <StatusTrigger
                  status={status}
                  aria-label={`تغيير حالة ${applicant.name}`}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup
                  value={status}
                  onValueChange={(v) =>
                    changeStatus({ id, status: v as RequestStatus })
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
          )
        },
      }),
      col.display({
        id: "clientCompany",
        header: "الشركة الباحثة",
        cell: ({ row }) => (
          <span className="text-[13.5px] whitespace-nowrap">
            {row.original.assignedClientCompany?.companyName ?? "—"}
          </span>
        ),
      }),
      ...(isSuperAdmin
        ? [
            col.accessor((r) => r.company.companyName, {
              id: "company",
              header: "الشركة",
              cell: (info) => (
                <span className="text-[13.5px] font-bold whitespace-nowrap">
                  {info.getValue()}
                </span>
              ),
            }),
          ]
        : []),
      col.accessor("notes", {
        header: "الملاحظات",
        cell: (info) => (
          <p className="line-clamp-2 max-w-40 text-[13px] whitespace-normal text-muted-foreground">
            {info.getValue() || "—"}
          </p>
        ),
      }),
      col.accessor("createdAt", {
        header: "التاريخ",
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
              className="text-[13px] text-muted-foreground"
            >
              {relativeTime(v)}
            </time>
          )
        },
      }),
      col.display({
        id: "actions",
        header: () => <span className="block text-end">الإجراءات</span>,
        cell: ({ row }) => {
          const r = row.original
          return (
            <div className="flex justify-end gap-0.5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="عرض التفاصيل"
                    onClick={() => openDetail(r)}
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
                    aria-label={
                      r.cvUrl ? "فتح السيرة الذاتية" : "لا توجد سيرة ذاتية"
                    }
                    disabled={!r.cvUrl}
                    className="text-destructive-foreground"
                    onClick={() => r.cvUrl && openCv(r.cvUrl)}
                  >
                    <FileText />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {r.cvUrl ? "فتح السيرة الذاتية" : "لا توجد سيرة ذاتية"}
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="تصدير PDF"
                    disabled={pdfExporting}
                    onClick={() => exportPdf(r.id)}
                  >
                    <Download />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>تصدير PDF</TooltipContent>
              </Tooltip>
            </div>
          )
        },
      }),
    ],
    [isSuperAdmin, changeStatus, openCv, openDetail, pdfExporting, exportPdf]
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
      const { name, email, phone } = row.original.applicant
      return (
        name.toLowerCase().includes(s) ||
        email.toLowerCase().includes(s) ||
        phone.includes(s)
      )
    },
    initialState: { pagination: { pageSize: 10 } },
    enableRowSelection: true,
  })

  /** Wraps a filter setter so changing it returns to page 1. */
  const onFilter =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v)
      table.setPageIndex(0)
    }

  const resetFilters = () => {
    setGlobalFilter("")
    setStatusFilter(ALL)
    setUnviewedOnly(false)
    ;[
      setCompanyFilter,
      setSourceFilter,
      setGenderFilter,
      setNationalityFilter,
      setDepartmentFilter,
      setGradeFilter,
      setSpecialtyFilter,
      setExperienceFilter,
      setQualificationFilter,
    ].forEach((s) => s(ALL))
    setDateRange(undefined)
    setSort("date-desc")
    table.setPageIndex(0)
  }

  const advancedCount =
    [
      companyFilter,
      genderFilter,
      nationalityFilter,
      gradeFilter,
      specialtyFilter,
      experienceFilter,
      qualificationFilter,
    ].filter((f) => f !== ALL).length + (dateRange?.from ? 1 : 0)

  const hasActiveFilters =
    globalFilter !== "" ||
    statusFilter !== ALL ||
    unviewedOnly ||
    sourceFilter !== ALL ||
    departmentFilter !== ALL ||
    advancedCount > 0

  /* Exports */
  const exportRows = (): Row<JobRequest>[] =>
    Object.keys(rowSelection).length > 0
      ? table.getSelectedRowModel().rows
      : table.getFilteredRowModel().rows

  const exportToExcel = async () => {
    const XLSX = await import("xlsx")
    const sheet = exportRows().map(({ original: r }) => ({
      الاسم: r.applicant.name,
      "البريد الإلكتروني": r.applicant.email,
      الجوال: r.applicant.phone,
      الجنس: r.applicant.gender ? genderLabel(r.applicant.gender) : "",
      الوظيفة: r.jobAd?.adTitle ?? "—",
      الشركة: r.company.companyName,
      الحالة: REQUEST_STATUS[r.status].label,
      "نوع التقديم": sourceLabel(r.submissionType),
      "تاريخ التقديم": new Date(r.createdAt).toLocaleDateString("ar-SA"),
      "رابط السيرة الذاتية": r.cvUrl ?? "",
    }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(sheet),
      "طلبات التوظيف"
    )
    XLSX.writeFile(wb, "job-requests.xlsx")
  }

  const exportToPdf = () => pdf.exportMany(exportRows().map((r) => r.original))

  const bulkStatus = (status: RequestStatus) => {
    table
      .getSelectedRowModel()
      .rows.forEach((row) => changeStatus({ id: row.original.id, status }))
    setRowSelection({})
  }

  const selectedCount = Object.keys(rowSelection).length
  const filteredCount = table.getFilteredRowModel().rows.length
  const { pageIndex, pageSize } = table.getState().pagination

  const memberSince = user?.companyCreatedAt
    ? new Date(user.companyCreatedAt).toLocaleDateString("ar-SA", {
        month: "long",
        year: "numeric",
      })
    : null

  const tabs: {
    key: RequestStatus | typeof ALL
    label: string
    count: number
    dot: string
  }[] = [
    { key: ALL, label: "الإجمالي", count: stats.total, dot: "var(--ink)" },
    ...REQUEST_STATUS_ORDER.map((s) => ({
      key: s,
      label: REQUEST_STATUS[s].label,
      count: stats.byStatus[s],
      dot: REQUEST_STATUS[s].dot,
    })),
  ]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="إدارة طلبات التوظيف"
        attention={isSuperAdmin && stats.unviewed > 0}
        description={
          isSuperAdmin && stats.unviewed > 0
            ? `${stats.unviewed} طلب لم تتم مراجعته بعد`
            : "راجع وصنّف طلبات المتقدمين للوظائف الشاغرة"
        }
        actions={
          <>
            <Button
              variant="outline"
              onClick={exportToExcel}
              disabled={!requests.length}
            >
              <Download />
              تصدير Excel
            </Button>
            <Button asChild>
              <Link to="/manual-apply">
                <Plus />
                إضافة طلب يدوي
              </Link>
            </Button>
          </>
        }
      />

      {user && (
        <WelcomeBanner
          title={user.companyName ?? user.name}
          subtitle={memberSince ? `عضو منذ ${memberSince}` : undefined}
          logo={
            <Avatar
              name={user.companyName ?? user.name}
              src={user.companyLogo}
              chars={2}
              size={60}
              className="bg-white text-brand-soft-foreground"
            />
          }
          stats={[
            { label: "إجمالي المرشحين", value: stats.total },
            { label: "تم توظيفهم", value: stats.byStatus.hired },
            {
              label: "معدل التوظيف",
              value: `${stats.employmentRate}%`,
              ltr: true,
            },
            ...(user.uniqueCode
              ? [{ label: "الكود الفريد", value: user.uniqueCode, ltr: true }]
              : []),
          ]}
        />
      )}

      {!isLoading && deptStats.length > 0 && (
        <div className="grid [grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3">
          {deptStats.slice(0, 4).map((d) => (
            <DeptCard
              key={d.name}
              name={d.name}
              count={d.count}
              total={stats.total}
            />
          ))}
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        {/* Status tabs */}
        <div
          role="tablist"
          aria-label="تصفية حسب الحالة"
          className="flex gap-1.5 overflow-x-auto px-5 pt-4"
        >
          {tabs.map((t) => {
            const on = statusFilter === t.key
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={on}
                type="button"
                onClick={() => onFilter(setStatusFilter)(t.key)}
                className={cn(
                  "flex h-11 shrink-0 items-center gap-2 rounded-[14px] px-3.5 text-[13.5px] font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  on
                    ? "bg-ink text-ink-foreground"
                    : "bg-surface text-foreground/80 hover:bg-muted"
                )}
              >
                <span
                  className="size-2 rounded-full"
                  style={{ background: on ? "currentColor" : t.dot }}
                  aria-hidden="true"
                />
                {t.label}
                <span
                  className={cn(
                    "tabular rounded-full px-2 py-0.5 text-xs",
                    on ? "bg-white/20 dark:bg-black/15" : "bg-card"
                  )}
                >
                  {t.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Toolbar */}
        <Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
          <div className="flex flex-wrap items-center gap-2.5 border-b border-border/70 px-5 py-4">
            <SearchField
              containerClassName="min-w-[240px] flex-[1_1_280px]"
              value={globalFilter}
              onValueChange={onFilter(setGlobalFilter)}
              placeholder="بحث بالاسم أو البريد أو الجوال…"
            />
            <OptionSelect
              variant="filter"
              aria-label="المصدر"
              value={sourceFilter}
              onValueChange={onFilter(setSourceFilter)}
              options={[
                allOpt("كل المصادر"),
                { value: "self", label: "ذاتي" },
                { value: "manual", label: "يدوي" },
              ]}
            />
            {options.departments.length > 0 && (
              <OptionSelect
                variant="filter"
                aria-label="القطاع"
                value={departmentFilter}
                onValueChange={onFilter(setDepartmentFilter)}
                options={[
                  allOpt("كل القطاعات"),
                  ...toOpts(options.departments),
                ]}
              />
            )}
            {isSuperAdmin && (
              <button
                type="button"
                aria-pressed={unviewedOnly}
                onClick={() => onFilter(setUnviewedOnly)(!unviewedOnly)}
                className={cn(
                  "flex h-[46px] items-center gap-2 rounded-full border border-dashed px-4 text-[13.5px] font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  unviewedOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-brand-dashed bg-brand-soft/50 text-brand-soft-foreground hover:bg-brand-soft"
                )}
              >
                <span
                  className={cn(
                    "size-2 rounded-full",
                    unviewedOnly ? "bg-white" : "bg-chart-1"
                  )}
                  aria-hidden="true"
                />
                غير مراجَعة
                {stats.unviewed > 0 && (
                  <span className="tabular">({stats.unviewed})</span>
                )}
              </button>
            )}
            <Button
              variant="outline"
              className="h-[46px]"
              aria-expanded={advancedOpen}
              onClick={() => setAdvancedOpen((o) => !o)}
            >
              <ListFilter />
              فلاتر إضافية
              {advancedCount > 0 && (
                <span className="tabular flex size-5 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">
                  {advancedCount}
                </span>
              )}
            </Button>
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

          <CollapsibleContent>
            <div className="flex flex-wrap items-center gap-2.5 border-b border-border/70 bg-surface px-5 py-4">
              {isSuperAdmin && options.companies.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="الشركة"
                  value={companyFilter}
                  onValueChange={onFilter(setCompanyFilter)}
                  options={[allOpt("كل الشركات"), ...toOpts(options.companies)]}
                />
              )}
              {options.nationalities.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="الجنسية"
                  value={nationalityFilter}
                  onValueChange={onFilter(setNationalityFilter)}
                  options={[
                    allOpt("كل الجنسيات"),
                    ...toOpts(options.nationalities),
                  ]}
                />
              )}
              <OptionSelect
                variant="filter"
                aria-label="الجنس"
                value={genderFilter}
                onValueChange={onFilter(setGenderFilter)}
                options={[
                  allOpt("كل الجنس"),
                  { value: "male", label: "ذكر" },
                  { value: "female", label: "أنثى" },
                ]}
              />
              {options.grades.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="الدرجة المهنية"
                  value={gradeFilter}
                  onValueChange={onFilter(setGradeFilter)}
                  options={[
                    allOpt("كل الدرجات المهنية"),
                    ...toOpts(options.grades),
                  ]}
                />
              )}
              {options.specialties.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="التخصص"
                  value={specialtyFilter}
                  onValueChange={onFilter(setSpecialtyFilter)}
                  options={[
                    allOpt("كل التخصصات"),
                    ...toOpts(options.specialties),
                  ]}
                />
              )}
              {options.experiences.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="سنوات الخبرة"
                  value={experienceFilter}
                  onValueChange={onFilter(setExperienceFilter)}
                  options={[
                    allOpt("كل مستويات الخبرة"),
                    ...options.experiences.map((v) => ({
                      value: v,
                      label: experienceLabel(v),
                    })),
                  ]}
                />
              )}
              {options.qualifications.length > 0 && (
                <OptionSelect
                  variant="filter"
                  aria-label="المؤهل"
                  value={qualificationFilter}
                  onValueChange={onFilter(setQualificationFilter)}
                  options={[
                    allOpt("كل المؤهلات"),
                    ...toOpts(options.qualifications),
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
                    : "نطاق التاريخ"}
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
            </div>
          </CollapsibleContent>
        </Collapsible>

        {/* Bulk actions */}
        {selectedCount > 0 && (
          <div
            className="mx-5 mt-3 flex flex-wrap items-center gap-2.5 rounded-2xl bg-navy py-2.5 ps-4 pe-2.5 text-white"
            role="region"
            aria-label="إجراءات جماعية"
          >
            <span className="flex-1 text-sm font-bold" aria-live="polite">
              تم تحديد {selectedCount} طلب
            </span>
            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <Button
                  size="sm"
                  className="h-10 bg-white/12 font-bold hover:bg-white/20"
                >
                  تغيير الحالة
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  تحديث حالة الطلبات المحددة
                </DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value=""
                  onValueChange={(v) => bulkStatus(v as RequestStatus)}
                >
                  {REQUEST_STATUS_ORDER.map((s) => (
                    <DropdownMenuRadioItem key={s} value={s}>
                      {REQUEST_STATUS[s].label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size="sm"
              className="h-10 bg-white/12 font-bold hover:bg-white/20"
              onClick={exportToExcel}
            >
              Excel
            </Button>
            <Button
              size="sm"
              className="h-10 bg-white/12 font-bold hover:bg-white/20"
              disabled={pdf.exporting}
              onClick={exportToPdf}
            >
              {pdf.exporting && <Loader2 className="animate-spin" />}
              PDF
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="text-white hover:bg-white/10 hover:text-white"
              aria-label="إلغاء التحديد"
              onClick={() => setRowSelection({})}
            >
              <X />
            </Button>
          </div>
        )}

        {/* Table */}
        <div className="pt-2">
          <Table className="min-w-[1080px]">
            <TableHeader>
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id} className="border-0 hover:bg-transparent">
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
                    لا توجد طلبات مطابقة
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
        </div>

        <TablePagination
          numbered
          noun="طلب"
          page={pageIndex + 1}
          pageCount={table.getPageCount()}
          pageSize={pageSize}
          total={filteredCount}
          onPageChange={(p) => table.setPageIndex(p - 1)}
        >
          <label className="flex items-center gap-2">
            صفوف في الصفحة:
            <OptionSelect
              variant="filter"
              aria-label="صفوف في الصفحة"
              value={String(pageSize)}
              onValueChange={(v) => {
                table.setPageSize(Number(v))
                table.setPageIndex(0)
              }}
              options={[5, 10, 20, 50].map((n) => ({
                value: String(n),
                label: String(n),
              }))}
              className="h-9 rounded-[10px] px-3 font-bold"
            />
          </label>
        </TablePagination>
      </section>

      <RequestDetailSheet
        id={selectedId}
        onClose={closeDetail}
        onStatusChange={(id, status) => changeStatus({ id, status })}
        onExportPdf={pdf.exportOne}
        exporting={pdf.exporting}
      />
      {pdf.printArea}
    </div>
  )
}
