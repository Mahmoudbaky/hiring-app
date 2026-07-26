import { Fragment, useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { format } from "date-fns"
import { CalendarIcon, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icons"
import { Btn, BrandLogo, DInput, DTextarea } from "@/components/shell"
import { ThemeToggle } from "@/components/theme-toggle"
import { Combobox } from "@/components/ui/combobox"
import { DSelect } from "@/components/ui/dselect"
import { PhoneInput } from "@/components/ui/phone-input"
import { NATIONALITIES } from "@/lib/nationalities"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverPopup, PopoverTrigger } from "@/components/ui/popover"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  useDepartments,
  useProfessionalGrades,
  useGeneralSpecialties,
  useSubmitApplication,
} from "@/hooks/useCareers"
import { CvUpload } from "@/components/cv-upload"

/* ── Zod schema ───────────────────────────────────────────────────── */
const schema = z.object({
  hiringCompanyCode: z.string().min(1, "كود جهة التوظيف مطلوب"),
  applicant: z.object({
    name: z.string().min(1, "الاسم مطلوب"),
    email: z.string().email("بريد إلكتروني غير صالح"),
    phone: z.string().min(1, "رقم الهاتف مطلوب"),
    gender: z.enum(["male", "female"]).optional(),
    dateOfBirth: z.string().optional(),
    nationality: z.string().optional(),
  }),
  qualificationTypeId: z.string().optional(),
  qualificationYear: z.string().optional(),
  jobProfile: z
    .object({
      departmentId: z.string().optional(),
      professionalGradeId: z.string().optional(),
      generalSpecialtyId: z.string().optional(),
      yearsOfExperience: z.string().optional(),
      additionalInfo: z.string().optional(),
    })
    .optional(),
  cvUrl: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

/* ── Numbered form section ────────────────────────────────────────────
   The applicant needs to know how much is left, so the sequence is real
   information here — not decoration. */
function FormSection({
  id,
  num,
  title,
  hint,
  children,
}: {
  id: string
  num: number
  title: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-8 border-t border-border pt-8">
      <div className="mb-6 flex items-baseline gap-3">
        <span className="font-mono text-[13px] font-medium text-primary">
          {num}
        </span>
        <div>
          <h2 className="font-heading text-[17px] font-semibold text-foreground">
            {title}
          </h2>
          {hint && (
            <p className="mt-1 text-[12.5px] text-muted-foreground">{hint}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  )
}

/* ── Cascade step ─────────────────────────────────────────────────────
   Sector → grade → specialty is a genuine dependency chain: each step
   only becomes answerable once the one above it is. The connector and
   the dimming encode that, so the gating never comes as a surprise. */
function ChainStep({
  num,
  active,
  first,
  children,
}: {
  num: number
  active: boolean
  first?: boolean
  children: React.ReactNode
}) {
  return (
    <div className={cn("relative ps-8", !first && "pt-5")}>
      {!first && (
        <span
          aria-hidden
          className="absolute start-[9.5px] top-0 h-5 w-px bg-border"
        />
      )}
      <span
        aria-hidden
        className={cn(
          "absolute start-0 flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px] font-medium transition-colors",
          first ? "top-0" : "top-5",
          active
            ? "border-primary bg-primary text-white"
            : "border-border bg-card text-muted-foreground"
        )}
      >
        {num}
      </span>
      <div className={cn("transition-opacity", !active && "opacity-55")}>
        {children}
      </div>
    </div>
  )
}

/* ── Rail index item ──────────────────────────────────────────────────
   Jumps to a section and reports whether it still needs attention. */
function RailItem({
  href,
  num,
  label,
  done,
}: {
  href: string
  num: number
  label: string
  done: boolean
}) {
  return (
    <a
      href={href}
      className="focus-ring group flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent"
    >
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] font-medium transition-colors",
          done
            ? "border-[oklch(0.6_0.13_155)] bg-[oklch(0.6_0.13_155)] text-white"
            : "border-border text-muted-foreground"
        )}
      >
        {done ? <Icon name="check" size={11} strokeWidth={2.6} /> : num}
      </span>
      <span
        className={cn(
          "text-[13px] transition-colors",
          done
            ? "text-foreground"
            : "text-muted-foreground group-hover:text-foreground"
        )}
      >
        {label}
      </span>
    </a>
  )
}

/* ── Apply page ───────────────────────────────────────────────────── */
export function ApplyPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const preselectedCode = params.get("code") ?? ""

  const { data: departments = [] } = useDepartments()
  const {
    mutate: submit,
    isPending,
    isSuccess,
    data: submitData,
  } = useSubmitApplication()

  // Capture resolved label names at submission time for the success card
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string
    jobLabel: string
    specialtyLabel: string
  } | null>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      hiringCompanyCode: preselectedCode,
      cvUrl: "",
      qualificationTypeId: "",
      qualificationYear: "",
      applicant: {
        name: "",
        email: "",
        phone: "",
        gender: undefined,
        dateOfBirth: "",
        nationality: "",
      },
      jobProfile: {
        departmentId: "",
        professionalGradeId: "",
        generalSpecialtyId: "",
        yearsOfExperience: "",
        additionalInfo: "",
      },
    },
  })

  // Subscribe to just the fields the rail and the cascade depend on —
  // a bare form.watch() re-renders the whole page on every keystroke.
  const [wName, wPhone, wEmail, wDept, wCv] = form.watch([
    "applicant.name",
    "applicant.phone",
    "applicant.email",
    "jobProfile.departmentId",
    "cvUrl",
  ])

  const selectedDepartmentId = wDept || undefined
  const selectedDepartment = departments.find(
    (d) => d.id === selectedDepartmentId
  )
  const hasExtraSpecialties = selectedDepartment?.hasExtraSpecialties ?? false
  const { data: professionalGrades = [] } =
    useProfessionalGrades(selectedDepartmentId)
  const { data: generalSpecialties = [] } =
    useGeneralSpecialties(selectedDepartmentId)

  // Live completion state for the rail index
  const sectionDone = {
    personal: Boolean(wName && wPhone && wEmail),
    job: Boolean(wDept),
    cv: Boolean(wCv),
  }

  // Reset cascading selects when department changes
  const [prevDeptId, setPrevDeptId] = useState(selectedDepartmentId)
  useEffect(() => {
    if (selectedDepartmentId !== prevDeptId) {
      form.setValue("jobProfile.professionalGradeId", "")
      form.setValue("jobProfile.generalSpecialtyId", "")
      setPrevDeptId(selectedDepartmentId)
    }
  }, [selectedDepartmentId, prevDeptId, form])

  // Sync URL params
  useEffect(() => {
    if (preselectedCode) form.setValue("hiringCompanyCode", preselectedCode)
  }, [preselectedCode, form])

  const onSubmit = (values: FormValues) => {
    const qualifications = values.qualificationTypeId
      ? [
          {
            qualificationTypeId: values.qualificationTypeId,
            yearObtained: values.qualificationYear
              ? parseInt(values.qualificationYear, 10)
              : undefined,
          },
        ]
      : []

    const dept = departments.find(
      (d) => d.id === values.jobProfile?.departmentId
    )
    const grade = professionalGrades.find(
      (g) => g.id === values.jobProfile?.professionalGradeId
    )
    const specialty = generalSpecialties.find(
      (s) => s.id === values.jobProfile?.generalSpecialtyId
    )

    const jobLabel = [dept?.name, grade?.name].filter(Boolean).join(" — ")
    setSubmittedInfo({
      name: values.applicant.name,
      jobLabel,
      specialtyLabel: specialty?.name ?? "",
    })

    submit({
      hiringCompanyCode: values.hiringCompanyCode,
      cvUrl: values.cvUrl || undefined,
      applicant: values.applicant,
      qualifications,
      jobProfile: {
        departmentId: values.jobProfile?.departmentId || undefined,
        professionalGradeId:
          values.jobProfile?.professionalGradeId || undefined,
        generalSpecialtyId: values.jobProfile?.generalSpecialtyId || undefined,
        yearsOfExperience: values.jobProfile?.yearsOfExperience || undefined,
        additionalInfo: values.jobProfile?.additionalInfo || undefined,
      },
    })
  }

  /* ── Success screen ─────────────────────────────────────────────── */
  if (isSuccess && submitData) {
    const submittedAt = new Date(submitData.createdAt).toLocaleString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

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
      <div className="min-h-screen bg-background" dir="rtl">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-3.5 sm:px-8">
            <BrandLogo size={36} />
            <ThemeToggle size={16} />
          </div>
        </header>

        <main className="mx-auto max-w-[560px] px-5 py-14 sm:px-8">
          <div className="anim-pop rounded-xl border border-border bg-card p-7 elev-shadow sm:p-9">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[oklch(0.96_0.04_155)] text-[oklch(0.5_0.13_155)] dark:bg-[oklch(0.28_0.05_155)] dark:text-[oklch(0.75_0.13_155)]">
                <Icon name="check" size={18} strokeWidth={2.4} />
              </span>
              <h1 className="font-heading text-[22px] font-semibold text-foreground">
                تم إرسال طلبك
              </h1>
            </div>

            <p className="mt-4 text-[13.5px] leading-[2] text-muted-foreground">
              سيراجع فريق الجهة ملفك ويعرضه على الشركات المناسبة. تصلك النتيجة
              على بريدك ورقم جوالك.
            </p>

            {/* The reference number is an identifier — treated as one */}
            <div className="mt-7 rounded-lg border border-border bg-background p-5 text-center">
              <p className="text-[12px] text-muted-foreground">رقمك المرجعي</p>
              <p
                className="mt-2 font-mono text-[26px] font-semibold tracking-[0.12em] text-primary"
                dir="ltr"
              >
                {submitData.referenceNumber ?? "—"}
              </p>
              <p className="mt-2.5 text-[11.5px] leading-[1.85] text-muted-foreground">
                احفظ هذا الرقم — تحتاجه عند الاستفسار عن طلبك.
              </p>
            </div>

            <div className="mt-6 flex items-center gap-2 text-[12.5px]">
              <span className="h-1.5 w-1.5 rounded-full bg-[oklch(0.75_0.14_75)]" />
              <span className="font-medium text-[oklch(0.55_0.13_70)] dark:text-[oklch(0.8_0.13_75)]">
                قيد المراجعة
              </span>
            </div>

            <dl className="mt-6 border-t border-border">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 border-b border-border py-3 text-[13px]"
                >
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="text-end font-medium text-foreground">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            <Btn
              variant="outline"
              className="mt-7 h-11 w-full"
              onClick={() => navigate("/")}
            >
              العودة للرئيسية
            </Btn>
          </div>
        </main>
      </div>
    )
  }

  /* ── Form ───────────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-3.5 sm:px-8">
          <BrandLogo size={36} />
          <ThemeToggle size={16} />
        </div>
      </header>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="mx-auto grid max-w-[1120px] grid-cols-1 gap-10 px-5 py-10 sm:px-8 lg:grid-cols-[290px_1fr] lg:gap-14 lg:py-14">
            {/* ── Rail: the code, then where you are ──────────────── */}
            <aside className="lg:sticky lg:top-10 lg:self-start">
              {/* The code gates the whole application, so it leads */}
              <div className="rounded-xl border border-border bg-card p-5">
                <FormField
                  control={form.control}
                  name="hiringCompanyCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required className="font-heading font-semibold">
                        كود جهة التوظيف
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          onChange={(e) =>
                            field.onChange(e.target.value.toUpperCase())
                          }
                          placeholder="DHUM2024"
                          autoComplete="off"
                          spellCheck={false}
                          dir="ltr"
                          className="focus-ring mt-1 h-12 w-full rounded-md border border-input bg-background px-3 text-center font-mono text-[17px] font-medium tracking-[0.16em] text-foreground uppercase transition-shadow placeholder:font-normal placeholder:text-muted-foreground/50"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {preselectedCode && (
                  <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[oklch(0.5_0.13_155)] dark:text-[oklch(0.72_0.13_155)]">
                    <Icon name="check" size={12} strokeWidth={2.6} />
                    وصلك الكود مع الرابط
                  </p>
                )}
              </div>

              <nav className="mt-6" aria-label="أقسام النموذج">
                <p className="mb-2 px-2 font-heading text-[12px] font-semibold text-muted-foreground">
                  ثلاثة أقسام
                </p>
                <RailItem
                  href="#personal"
                  num={1}
                  label="البيانات الشخصية"
                  done={sectionDone.personal}
                />
                <RailItem
                  href="#job"
                  num={2}
                  label="التصنيف الوظيفي"
                  done={sectionDone.job}
                />
                <RailItem
                  href="#cv"
                  num={3}
                  label="السيرة الذاتية"
                  done={sectionDone.cv}
                />
                <p className="mt-3 px-2 text-[11.5px] leading-[1.9] text-muted-foreground">
                  لا يلزم إنشاء حساب.
                </p>
              </nav>
            </aside>

            {/* ── Form column ─────────────────────────────────────── */}
            <div>
              <div className="mb-9">
                <h1 className="font-heading text-[27px] leading-[1.35] font-semibold text-foreground sm:text-[30px]">
                  طلب تقديم جديد
                </h1>
                <p className="mt-2 text-[13.5px] leading-[1.9] text-muted-foreground">
                  البيانات المعلّمة بـ{" "}
                  <span className="text-primary">*</span> مطلوبة. البقية تساعد
                  الشركات في العثور عليك.
                </p>
              </div>

              {/* ── 1. Personal ─────────────────────────────────── */}
              <FormSection
                id="personal"
                num={1}
                title="البيانات الشخصية"
                hint="كيف تتواصل الجهة معك."
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="applicant.name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel required>الاسم الكامل</FormLabel>
                        <FormControl>
                          <DInput
                            icon={<Icon name="user" size={14} />}
                            placeholder="أدخل اسمك الكامل"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="applicant.phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel required>رقم الجوال</FormLabel>
                        <FormControl>
                          <PhoneInput
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="applicant.email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel required>البريد الإلكتروني</FormLabel>
                        <FormControl>
                          <DInput
                            icon={<Icon name="mail" size={14} />}
                            type="email"
                            placeholder="example@email.com"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="applicant.nationality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الجنسية</FormLabel>
                        <FormControl>
                          <Combobox
                            value={field.value ?? ""}
                            onChange={field.onChange}
                            options={NATIONALITIES}
                            placeholder="اختر الجنسية"
                            searchPlaceholder="ابحث عن جنسية…"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="applicant.dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>تاريخ الميلاد</FormLabel>
                        <FormControl>
                          <Popover>
                            <PopoverTrigger
                              render={
                                <button
                                  type="button"
                                  className={cn(
                                    "focus-ring flex h-11 w-full cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 text-[13.5px] transition-colors",
                                    field.value
                                      ? "text-foreground"
                                      : "text-muted-foreground"
                                  )}
                                />
                              }
                            >
                              <CalendarIcon
                                size={14}
                                className="shrink-0 text-muted-foreground"
                              />
                              {field.value
                                ? format(new Date(field.value), "dd/MM/yyyy")
                                : "اختر تاريخ الميلاد"}
                            </PopoverTrigger>
                            <PopoverPopup align="start">
                              <Calendar
                                mode="single"
                                captionLayout="dropdown"
                                startMonth={new Date(1950, 0)}
                                endMonth={new Date()}
                                selected={
                                  field.value
                                    ? new Date(field.value)
                                    : undefined
                                }
                                defaultMonth={
                                  field.value
                                    ? new Date(field.value)
                                    : undefined
                                }
                                onSelect={(d) =>
                                  field.onChange(
                                    d ? format(d, "yyyy-MM-dd") : ""
                                  )
                                }
                              />
                            </PopoverPopup>
                          </Popover>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="applicant.gender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>الجنس</FormLabel>
                        <FormControl>
                          <div className="flex h-11 items-center rounded-md border border-input bg-card p-1">
                            {(["male", "female"] as const).map((val, i) => (
                              <Fragment key={val}>
                                {i === 1 && (
                                  <div className="mx-1 h-9 w-px shrink-0 bg-border" />
                                )}
                                <button
                                  type="button"
                                  onClick={() => field.onChange(val)}
                                  className={cn(
                                    "h-full flex-1 cursor-pointer rounded-sm text-[13px] font-medium transition-colors",
                                    field.value === val
                                      ? "bg-primary text-white"
                                      : "text-muted-foreground hover:bg-accent"
                                  )}
                                >
                                  {val === "male" ? "ذكر" : "أنثى"}
                                </button>
                              </Fragment>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </FormSection>

              {/* ── 2. Job classification ───────────────────────── */}
              <FormSection
                id="job"
                num={2}
                title="التصنيف الوظيفي"
                hint="اختر القطاع أولاً — تتحدد بقية الخيارات على أساسه."
              >
                <div className="max-w-[420px]">
                  <ChainStep num={1} active first>
                    <FormField
                      control={form.control}
                      name="jobProfile.departmentId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>القطاع</FormLabel>
                          <FormControl>
                            <DSelect
                              value={field.value ?? ""}
                              onChange={field.onChange}
                              placeholder="اختر القطاع"
                              options={departments.map((d) => ({
                                value: d.id,
                                label: d.name,
                              }))}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </ChainStep>

                  {hasExtraSpecialties && (
                    <div className="anim-chain">
                      <ChainStep num={2} active={Boolean(selectedDepartmentId)}>
                        <FormField
                          control={form.control}
                          name="jobProfile.professionalGradeId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>الدرجة المهنية</FormLabel>
                              <FormControl>
                                <DSelect
                                  value={field.value ?? ""}
                                  onChange={field.onChange}
                                  placeholder="اختر الدرجة"
                                  disabled={!selectedDepartmentId}
                                  options={professionalGrades.map((g) => ({
                                    value: g.id,
                                    label: g.name,
                                  }))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </ChainStep>

                      <ChainStep num={3} active={Boolean(selectedDepartmentId)}>
                        <FormField
                          control={form.control}
                          name="jobProfile.generalSpecialtyId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>التخصص العام</FormLabel>
                              <FormControl>
                                <DSelect
                                  value={field.value ?? ""}
                                  onChange={field.onChange}
                                  placeholder="اختر التخصص"
                                  disabled={!selectedDepartmentId}
                                  options={generalSpecialties.map((s) => ({
                                    value: s.id,
                                    label: s.name,
                                  }))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </ChainStep>
                    </div>
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="jobProfile.additionalInfo"
                  render={({ field }) => (
                    <FormItem className="mt-7">
                      <FormLabel>معلومات إضافية</FormLabel>
                      <FormControl>
                        <DTextarea
                          {...field}
                          rows={3}
                          placeholder="شهادات، مهارات، أو أي شيء تريد أن تعرفه الجهة عنك."
                          className="min-h-0 resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>

              {/* ── 3. CV ───────────────────────────────────────── */}
              <FormSection
                id="cv"
                num={3}
                title="السيرة الذاتية"
                hint="PDF أو Word، حتى 10 ميجابايت."
              >
                <FormField
                  control={form.control}
                  name="cvUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <CvUpload
                          value={field.value}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>

              {/* ── Submit ──────────────────────────────────────── */}
              <div className="mt-9 border-t border-border pt-7">
                <button
                  type="submit"
                  disabled={isPending}
                  className="focus-ring flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-10 text-[14px] font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {isPending ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      جاري الإرسال…
                    </>
                  ) : (
                    <>
                      إرسال الطلب
                      <Icon name="chevLeft" size={14} />
                    </>
                  )}
                </button>

                <p className="mt-4 text-[12px] leading-[1.9] text-muted-foreground">
                  © {new Date().getFullYear()} منصة ضم — نظام التوظيف
                </p>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  )
}
