import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { ArrowLeft, Check, Copy, Info, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { PublicHeader } from "@/components/layout/public-header"
import { TrustPoints } from "@/components/common/trust-points"
import { FormSection } from "@/components/common/form-section"
import { CvUpload } from "@/components/cv-upload"
import { useSubmitApplication } from "@/hooks/useCareers"
import { careersService } from "@/services/careers.service"
import { useBrandTheme } from "@/themes/brands"
import {
  AdditionalInfoField,
  JobFields,
  PersonalFields,
} from "@/features/requests/application-fields"
import {
  applicationDefaults,
  applicationSchema,
  toApplicationBody,
  useJobLabels,
  type ApplicationValues,
} from "@/features/requests/application-schema"
import type { SubmitApplicationResponse } from "@/types/api"

/* ── Steps rail ───────────────────────────────────────────────────── */
const STEPS = [
  { id: "s1", title: "معلومات الطلب", sub: "كود الشركة" },
  { id: "s2", title: "البيانات الشخصية", sub: "معلومات أساسية للتواصل" },
  { id: "s3", title: "بيانات الوظيفة المطلوبة", sub: "القطاع والدرجة والتخصص" },
  { id: "s4", title: "السيرة الذاتية", sub: "ملف PDF" },
]

function StepsRail({ done }: { done: boolean[] }) {
  const current = done.findIndex((d) => !d)
  return (
    <nav
      aria-label="خطوات الطلب"
      className="flex flex-col gap-1 rounded-3xl border border-border bg-card p-5 lg:sticky lg:top-6"
    >
      <span className="px-2 pt-1 pb-2.5 text-[13px] font-extrabold text-muted-foreground">
        خطوات الطلب
      </span>
      {STEPS.map((s, i) => {
        const isDone = done[i]
        const isCurrent = i === current
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={isCurrent ? "step" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-[14px] px-2 py-2.5 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring",
              isCurrent && "bg-brand-soft hover:bg-brand-soft"
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold",
                isDone
                  ? "bg-success text-white"
                  : isCurrent
                    ? "bg-primary text-white"
                    : "bg-muted text-muted-foreground"
              )}
            >
              {isDone ? <Check className="size-4" aria-label="مكتمل" /> : i + 1}
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-extrabold">{s.title}</span>
              <span className="text-xs text-muted-foreground">{s.sub}</span>
            </span>
          </a>
        )
      })}
    </nav>
  )
}

/* ── Success ──────────────────────────────────────────────────────── */
function ApplySuccess({
  data,
  rows,
  onReset,
}: {
  data: SubmitApplicationResponse
  rows: { label: string; value: string }[]
  onReset: () => void
}) {
  const [copied, setCopied] = useState(false)
  const ref = data.referenceNumber ?? "—"

  const copy = async () => {
    if (!data.referenceNumber) return
    await navigator.clipboard.writeText(data.referenceNumber)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="bg-dots-faint flex min-h-screen items-start justify-center bg-background px-4 py-16">
      <main className="flex w-full max-w-[560px] flex-col items-center gap-[22px] rounded-4xl border border-border bg-card p-7 text-center shadow-float sm:p-10">
        <span className="tone-emerald flex size-[76px] items-center justify-center rounded-full border-0">
          <span className="flex size-[52px] items-center justify-center rounded-full bg-success text-white">
            <Check className="size-6" strokeWidth={2.5} aria-hidden="true" />
          </span>
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-[26px] font-extrabold sm:text-[30px]">
            تم إرسال طلبك بنجاح
          </h1>
          <p className="text-base leading-[1.8] text-muted-foreground">
            سيتم مراجعة ملفك وعرضه على الشركات والمكاتب المناسبة قريباً
          </p>
        </div>

        <div className="flex w-full items-center justify-between gap-3 rounded-[20px] bg-brand-soft px-5 py-[18px]">
          <div className="flex flex-col items-start gap-1.5">
            <span className="text-[13px] font-bold text-brand-soft-foreground">
              رقمك المرجعي
            </span>
            <span
              dir="ltr"
              className="font-mono text-[26px] font-bold tracking-[3px] text-brand-soft-foreground"
            >
              {ref}
            </span>
          </div>
          <Button
            variant="outline"
            size="icon-lg"
            onClick={copy}
            aria-label="نسخ الرقم المرجعي"
            className="border-0 text-brand-soft-foreground"
          >
            {copied ? <Check /> : <Copy />}
          </Button>
        </div>

        <dl className="flex w-full flex-col text-start">
          {rows.map((r) => (
            <div
              key={r.label}
              className="flex justify-between gap-4 border-b border-border/70 px-1 py-3.5"
            >
              <dt className="text-sm text-muted-foreground">{r.label}</dt>
              <dd className="text-sm font-bold">{r.value}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 px-1 py-3.5">
            <dt className="text-sm text-muted-foreground">الحالة</dt>
            <dd>
              <Badge tone="amber">قيد المراجعة</Badge>
            </dd>
          </div>
        </dl>

        <p className="flex items-center gap-2 text-[13.5px] text-muted-foreground">
          <Info className="size-4 shrink-0" aria-hidden="true" />
          احفظ هذا الرقم — تحتاجه عند الاستفسار عن طلبك
        </p>

        <div className="flex w-full flex-wrap gap-2.5">
          <Button asChild size="lg" className="flex-1 basis-48">
            <Link to="/">العودة للرئيسية</Link>
          </Button>
          <Button
            variant="outline"
            size="lg"
            className="flex-1 basis-48"
            onClick={onReset}
          >
            تقديم طلب آخر
          </Button>
        </div>
      </main>
    </div>
  )
}

/* ── Page ─────────────────────────────────────────────────────────── */
export function ApplyPage() {
  const [params] = useSearchParams()
  const preselectedCode = params.get("code") ?? ""
  const submission = useSubmitApplication()

  // A company link (/apply?code=…) shows that company's brand theme, if it has one.
  // Typing a code by hand does not re-theme the page mid-form.
  const company = useQuery({
    queryKey: ["public", "company", preselectedCode],
    queryFn: () => careersService.getCompanyByCode(preselectedCode),
    enabled: !!preselectedCode,
    retry: false,
    staleTime: 5 * 60_000,
  })
  useBrandTheme(company.data?.themeKey)

  const form = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: applicationDefaults(preselectedCode),
  })
  const labelsFor = useJobLabels(form)

  // Consent lives outside the API payload, so it's plain state
  const [consent, setConsent] = useState(false)
  const [consentError, setConsentError] = useState(false)

  // Resolved labels captured at submit time, for the success summary
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string
    jobLabel: string
    specialtyLabel: string
  } | null>(null)

  const [wCode, wName, wPhone, wEmail, wDept, wCv] = useWatch({
    control: form.control,
    name: [
      "hiringCompanyCode",
      "applicant.name",
      "applicant.phone",
      "applicant.email",
      "jobProfile.departmentId",
      "cvUrl",
    ],
  })
  const stepsDone = [
    Boolean(wCode),
    Boolean(wName && wPhone && wEmail),
    Boolean(wDept),
    Boolean(wCv),
  ]

  useEffect(() => {
    if (preselectedCode) form.setValue("hiringCompanyCode", preselectedCode)
  }, [preselectedCode, form])

  // Wait for the company lookup so a branded page doesn't flash the default theme.
  if (company.isLoading) {
    return (
      <div
        role="status"
        className="flex min-h-screen items-center justify-center bg-background"
      >
        <Loader2 className="size-8 animate-spin text-primary" aria-hidden="true" />
        <span className="sr-only">جاري التحميل…</span>
      </div>
    )
  }

  const onSubmit = (values: ApplicationValues) => {
    if (!consent) {
      setConsentError(true)
      return
    }
    setSubmittedInfo({ name: values.applicant.name, ...labelsFor(values) })
    submission.mutate(toApplicationBody(values))
  }

  if (submission.isSuccess && submission.data) {
    const submittedAt = new Date(submission.data.createdAt).toLocaleDateString(
      "ar-EG",
      {
        year: "numeric",
        month: "long",
        day: "numeric",
      }
    )
    const rows = [
      submittedInfo?.name && { label: "الاسم", value: submittedInfo.name },
      submittedInfo?.jobLabel && {
        label: "الوظيفة",
        value: submittedInfo.jobLabel,
      },
      submittedInfo?.specialtyLabel && {
        label: "التخصص",
        value: submittedInfo.specialtyLabel,
      },
      { label: "تاريخ الإرسال", value: submittedAt },
    ].filter(Boolean) as { label: string; value: string }[]

    return (
      <ApplySuccess
        data={submission.data}
        rows={rows}
        onReset={() => {
          form.reset(applicationDefaults(preselectedCode))
          setConsent(false)
          submission.reset()
          window.scrollTo({ top: 0 })
        }}
      />
    )
  }

  const errorMessage =
    submission.error &&
    ((submission.error as { response?: { data?: { message?: string } } })
      .response?.data?.message ??
      "تعذّر إرسال الطلب، يرجى التحقق من البيانات والمحاولة مجدداً")

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <section className="mx-auto flex max-w-[1200px] flex-col gap-3.5 px-4 pt-4 pb-8 sm:px-6">
        <h1 className="text-[34px] font-extrabold sm:text-[44px]">
          تسجيل طلب <span className="text-highlight">جديد</span>
        </h1>
        <p className="text-[17px] text-muted-foreground">
          أكمل بياناتك في خطوات بسيطة · بدون تعقيدات
        </p>
        <div className="mt-1">
          <TrustPoints variant="chips" />
        </div>
      </section>

      <div className="mx-auto grid max-w-[1200px] items-start gap-6 px-4 pb-16 sm:px-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <StepsRail done={stepsDone} />
        </aside>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="flex min-w-0 flex-col gap-5"
          >
            {/* 1 — Company code */}
            <FormSection
              id="s1"
              step={1}
              title="معلومات الطلب"
              description="أدخل كود الشركة للمتابعة"
            >
              <FormField
                control={form.control}
                name="hiringCompanyCode"
                render={({ field }) => (
                  <FormItem className="max-w-[420px]">
                    <FormLabel required>كود الشركة</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        onChange={(e) =>
                          field.onChange(e.target.value.toUpperCase())
                        }
                        dir="ltr"
                        placeholder="مثال: DHUM2024"
                        autoComplete="off"
                        spellCheck={false}
                        className="h-[52px] bg-surface text-end font-mono text-[17px] tracking-[2px] uppercase placeholder:font-sans placeholder:tracking-normal"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            {/* 2 — Personal */}
            <FormSection
              id="s2"
              step={2}
              title="البيانات الشخصية"
              description="معلومات أساسية للتواصل"
            >
              <PersonalFields form={form} />
            </FormSection>

            {/* 3 — Job */}
            <FormSection
              id="s3"
              step={3}
              title="بيانات الوظيفة المطلوبة"
              description="حدد قطاعك ودرجتك وتخصصك بدقة"
            >
              <JobFields form={form} />
              <AdditionalInfoField form={form} />
            </FormSection>

            {/* 4 — CV */}
            <FormSection
              id="s4"
              step={4}
              title="السيرة الذاتية"
              description="ارفع ملف سيرتك الذاتية"
            >
              <FormField
                control={form.control}
                name="cvUrl"
                render={({ field }) => (
                  <FormItem>
                    <CvUpload value={field.value} onChange={field.onChange} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            {/* Consent + submit */}
            <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card px-6 py-5">
              {errorMessage && (
                <p
                  role="alert"
                  className="tone-rose rounded-xl border px-4 py-3 text-sm font-bold"
                >
                  {errorMessage}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-[1_1_320px] flex-col gap-2">
                  <label className="flex items-center gap-3 text-sm leading-[1.7]">
                    <Checkbox
                      checked={consent}
                      onCheckedChange={(v) => {
                        setConsent(v === true)
                        setConsentError(false)
                      }}
                      aria-invalid={consentError || undefined}
                      aria-describedby={
                        consentError ? "consent-error" : undefined
                      }
                      className="size-5"
                    />
                    أوافق على سياسة الخصوصية وشروط الاستخدام وأقر بصحة جميع
                    البيانات المدخلة
                  </label>
                  {consentError && (
                    <p
                      id="consent-error"
                      role="alert"
                      className="text-xs font-bold text-destructive-foreground"
                    >
                      يجب الموافقة على الشروط للمتابعة
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  size="xl"
                  className="shadow-cta"
                  disabled={submission.isPending}
                >
                  {submission.isPending ? (
                    <>
                      <Loader2 className="animate-spin" />
                      جاري الإرسال…
                    </>
                  ) : (
                    <>
                      إرسال الطلب
                      <ArrowLeft />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </div>
    </div>
  )
}
