import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Check, Download, Eye, Plus } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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
import { StatusBadge } from "@/components/common/status-badge"
import { DecorRing } from "@/components/common/welcome-banner"
import { useToast } from "@/components/ui/toast"
import { useApp } from "@/context/AppContext"
import { useDashboard } from "@/hooks/useDashboard"
import { useUpdateRequestStatus } from "@/hooks/useRequests"
import type {
  DashboardChartEntry,
  DashboardData,
  DashboardDepartment,
} from "@/types/api"

const PERIODS = [
  { days: 7, label: "7 أيام", long: "آخر 7 أيام" },
  { days: 30, label: "30 يوماً", long: "آخر 30 يوماً" },
  { days: 90, label: "3 أشهر", long: "آخر 3 أشهر" },
] as const

const fmt = (n: number) => n.toLocaleString("ar-SA")

/* ── KPI cards ────────────────────────────────────────────────────── */
function HeroStat({ value, trend }: { value: number; trend: number | null }) {
  return (
    <div className="relative flex flex-col gap-[18px] overflow-hidden rounded-2xl bg-navy p-[22px] text-white">
      <DecorRing className="-start-12 -bottom-[70px] size-[150px] border-[26px] opacity-[0.18]" />
      <div className="relative flex items-center justify-between">
        <span className="text-sm font-bold text-[#a9bcd9]">إجمالي الطلبات</span>
        {trend != null && (
          <span
            dir="ltr"
            className={cn(
              "rounded-full bg-navy-raised px-2.5 py-1 text-xs font-bold",
              trend >= 0
                ? "text-[oklch(0.82_0.12_155)]"
                : "text-[oklch(0.8_0.12_25)]"
            )}
          >
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
      <div className="relative flex items-baseline gap-2">
        <span className="tabular text-[44px] leading-none font-extrabold">
          {fmt(value)}
        </span>
        <span className="text-[13px] text-[#a9bcd9]">هذا الشهر</span>
      </div>
    </div>
  )
}

function KpiCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string
  value: number
  sub: string
  tone: "amber" | "emerald" | "rose"
}) {
  const dot = {
    amber: "bg-[oklch(0.68_0.15_65)]",
    emerald: "bg-[oklch(0.58_0.13_160)]",
    rose: "bg-[oklch(0.62_0.17_25)]",
  }[tone]
  return (
    <Card className="gap-[18px] p-[22px]">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-muted-foreground">{label}</span>
        <span
          className={`tone-${tone} flex size-9 items-center justify-center rounded-xl`}
        >
          <span className={cn("size-2.5 rounded-full", dot)} />
        </span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="tabular text-[44px] leading-none font-extrabold">
          {fmt(value)}
        </span>
        <span className="text-[13px] text-muted-foreground">{sub}</span>
      </div>
    </Card>
  )
}

/* ── Chart ────────────────────────────────────────────────────────── */
const SERIES = [
  { key: "rejected", label: "مرفوضة", color: "bg-chart-3" },
  { key: "shortlisted", label: "تم الترشيح", color: "bg-chart-2" },
  { key: "new", label: "طلبات جديدة", color: "bg-chart-1" },
] as const

function StatusChart({ data }: { data: DashboardChartEntry[] }) {
  if (!data.length) {
    return (
      <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
        لا توجد بيانات في هذه الفترة
      </div>
    )
  }
  const max = Math.max(
    ...data.flatMap((d) => [d.new, d.shortlisted, d.rejected]),
    1
  )
  // Show at most ~14 day labels so dense periods stay readable
  const labelEvery = Math.ceil(data.length / 14)
  const day = (iso: string) => new Date(iso).getDate()

  return (
    <div className="flex flex-col gap-3">
      <div
        role="img"
        aria-label="أعمدة الطلبات اليومية: جديدة، تم الترشيح، مرفوضة"
        className="relative h-[220px] border-b border-border bg-[linear-gradient(var(--border)_1px,transparent_1px)] bg-[size:100%_55px]"
      >
        <div dir="ltr" className="absolute inset-0 flex items-end gap-1.5 px-1">
          {data.map((d) => (
            <Tooltip key={d.date}>
              <TooltipTrigger asChild>
                <div className="flex h-full flex-1 items-end justify-center gap-[3px]">
                  {SERIES.map((s) => (
                    <span
                      key={s.key}
                      className={cn("w-full max-w-[9px] rounded-t", s.color)}
                      style={{ height: `${(d[s.key] / max) * 100}%` }}
                    />
                  ))}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="flex flex-col gap-0.5 text-xs">
                  <span className="font-bold">
                    {new Date(d.date).toLocaleDateString("ar-SA", {
                      day: "numeric",
                      month: "long",
                    })}
                  </span>
                  <span>جديدة: {d.new}</span>
                  <span>تم الترشيح: {d.shortlisted}</span>
                  <span>مرفوضة: {d.rejected}</span>
                </div>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
      <div dir="ltr" className="flex gap-1.5 px-1" aria-hidden="true">
        {data.map((d, i) => (
          <span
            key={d.date}
            className="tabular flex-1 text-center text-[11px] text-muted-foreground"
          >
            {i % labelEvery === 0 ? day(d.date) : ""}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-5 text-[13px] text-muted-foreground">
        {[...SERIES].reverse().map((s) => (
          <span key={s.key} className="flex items-center gap-2">
            <span className={cn("size-2.5 rounded-[3px]", s.color)} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ── Departments ──────────────────────────────────────────────────── */
const DEPT_SHADES = [
  "bg-[oklch(0.58_0.2_30)]",
  "bg-[oklch(0.63_0.19_30)]",
  "bg-[oklch(0.7_0.15_32)]",
  "bg-[oklch(0.78_0.11_35)]",
]

function TopDepartments({ data }: { data: DashboardDepartment[] }) {
  if (!data.length) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        لا توجد بيانات
      </p>
    )
  }
  const max = Math.max(...data.map((d) => d.count), 1)
  return (
    <ul className="flex flex-col gap-[18px]">
      {data.map((d, i) => (
        <li key={d.departmentId} className="flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span className="font-bold">{d.name}</span>
            <span className="tabular text-muted-foreground">
              {fmt(d.count)}
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label={d.name}
            aria-valuenow={d.count}
            aria-valuemin={0}
            aria-valuemax={max}
          >
            <div
              className={cn(
                "h-full rounded-full",
                DEPT_SHADES[Math.min(i, DEPT_SHADES.length - 1)]
              )}
              style={{ width: `${(d.count / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

/* ── Export ───────────────────────────────────────────────────────── */
async function exportReport(data: DashboardData, periodLabel: string) {
  const XLSX = await import("xlsx")
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet([
      { المؤشر: "إجمالي الطلبات", القيمة: data.stats.totalRequests },
      { المؤشر: "قيد المراجعة", القيمة: data.stats.underReview },
      { المؤشر: "مقابلات مجدولة", القيمة: data.stats.scheduledInterviews },
      { المؤشر: "طلبات مرفوضة", القيمة: data.stats.rejected },
    ]),
    "المؤشرات"
  )
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      data.chart.map((c) => ({
        التاريخ: c.date,
        جديدة: c.new,
        "تم الترشيح": c.shortlisted,
        مرفوضة: c.rejected,
      }))
    ),
    periodLabel
  )
  XLSX.utils.book_append_sheet(
    wb,
    XLSX.utils.json_to_sheet(
      data.topDepartments.map((d) => ({
        القسم: d.name,
        "عدد الطلبات": d.count,
      }))
    ),
    "الأقسام"
  )
  XLSX.writeFile(wb, "dashboard-report.xlsx")
}

/* ── Page ─────────────────────────────────────────────────────────── */
export function DashboardPage() {
  const [days, setDays] = useState<number>(30)
  const { data, isLoading, isError } = useDashboard(days)
  const { user } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const period = PERIODS.find((p) => p.days === days) ?? PERIODS[1]

  const shortlist = useUpdateRequestStatus(
    () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] })
      toast({ title: "تم ترشيح المتقدم", tone: "success" })
    },
    () => toast({ title: "تعذّر تحديث الحالة", tone: "error" })
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="لوحة المعلومات"
        description="نظرة شاملة على أداء التوظيف لهذا الشهر"
        actions={
          <>
            <Button
              variant="outline"
              size="lg"
              disabled={!data}
              onClick={() => data && exportReport(data, period.long)}
            >
              <Download />
              تصدير التقرير
            </Button>
            {user?.role === "super_admin" && (
              <Button asChild size="lg">
                <Link to="/jobs">
                  <Plus />
                  نشر وظيفة
                </Link>
              </Button>
            )}
          </>
        }
      />

      {/* KPIs */}
      {isError ? (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          تعذّر تحميل البيانات
        </Card>
      ) : (
        <div className="grid [grid-template-columns:repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-4">
          {isLoading || !data ? (
            Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-[136px] rounded-2xl" />
            ))
          ) : (
            <>
              <HeroStat
                value={data.stats.totalRequests}
                trend={data.stats.totalRequestsTrend}
              />
              <KpiCard
                label="قيد المراجعة"
                value={data.stats.underReview}
                sub="بانتظار الرد"
                tone="amber"
              />
              <KpiCard
                label="مقابلات مجدولة"
                value={data.stats.scheduledInterviews}
                sub="إجمالي المقابلات"
                tone="emerald"
              />
              <KpiCard
                label="طلبات مرفوضة"
                value={data.stats.rejected}
                sub="إجمالي الرفض"
                tone="rose"
              />
            </>
          )}
        </div>
      )}

      {/* Chart + departments */}
      <div className="flex flex-col gap-4 xl:flex-row">
        <Card className="min-w-0 gap-5 p-6 xl:flex-[2]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>توزيع الطلبات حسب الحالة</CardTitle>
              <CardDescription>{period.long}</CardDescription>
            </div>
            <div
              role="group"
              aria-label="الفترة"
              className="flex gap-0.5 rounded-full bg-muted p-1"
            >
              {PERIODS.map((p) => (
                <button
                  key={p.days}
                  type="button"
                  aria-pressed={p.days === days}
                  onClick={() => setDays(p.days)}
                  className={cn(
                    "h-9 rounded-full px-3.5 text-[13px] transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    p.days === days
                      ? "bg-card font-bold text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          {isLoading ? (
            <Skeleton className="h-[260px] rounded-xl" />
          ) : (
            <StatusChart data={data?.chart ?? []} />
          )}
        </Card>

        <Card className="min-w-0 gap-5 p-6 xl:flex-1">
          <div>
            <CardTitle>الأقسام الأكثر طلباً</CardTitle>
            <CardDescription>حسب حجم الطلبات المفتوحة</CardDescription>
          </div>
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-9 rounded-lg" />
              ))}
            </div>
          ) : (
            <TopDepartments data={data?.topDepartments ?? []} />
          )}
        </Card>
      </div>

      {/* Recent requests */}
      <Card className="overflow-hidden">
        <CardHeader className="pb-5">
          <div>
            <CardTitle>أحدث طلبات التوظيف</CardTitle>
            <CardDescription>أحدث 4 طلبات وردت إلى النظام</CardDescription>
          </div>
          <Button
            asChild
            variant="link"
            className="min-h-11 font-bold text-foreground"
          >
            <Link to="/incoming">
              عرض الكل
              <ArrowLeft />
            </Link>
          </Button>
        </CardHeader>
        {isLoading ? (
          <div className="flex flex-col gap-3 p-6">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        ) : !data?.recentRequests.length ? (
          <p className="border-t border-border/70 py-10 text-center text-sm text-muted-foreground">
            لا توجد طلبات
          </p>
        ) : (
          <Table className="min-w-[720px]">
            <TableHeader className="bg-muted/50">
              <TableRow className="hover:bg-transparent">
                <TableHead className="first:ps-6">المتقدم</TableHead>
                <TableHead>الوظيفة</TableHead>
                <TableHead>الرقم المرجعي</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-end last:pe-6">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recentRequests.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="first:ps-6">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.applicant.name} shape="circle" />
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-bold">
                          {r.applicant.name}
                        </span>
                        <span className="text-[12.5px] text-muted-foreground">
                          {r.applicant.email}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {r.jobAd?.adTitle ?? "—"}
                  </TableCell>
                  <TableCell
                    dir="ltr"
                    className="text-end font-mono text-[13px] text-muted-foreground"
                  >
                    {r.referenceNumber ?? "—"}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={r.status} />
                  </TableCell>
                  <TableCell className="last:pe-6">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`عرض تفاصيل ${r.applicant.name}`}
                        onClick={() => navigate(`/incoming?request=${r.id}`)}
                      >
                        <Eye />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`ترشيح ${r.applicant.name}`}
                        className="text-[oklch(0.5_0.13_155)]"
                        disabled={
                          r.status === "shortlisted" || shortlist.isPending
                        }
                        onClick={() =>
                          shortlist.mutate({ id: r.id, status: "shortlisted" })
                        }
                      >
                        <Check />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  )
}
