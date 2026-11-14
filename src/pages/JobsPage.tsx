import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Briefcase, Info, Loader2, Plus, Send } from "lucide-react"
import { useCreateJob, useJobTitles, useJobs } from "@/hooks/useJobs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { PageHeader } from "@/components/common/page-header"
import { FieldGrid, Segmented } from "@/components/common/form-section"
import { OptionSelect } from "@/components/common/option-select"
import { DateField } from "@/components/common/date-field"
import { relativeTime } from "@/features/requests/utils"
import type { JobAd } from "@/types/api"

const schema = z.object({
  adTitle: z.string().trim().min(1, "عنوان الوظيفة مطلوب"),
  jobTitleId: z.string().optional(),
  adType: z.enum(["remote", "on_site", "hybrid"]),
  salaryFrom: z.string().optional(),
  salaryTo: z.string().optional(),
  description: z.string().optional(),
  isPublished: z.boolean(),
  deadline: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

const AD_TYPES: { value: JobAd["adType"]; label: string }[] = [
  { value: "on_site", label: "حضوري" },
  { value: "remote", label: "عن بعد" },
  { value: "hybrid", label: "هجين" },
]
const AD_TYPE_LABEL = Object.fromEntries(
  AD_TYPES.map((t) => [t.value, t.label])
) as Record<JobAd["adType"], string>

const DEFAULTS: FormValues = {
  adTitle: "",
  jobTitleId: "",
  adType: "on_site",
  salaryFrom: "",
  salaryTo: "",
  description: "",
  isPublished: true,
  deadline: "",
}

function formatSalary(from: number | null, to: number | null): string {
  if (from && to)
    return `${from.toLocaleString("ar-SA")} – ${to.toLocaleString("ar-SA")} ر.س`
  if (from) return `من ${from.toLocaleString("ar-SA")} ر.س`
  return "حسب الاتفاق"
}

function AddJobDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const { data: jobTitles = [] } = useJobTitles()
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  })
  const close = () => {
    form.reset(DEFAULTS)
    onClose()
  }
  const { mutate: createJob, isPending, error } = useCreateJob(close)
  const isPublished = useWatch({ control: form.control, name: "isPublished" })

  const onSubmit = (v: FormValues) =>
    createJob({
      adTitle: v.adTitle,
      adType: v.adType,
      jobTitleId: v.jobTitleId || null,
      salaryFrom: v.salaryFrom ? Number(v.salaryFrom) : undefined,
      salaryTo: v.salaryTo ? Number(v.salaryTo) : undefined,
      description: v.description || undefined,
      isPublished: v.isPublished,
      deadline: v.deadline || null,
    })

  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()}>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-2xl">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="flex flex-col gap-5"
          >
            <DialogHeader>
              <DialogTitle>إضافة وظيفة شاغرة</DialogTitle>
              <DialogDescription>
                قم بتعبئة تفاصيل الوظيفة لنشرها في بوابة التوظيف
              </DialogDescription>
            </DialogHeader>

            <FieldGrid min={240}>
              <FormField
                control={form.control}
                name="adTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>عنوان الوظيفة</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="مثال: مطور Laravel محترف"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobTitleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>المسمى الوظيفي</FormLabel>
                    <FormControl>
                      <OptionSelect
                        value={field.value}
                        onValueChange={field.onChange}
                        placeholder="اختر مسمى (اختياري)"
                        options={jobTitles.map((t) => ({
                          value: t.id,
                          label: t.title,
                        }))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="adType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>نوع العمل</FormLabel>
                    <Segmented
                      label="نوع العمل"
                      value={field.value}
                      onChange={field.onChange}
                      options={AD_TYPES}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex flex-col gap-2">
                <span className="text-[13.5px] font-bold">
                  النطاق السعري (شهرياً)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["salaryFrom", "salaryTo"] as const).map((name) => (
                    <FormField
                      key={name}
                      control={form.control}
                      name={name}
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Input
                              type="number"
                              inputMode="numeric"
                              min={0}
                              dir="ltr"
                              className="text-end"
                              placeholder={name === "salaryFrom" ? "من" : "إلى"}
                              aria-label={
                                name === "salaryFrom"
                                  ? "الراتب من"
                                  : "الراتب إلى"
                              }
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>
            </FieldGrid>

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>وصف الوظيفة والمتطلبات</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={5}
                      placeholder="اكتب تفاصيل الوظيفة هنا…"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deadline"
              render={({ field }) => (
                <FormItem className="sm:max-w-xs">
                  <FormLabel>آخر موعد للتقديم</FormLabel>
                  <FormControl>
                    <DateField
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="اختر التاريخ"
                      fromYear={new Date().getFullYear()}
                      future
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isPublished"
              render={({ field }) => (
                <FormItem>
                  <label className="tone-sky flex items-center justify-between gap-3 rounded-2xl border px-4 py-3">
                    <span className="flex items-center gap-2 text-[13.5px] font-bold">
                      <Info className="size-4 shrink-0" aria-hidden="true" />
                      نشر الوظيفة فوراً في بوابة التوظيف
                    </span>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </label>
                </FormItem>
              )}
            />

            {error && (
              <p
                role="alert"
                className="tone-rose flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[13px] font-bold"
              >
                <Info className="size-4 shrink-0" aria-hidden="true" />
                {error instanceof Error
                  ? error.message
                  : "حدث خطأ غير متوقع، يرجى المحاولة مجدداً."}
              </p>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={close}>
                إلغاء
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin" /> : <Send />}
                {isPending
                  ? "جاري الحفظ…"
                  : isPublished
                    ? "نشر الوظيفة الآن"
                    : "حفظ كمسودة"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export function JobsPage() {
  const [addOpen, setAddOpen] = useState(false)
  const { data: jobs = [], isLoading } = useJobs()

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="الوظائف المتاحة"
        description="إدارة الوظائف المنشورة في بوابة التوظيف"
        actions={
          <Button onClick={() => setAddOpen(true)}>
            <Plus />
            إضافة وظيفة شاغرة
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-20 text-center">
          <span className="flex size-16 items-center justify-center rounded-[20px] bg-muted text-muted-foreground">
            <Briefcase className="size-7" aria-hidden="true" />
          </span>
          <p className="text-lg font-extrabold">لا توجد وظائف بعد</p>
          <p className="text-sm text-muted-foreground">
            أضف أول وظيفة شاغرة لتظهر في بوابة التوظيف.
          </p>
          <Button className="mt-2" onClick={() => setAddOpen(true)}>
            <Plus />
            إضافة وظيفة شاغرة
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {jobs.map((j) => (
            <li
              key={j.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-soft text-brand-soft-foreground">
                    <Briefcase className="size-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h2 className="text-base font-extrabold">{j.adTitle}</h2>
                    <span className="text-[13px] text-muted-foreground">
                      {AD_TYPE_LABEL[j.adType]}
                    </span>
                  </div>
                </div>
                <Badge tone={j.isPublished ? "emerald" : "neutral"}>
                  {j.isPublished ? "منشورة" : "مسودة"}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge shape="tag">
                  {formatSalary(j.salaryFrom, j.salaryTo)}
                </Badge>
                {j.deadline && (
                  <Badge tone="amber" shape="tag">
                    ينتهي {new Date(j.deadline).toLocaleDateString("ar-SA")}
                  </Badge>
                )}
              </div>
              {j.description && (
                <p className="line-clamp-2 text-[13.5px] leading-relaxed text-muted-foreground">
                  {j.description}
                </p>
              )}
              <span className="mt-auto border-t border-border/70 pt-3 text-[12.5px] text-muted-foreground">
                أُضيفت {relativeTime(j.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <AddJobDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
