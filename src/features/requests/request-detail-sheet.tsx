import {
  CalendarClock,
  Check,
  ChevronLeft,
  GraduationCap,
  Loader2,
  X,
} from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import {
  DetailNote as Note,
  DetailSection,
} from "@/components/common/detail-section"
import { useRequestDetail } from "@/hooks/useRequests"
import { useOpenCv } from "@/hooks/useOpenCv"
import type { RequestStatus } from "@/types/api"
import { experienceLabel } from "@/lib/options"
import { genderLabel, sourceLabel } from "./utils"

interface RequestDetailSheetProps {
  id: string | null
  onClose: () => void
  onStatusChange?: (id: string, status: RequestStatus) => void
  onExportPdf?: (id: string) => void
  exporting?: boolean
}

export function RequestDetailSheet({
  id,
  onClose,
  onStatusChange,
  onExportPdf,
  exporting,
}: RequestDetailSheetProps) {
  const { data, isLoading } = useRequestDetail(id)
  const { openCv } = useOpenCv()

  const setStatus = (status: RequestStatus) => {
    if (!data) return
    onStatusChange?.(data.id, status)
  }

  return (
    <Sheet open={!!id} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="inset-y-2 left-2 h-auto w-[min(640px,calc(100%-1rem))] gap-0 overflow-hidden rounded-[28px] border-0 p-0 shadow-[0_40px_80px_-30px_rgba(0,0,0,.4)] sm:inset-y-4 sm:left-4 sm:w-[min(640px,calc(100%-2rem))] sm:max-w-none"
      >
        {isLoading || !data ? (
          <div className="flex flex-col gap-4 p-6">
            <SheetTitle className="sr-only">تفاصيل الطلب</SheetTitle>
            <div className="flex items-center gap-3.5">
              <Skeleton className="size-14 rounded-[18px]" />
              <div className="flex flex-col gap-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-[20px]" />
            ))}
          </div>
        ) : (
          <>
            <header className="flex flex-col gap-4 border-b border-border/70 px-6 pt-6 pb-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <Avatar
                    name={data.applicant.name}
                    size={56}
                    className="text-[22px] font-extrabold"
                  />
                  <div className="flex flex-col gap-1">
                    <SheetTitle className="text-[22px] font-extrabold">
                      {data.applicant.name}
                    </SheetTitle>
                    <SheetDescription
                      dir="ltr"
                      className="text-end text-[13.5px]"
                    >
                      {data.applicant.email}
                    </SheetDescription>
                  </div>
                </div>
                <SheetClose asChild>
                  <Button variant="ghost" size="icon-lg" aria-label="إغلاق">
                    <X />
                  </Button>
                </SheetClose>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  status={data.status}
                  className="px-3 py-1.5 text-[12.5px]"
                />
                {data.referenceNumber && (
                  <Badge
                    dir="ltr"
                    className="border-transparent px-3 py-1.5 font-mono text-[12.5px]"
                  >
                    {data.referenceNumber}
                  </Badge>
                )}
                <Badge className="border-transparent px-3 py-1.5 text-[12.5px]">
                  تقديم {sourceLabel(data.submissionType)}
                </Badge>
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
              <DetailSection
                title="البيانات الشخصية"
                items={[
                  { label: "الجوال", value: data.applicant.phone, ltr: true },
                  { label: "الجنس", value: genderLabel(data.applicant.gender) },
                  { label: "تاريخ الميلاد", value: data.applicant.dateOfBirth },
                  { label: "الجنسية", value: data.applicant.nationality },
                  {
                    label: "مكان العمل الحالي",
                    value: data.applicant.currentJobLocation,
                  },
                ]}
              />

              <DetailSection
                title="تفاصيل الطلب"
                items={[
                  { label: "الوظيفة", value: data.jobAd?.adTitle ?? "—" },
                  { label: "الشركة", value: data.company.companyName },
                  {
                    label: "نوع التقديم",
                    value: sourceLabel(data.submissionType),
                  },
                  {
                    label: "تاريخ التقديم",
                    value: new Date(data.createdAt).toLocaleDateString(
                      "ar-SA",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    ),
                  },
                  {
                    label: "الشركة الباحثة",
                    value: data.assignedClientCompany?.companyName ?? "—",
                  },
                ]}
              >
                {data.notes && <Note label="ملاحظات" text={data.notes} />}
              </DetailSection>

              {(data.department ||
                data.professionalGrade ||
                data.generalSpecialty ||
                data.yearsOfExperience) && (
                <DetailSection
                  title="بيانات الوظيفة المطلوبة"
                  items={[
                    { label: "القطاع", value: data.department?.name },
                    {
                      label: "الدرجة المهنية",
                      value: data.professionalGrade?.name,
                    },
                    {
                      label: "التخصص العام",
                      value: data.generalSpecialty?.name,
                    },
                    {
                      label: "سنوات الخبرة",
                      value: experienceLabel(data.yearsOfExperience),
                    },
                  ]}
                >
                  {data.additionalInfo && (
                    <Note label="معلومات إضافية" text={data.additionalInfo} />
                  )}
                </DetailSection>
              )}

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
            </div>

            {(onStatusChange || onExportPdf) && (
              <footer className="flex flex-wrap items-center gap-2 border-t border-border/70 px-6 py-4">
                {onStatusChange && (
                  <>
                    <Button
                      size="lg"
                      onClick={() => setStatus("shortlisted")}
                      disabled={data.status === "shortlisted"}
                    >
                      <Check />
                      ترشيح
                    </Button>
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={() => setStatus("interview")}
                      disabled={data.status === "interview"}
                    >
                      <CalendarClock />
                      تحديد مقابلة
                    </Button>
                  </>
                )}
                {onExportPdf && (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => onExportPdf(data.id)}
                    disabled={exporting}
                  >
                    {exporting && <Loader2 className="animate-spin" />}
                    PDF
                  </Button>
                )}
                <span className="flex-1" />
                {onStatusChange && (
                  <Button
                    variant="destructive-soft"
                    size="lg"
                    onClick={() => setStatus("rejected")}
                    disabled={data.status === "rejected"}
                  >
                    <X />
                    رفض
                  </Button>
                )}
              </footer>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
