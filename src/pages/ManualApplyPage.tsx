import { Link, useNavigate } from "react-router-dom"
import { useForm, useWatch } from "react-hook-form"
import { useQueryClient } from "@tanstack/react-query"
import { zodResolver } from "@hookform/resolvers/zod"
import { Info, Loader2, Send } from "lucide-react"
import { useApp } from "@/context/AppContext"
import { useSubmitApplication } from "@/hooks/useCareers"
import { REQUESTS_QUERY_KEY } from "@/hooks/useRequests"
import { useCompanies } from "@/hooks/useSettings"
import { useToast } from "@/components/ui/toast"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { PageHeader } from "@/components/common/page-header"
import { FieldGrid, FormSection } from "@/components/common/form-section"
import { OptionSelect } from "@/components/common/option-select"
import { CvUpload } from "@/components/cv-upload"
import {
  AdditionalInfoField,
  JobFields,
  PersonalFields,
} from "@/features/requests/application-fields"
import {
  applicationDefaults,
  applicationSchema,
  toApplicationBody,
  type ApplicationValues,
} from "@/features/requests/application-schema"

export function ManualApplyPage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useApp()
  const isSuperAdmin = user?.role === "super_admin"
  const { data: companies = [] } = useCompanies()
  const submission = useSubmitApplication()
  const queryClient = useQueryClient()

  const form = useForm<ApplicationValues>({
    resolver: zodResolver(applicationSchema),
    // Company users always submit under their own code; admins pick a company.
    defaultValues: applicationDefaults(
      isSuperAdmin ? "" : (user?.uniqueCode ?? "")
    ),
  })
  const code = useWatch({ control: form.control, name: "hiringCompanyCode" })

  const onSubmit = (values: ApplicationValues) => {
    submission.mutate(toApplicationBody(values), {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: REQUESTS_QUERY_KEY })
        toast({ title: "تم إضافة الطلب بنجاح", tone: "success" })
        navigate("/incoming")
      },
      onError: () => toast({ title: "فشل إضافة الطلب", tone: "error" }),
    })
  }

  const submitError = submission.error
    ? ((submission.error as { response?: { data?: { message?: string } } })
        .response?.data?.message ??
      (submission.error instanceof Error
        ? submission.error.message
        : "حدث خطأ غير متوقع"))
    : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="إضافة طلب يدوي"
        description="تقديم طلب توظيف نيابةً عن المتقدم"
      />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className="flex w-full flex-col gap-4"
        >
          <FormSection
            step={1}
            title="معلومات الطلب"
            description="حدد الشركة التي سيتم تقديم الطلب نيابة عنها"
            className="rounded-2xl sm:p-[26px]"
          >
            <FieldGrid min={260}>
              {isSuperAdmin ? (
                <FormField
                  control={form.control}
                  name="hiringCompanyCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>الشركة</FormLabel>
                      <FormControl>
                        <OptionSelect
                          value={field.value}
                          onValueChange={field.onChange}
                          placeholder="اختر الشركة"
                          options={companies.map((c) => ({
                            value: c.uniqueCode,
                            label: c.companyName,
                          }))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : (
                <div className="flex flex-col gap-2">
                  <span className="text-[13.5px] font-bold">الشركة</span>
                  <Input
                    value={user?.companyName ?? ""}
                    readOnly
                    aria-label="الشركة"
                  />
                </div>
              )}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="company-code"
                  className="text-[13.5px] font-bold"
                >
                  كود الشركة
                </label>
                <Input
                  id="company-code"
                  dir="ltr"
                  readOnly
                  value={code}
                  placeholder="AG-2024-001234"
                  className="text-end font-mono"
                />
              </div>
            </FieldGrid>
          </FormSection>

          <FormSection
            step={2}
            title="البيانات الشخصية"
            description="معلومات أساسية للتواصل"
            className="rounded-2xl sm:p-[26px]"
          >
            <PersonalFields form={form} />
          </FormSection>

          <FormSection
            step={3}
            title="بيانات الوظيفة المطلوبة"
            description="حدد القطاع والدرجة والتخصص بدقة"
            className="rounded-2xl sm:p-[26px]"
          >
            <JobFields form={form} />
          </FormSection>

          <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:p-[26px]">
            <div className="flex flex-1 flex-col">
              <AdditionalInfoField
                form={form}
                label="معلومات إضافية"
                placeholder="أي معلومات إضافية تود إضافتها..."
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <span className="text-[13.5px] font-bold">السيرة الذاتية</span>
              <FormField
                control={form.control}
                name="cvUrl"
                render={({ field }) => (
                  <FormItem>
                    <CvUpload
                      size="compact"
                      value={field.value}
                      onChange={field.onChange}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </section>

          {submitError && (
            <p
              role="alert"
              className="tone-rose flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
            >
              <Info className="size-4 shrink-0" aria-hidden="true" />
              {submitError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-1 pb-6">
            <Button asChild variant="outline" size="lg">
              <Link to="/incoming">إلغاء</Link>
            </Button>
            <Button type="submit" size="lg" disabled={submission.isPending}>
              {submission.isPending ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Send />
              )}
              {submission.isPending ? "جاري الإضافة…" : "إضافة الطلب"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
