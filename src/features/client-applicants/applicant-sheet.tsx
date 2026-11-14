import {
  CalendarClock,
  Check,
  ChevronLeft,
  GraduationCap,
  X,
} from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet"
import { StatusBadge } from "@/components/common/status-badge"
import { DetailSection } from "@/components/common/detail-section"
import { OptionSelect } from "@/components/common/option-select"
import {
  useClientApplicantDetail,
  type ClientStatus,
} from "@/hooks/useClientApplicants"
import { useOpenCv } from "@/hooks/useOpenCv"
import { REQUEST_STATUS, REQUEST_STATUS_ORDER } from "@/lib/request-status"
import { genderLabel } from "@/features/requests/utils"

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("ar-SA", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

export function ApplicantSheet({
  id,
  onClose,
  onStatusChange,
  pending,
}: {
  id: string | null
  onClose: () => void
  onStatusChange: (id: string, status: ClientStatus) => void
  pending?: boolean
}) {
  const { data, isLoading } = useClientApplicantDetail(id)
  const { openCv } = useOpenCv()

  return (
    <Sheet open={!!id} onOpenChange={(o) => !o && onClose()}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="inset-y-2 left-2 h-auto w-[min(600px,calc(100%-1rem))] gap-0 overflow-hidden rounded-[28px] border-0 p-0 shadow-[0_40px_80px_-30px_rgba(0,0,0,.4)] sm:inset-y-4 sm:left-4 sm:w-[min(600px,calc(100%-2rem))] sm:max-w-none"
      >
        {isLoading || !data ? (
          <div className="flex flex-col gap-4 p-6">
            <SheetTitle className="sr-only">تفاصيل المرشح</SheetTitle>
            <Skeleton className="h-14 w-2/3 rounded-2xl" />
            <Skeleton className="h-36 rounded-[20px]" />
            <Skeleton className="h-24 rounded-[20px]" />
          </div>
        ) : (
          <>
            <header className="flex flex-col gap-4 border-b border-border/70 px-6 pt-6 pb-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <Avatar
                    name={data.name}
                    size={56}
                    className="font-extrabold"
                  />
                  <div className="flex flex-col gap-1">
                    <SheetTitle className="text-[22px] font-extrabold">
                      {data.name}
                    </SheetTitle>
                    <SheetDescription
                      dir="ltr"
                      className="text-end text-[13.5px]"
                    >
                      {data.email}
                    </SheetDescription>
                  </div>
                </div>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-lg" aria-label="إغلاق">
                    <X />
                  </Button>
                </SheetClose>
              </div>
              {data.clientStatus && (
                <StatusBadge
                  status={data.clientStatus}
                  className="px-3 py-1.5 text-[12.5px]"
                />
              )}
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <DetailSection
                title="البيانات الشخصية"
                items={[
                  { label: "الجوال", value: data.phone, ltr: true },
                  { label: "الجنس", value: genderLabel(data.gender) },
                  { label: "تاريخ الميلاد", value: data.dateOfBirth },
                  { label: "الجنسية", value: data.nationality },
                  {
                    label: "مكان العمل الحالي",
                    value: data.currentJobLocation,
                  },
                  { label: "تاريخ التسجيل", value: fmtDate(data.createdAt) },
                ]}
              />

              <DetailSection title="السيرة الذاتية">
                {data.cvUrl ? (
                  <button
                    type="button"
                    onClick={() => openCv(data.cvUrl!)}
                    className="flex items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-3 text-start transition-colors outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="tone-rose flex size-10 items-center justify-center rounded-xl text-[11px] font-extrabold">
                      PDF
                    </span>
                    <span className="flex-1 text-sm font-bold">
                      السيرة الذاتية
                    </span>
                    <span className="flex items-center gap-1 text-[13px] font-bold text-brand-soft-foreground">
                      فتح السيرة الذاتية
                      <ChevronLeft className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    لم يتم إرفاق سيرة ذاتية
                  </p>
                )}
              </DetailSection>

              <DetailSection title="المؤهلات الأكاديمية">
                {data.qualifications.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    لا توجد مؤهلات مسجلة
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2.5">
                    {data.qualifications.map((q) => (
                      <li
                        key={q.id}
                        className="flex items-center gap-3 rounded-2xl bg-card px-3.5 py-3"
                      >
                        <span className="tone-sky flex size-10 items-center justify-center rounded-xl">
                          <GraduationCap
                            className="size-[18px]"
                            aria-hidden="true"
                          />
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-sm font-extrabold">
                            {q.typeName ?? "مؤهل أكاديمي"}
                          </span>
                          <span className="text-[12.5px] text-muted-foreground">
                            {[q.instituteName, q.yearObtained]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </DetailSection>

              <DetailSection title="تحديث الحالة">
                <OptionSelect
                  aria-label="الحالة"
                  value={data.clientStatus ?? "new"}
                  disabled={pending}
                  onValueChange={(v) =>
                    onStatusChange(data.id, v as ClientStatus)
                  }
                  options={REQUEST_STATUS_ORDER.map((s) => ({
                    value: s,
                    label: REQUEST_STATUS[s].label,
                  }))}
                />
              </DetailSection>
            </div>

            <footer className="flex flex-wrap items-center gap-2 border-t border-border/70 px-6 py-4">
              <Button
                size="lg"
                disabled={pending || data.clientStatus === "shortlisted"}
                onClick={() => onStatusChange(data.id, "shortlisted")}
              >
                <Check />
                ترشيح
              </Button>
              <Button
                variant="outline"
                size="lg"
                disabled={pending || data.clientStatus === "interview"}
                onClick={() => onStatusChange(data.id, "interview")}
              >
                <CalendarClock />
                تحديد مقابلة
              </Button>
              <span className="flex-1" />
              <Button
                variant="destructive-soft"
                size="lg"
                disabled={pending || data.clientStatus === "rejected"}
                onClick={() => onStatusChange(data.id, "rejected")}
              >
                <X />
                رفض
              </Button>
            </footer>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
