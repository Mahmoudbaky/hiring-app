import { useMemo, useState } from "react"
import {
  Building2,
  Check,
  ChevronDown,
  Loader2,
  Plus,
  Settings2,
  Trash2,
  X,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useApp } from "@/context/AppContext"
import {
  useCreateDepartment,
  useCreateGeneralSpecialty,
  useCreateJobTitle,
  useCreateProfessionalGrade,
  useCreateQualificationType,
  useDeleteDepartment,
  useDeleteJobTitle,
  useDeleteQualificationType,
  useDepartmentsSettings,
  useGeneralSpecialtiesSettings,
  useJobTitlesSettings,
  useProfessionalGradesSettings,
  useQualificationTypesSettings,
  useToggleGeneralSpecialty,
  useToggleJobTitle,
  useToggleProfessionalGrade,
  useToggleQualificationType,
  useUpdateDepartment,
} from "@/hooks/useSettings"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { PageHeader } from "@/components/common/page-header"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { FormField } from "@/components/common/form-section"

/* ── Shared: name-only "add" dialog ───────────────────────────────── */
interface AddNameDialogProps {
  open: boolean
  onClose: () => void
  title: string
  label: string
  placeholder: string
  onSubmit: (name: string) => void
  isPending: boolean
  extra?: React.ReactNode
}

/** Lives inside DialogContent, so its state resets each time the dialog closes. */
function AddNameForm({
  onClose,
  title,
  label,
  placeholder,
  onSubmit,
  isPending,
  extra,
}: Omit<AddNameDialogProps, "open">) {
  const [name, setName] = useState("")
  const [error, setError] = useState("")

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError(`${label} مطلوب`)
    onSubmit(name.trim())
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <FormField label={label} htmlFor="add-name" required error={error}>
        <Input
          id="add-name"
          placeholder={placeholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
          aria-invalid={!!error || undefined}
        />
      </FormField>
      {extra}
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          إلغاء
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? "جاري الإضافة…" : "إضافة"}
        </Button>
      </DialogFooter>
    </form>
  )
}

function AddNameDialog({ open, ...props }: AddNameDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && props.onClose()}>
      <DialogContent>
        <AddNameForm {...props} />
      </DialogContent>
    </Dialog>
  )
}

function SectionCard({
  title,
  description,
  action,
  children,
}: {
  title: string
  description: string
  action: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <p className="text-[13.5px] text-muted-foreground">{description}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

/* ── Flat toggle list (job titles / qualification types) ──────────── */
interface ListItem {
  id: string
  label: string
  isActive: boolean
}

function ToggleListTab({
  title,
  description,
  data,
  isLoading,
  emptyMsg,
  addLabel,
  addTitle,
  addFieldLabel,
  addPlaceholder,
  onCreate,
  onToggle,
  onDelete,
  isCreating,
  isDeleting,
}: {
  title: string
  description: string
  data: ListItem[]
  isLoading: boolean
  emptyMsg: string
  addLabel: string
  addTitle: string
  addFieldLabel: string
  addPlaceholder: string
  onCreate: (name: string, done: () => void) => void
  onToggle: (id: string, isActive: boolean) => void
  onDelete: (id: string, done: () => void) => void
  isCreating: boolean
  isDeleting: boolean
}) {
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<ListItem | null>(null)

  return (
    <SectionCard
      title={title}
      description={description}
      action={
        <Button onClick={() => setOpen(true)}>
          <Plus />
          {addLabel}
        </Button>
      }
    >
      {isLoading ? (
        <div className="grid [grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-2.5">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-[60px] rounded-2xl" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {emptyMsg}
        </p>
      ) : (
        <ul className="grid [grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-2.5">
          {data.map((item) => (
            <li
              key={item.id}
              className="flex min-h-[60px] items-center gap-3 rounded-2xl border border-border py-2 ps-[18px] pe-2"
            >
              <span
                className={cn(
                  "flex-1 text-[14.5px] font-bold",
                  !item.isActive && "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
              <Switch
                checked={item.isActive}
                onCheckedChange={(v) => onToggle(item.id, v)}
                aria-label={`${item.isActive ? "تعطيل" : "تفعيل"} ${item.label}`}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`حذف ${item.label}`}
                className="text-muted-foreground hover:text-destructive-foreground"
                onClick={() => setDeleting(item)}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <AddNameDialog
        open={open}
        onClose={() => setOpen(false)}
        title={addTitle}
        label={addFieldLabel}
        placeholder={addPlaceholder}
        onSubmit={(name) => onCreate(name, () => setOpen(false))}
        isPending={isCreating}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        description={
          <>
            هل أنت متأكد من حذف «{deleting?.label}»؟ لا يمكن التراجع عن هذا
            الإجراء.
          </>
        }
        pending={isDeleting}
        onConfirm={() =>
          deleting && onDelete(deleting.id, () => setDeleting(null))
        }
      />
    </SectionCard>
  )
}

function JobTitlesTab() {
  const { data = [], isLoading } = useJobTitlesSettings()
  const create = useCreateJobTitle()
  const toggle = useToggleJobTitle()
  const remove = useDeleteJobTitle()
  return (
    <ToggleListTab
      title="المسميات الوظيفية"
      description="المسميات الوظيفية المتاحة عند إنشاء الوظائف"
      data={data.map((t) => ({
        id: t.id,
        label: t.title,
        isActive: t.isActive,
      }))}
      isLoading={isLoading}
      emptyMsg="لا توجد مسميات وظيفية بعد"
      addLabel="إضافة مسمى"
      addTitle="إضافة مسمى وظيفي"
      addFieldLabel="المسمى الوظيفي"
      addPlaceholder="مثال: مهندس برمجيات"
      onCreate={(title, done) => create.mutate({ title }, { onSuccess: done })}
      onToggle={(id, isActive) => toggle.mutate({ id, isActive })}
      onDelete={(id, done) => remove.mutate(id, { onSuccess: done })}
      isCreating={create.isPending}
      isDeleting={remove.isPending}
    />
  )
}

function QualificationTypesTab() {
  const { data = [], isLoading } = useQualificationTypesSettings()
  const create = useCreateQualificationType()
  const toggle = useToggleQualificationType()
  const remove = useDeleteQualificationType()
  return (
    <ToggleListTab
      title="أنواع المؤهلات"
      description="أنواع المؤهلات الأكاديمية المتاحة في نماذج التقديم"
      data={data.map((t) => ({
        id: t.id,
        label: t.name,
        isActive: t.isActive,
      }))}
      isLoading={isLoading}
      emptyMsg="لا توجد أنواع مؤهلات بعد"
      addLabel="إضافة نوع"
      addTitle="إضافة نوع مؤهل"
      addFieldLabel="اسم نوع المؤهل"
      addPlaceholder="مثال: بكالوريوس"
      onCreate={(name, done) => create.mutate({ name }, { onSuccess: done })}
      onToggle={(id, isActive) => toggle.mutate({ id, isActive })}
      onDelete={(id, done) => remove.mutate(id, { onSuccess: done })}
      isCreating={create.isPending}
      isDeleting={remove.isPending}
    />
  )
}

/* ── Departments ──────────────────────────────────────────────────── */
function Chip({
  label,
  isActive,
  onToggle,
}: {
  label: string
  isActive: boolean
  onToggle: () => void
}) {
  return (
    <span
      className={cn(
        "flex h-[34px] items-center gap-1 rounded-full ps-3 pe-1.5 text-[13px] font-bold",
        isActive
          ? "bg-muted"
          : "border border-dashed border-border bg-transparent text-muted-foreground"
      )}
    >
      {label}
      <button
        type="button"
        onClick={onToggle}
        aria-label={`${isActive ? "تعطيل" : "تفعيل"} ${label}`}
        title={isActive ? "تعطيل" : "تفعيل"}
        className="flex size-[26px] items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-card hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        {isActive ? <X className="size-3.5" /> : <Check className="size-3.5" />}
      </button>
    </span>
  )
}

function ChipGroup({
  title,
  addLabel,
  onAdd,
  empty,
  children,
}: {
  title: string
  addLabel: string
  onAdd: () => void
  empty: string
  children: React.ReactNode[]
}) {
  return (
    <div className="flex flex-[1_1_280px] flex-col gap-3 rounded-2xl bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-extrabold">{title}</span>
        <Button
          variant="outline"
          size="sm"
          className="text-brand-soft-foreground"
          onClick={onAdd}
        >
          <Plus />
          {addLabel}
        </Button>
      </div>
      <div className="flex min-h-[34px] flex-wrap gap-1.5">
        {children.length ? (
          children
        ) : (
          <span className="text-[12.5px] text-muted-foreground">{empty}</span>
        )}
      </div>
    </div>
  )
}

function DepartmentsTab() {
  const { data: departments = [], isLoading } = useDepartmentsSettings()
  const { data: allGrades = [] } = useProfessionalGradesSettings()
  const { data: allSpecialties = [] } = useGeneralSpecialtiesSettings()

  const [openId, setOpenId] = useState<string | null>(null)
  const [addDeptOpen, setAddDeptOpen] = useState(false)
  const [newDeptExtra, setNewDeptExtra] = useState(false)
  const [addGradeFor, setAddGradeFor] = useState<string | null>(null)
  const [addSpecialtyFor, setAddSpecialtyFor] = useState<string | null>(null)
  const [deleteDept, setDeleteDept] = useState<{
    id: string
    name: string
  } | null>(null)

  const { mutate: createDept, isPending: isDeptPending } = useCreateDepartment(
    () => {
      setAddDeptOpen(false)
      setNewDeptExtra(false)
    }
  )
  const { mutate: updateDept } = useUpdateDepartment()
  const { mutate: removeDept, isPending: isRemoving } = useDeleteDepartment()
  const { mutate: createGrade, isPending: isGradePending } =
    useCreateProfessionalGrade(() => setAddGradeFor(null))
  const { mutate: toggleGrade } = useToggleProfessionalGrade()
  const { mutate: createSpecialty, isPending: isSpecialtyPending } =
    useCreateGeneralSpecialty(() => setAddSpecialtyFor(null))
  const { mutate: toggleSpecialty } = useToggleGeneralSpecialty()

  const byDept = <T extends { departmentId: string }>(list: T[]) => {
    const map: Record<string, T[]> = {}
    for (const x of list) (map[x.departmentId] ??= []).push(x)
    return map
  }
  const gradesByDept = useMemo(() => byDept(allGrades), [allGrades])
  const specialtiesByDept = useMemo(
    () => byDept(allSpecialties),
    [allSpecialties]
  )

  return (
    <SectionCard
      title="الأقسام والتخصصات"
      description="الأقسام مع الدرجات الوظيفية والتخصصات العامة المرتبطة بها"
      action={
        <Button onClick={() => setAddDeptOpen(true)}>
          <Plus />
          إضافة قسم
        </Button>
      }
    >
      {isLoading ? (
        Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-[20px]" />
        ))
      ) : departments.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center text-muted-foreground">
          <Building2 className="size-9 opacity-40" aria-hidden="true" />
          <p className="text-sm">لا توجد أقسام بعد — ابدأ بإضافة قسم</p>
        </div>
      ) : (
        departments.map((dept) => {
          const open = openId === dept.id
          const grades = gradesByDept[dept.id] ?? []
          const specialties = specialtiesByDept[dept.id] ?? []
          return (
            <Collapsible
              key={dept.id}
              open={open}
              onOpenChange={(o) => setOpenId(o ? dept.id : null)}
              className={cn(
                "overflow-hidden rounded-[20px] border transition-colors",
                open
                  ? "border-brand-dashed/70 bg-surface"
                  : "border-border bg-card"
              )}
            >
              <div className="flex min-h-16 items-center gap-3 py-3 ps-[18px] pe-3">
                <CollapsibleTrigger className="flex flex-1 items-center gap-3.5 rounded-xl text-start outline-none focus-visible:ring-3 focus-visible:ring-ring">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground">
                    <Settings2 className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="text-[15.5px] font-extrabold">
                      {dept.name}
                    </span>
                    <span className="text-[12.5px] text-muted-foreground">
                      {grades.length} درجة · {specialties.length} تخصص
                    </span>
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-[18px] shrink-0 text-muted-foreground transition-transform",
                      open && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </CollapsibleTrigger>
              </div>
              <CollapsibleContent>
                <div className="flex flex-wrap gap-3.5 px-[18px] pt-1 pb-[18px]">
                  <label className="flex flex-[1_1_100%] items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3">
                    <span className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold">تخصصات إضافية</span>
                      <span className="text-xs text-muted-foreground">
                        إظهار الدرجة والتخصص في نموذج التقديم لهذا القسم
                      </span>
                    </span>
                    <Switch
                      checked={dept.hasExtraSpecialties}
                      onCheckedChange={(v) =>
                        updateDept({ id: dept.id, hasExtraSpecialties: v })
                      }
                    />
                  </label>
                  <ChipGroup
                    title="الدرجات الوظيفية"
                    addLabel="إضافة درجة"
                    empty="لا توجد درجات بعد"
                    onAdd={() => setAddGradeFor(dept.id)}
                  >
                    {grades.map((g) => (
                      <Chip
                        key={g.id}
                        label={g.name}
                        isActive={g.isActive}
                        onToggle={() =>
                          toggleGrade({ id: g.id, isActive: !g.isActive })
                        }
                      />
                    ))}
                  </ChipGroup>
                  <ChipGroup
                    title="التخصصات العامة"
                    addLabel="إضافة تخصص"
                    empty="لا توجد تخصصات بعد"
                    onAdd={() => setAddSpecialtyFor(dept.id)}
                  >
                    {specialties.map((s) => (
                      <Chip
                        key={s.id}
                        label={s.name}
                        isActive={s.isActive}
                        onToggle={() =>
                          toggleSpecialty({ id: s.id, isActive: !s.isActive })
                        }
                      />
                    ))}
                  </ChipGroup>
                  <Button
                    variant="ghost"
                    className="basis-full justify-start px-1 text-destructive-foreground hover:bg-transparent hover:underline sm:basis-auto"
                    onClick={() =>
                      setDeleteDept({ id: dept.id, name: dept.name })
                    }
                  >
                    <Trash2 />
                    حذف القسم
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )
        })
      )}

      <AddNameDialog
        open={addDeptOpen}
        onClose={() => {
          setAddDeptOpen(false)
          setNewDeptExtra(false)
        }}
        title="إضافة قسم"
        label="اسم القسم"
        placeholder="مثال: الموارد البشرية"
        onSubmit={(name) =>
          createDept({ name, hasExtraSpecialties: newDeptExtra })
        }
        isPending={isDeptPending}
        extra={
          <label className="flex items-center justify-between rounded-2xl border border-border px-4 py-3">
            <span className="text-sm font-bold">تخصصات إضافية</span>
            <Switch checked={newDeptExtra} onCheckedChange={setNewDeptExtra} />
          </label>
        }
      />
      <AddNameDialog
        open={addGradeFor !== null}
        onClose={() => setAddGradeFor(null)}
        title="إضافة درجة وظيفية"
        label="اسم الدرجة الوظيفية"
        placeholder="مثال: مدير أول"
        onSubmit={(name) =>
          addGradeFor && createGrade({ name, departmentId: addGradeFor })
        }
        isPending={isGradePending}
      />
      <AddNameDialog
        open={addSpecialtyFor !== null}
        onClose={() => setAddSpecialtyFor(null)}
        title="إضافة تخصص عام"
        label="اسم التخصص"
        placeholder="مثال: هندسة البرمجيات"
        onSubmit={(name) =>
          addSpecialtyFor &&
          createSpecialty({ name, departmentId: addSpecialtyFor })
        }
        isPending={isSpecialtyPending}
      />
      <ConfirmDialog
        open={!!deleteDept}
        onOpenChange={(o) => !o && setDeleteDept(null)}
        description={
          <>
            هل أنت متأكد من حذف القسم «{deleteDept?.name}» مع درجاته وتخصصاته؟
            لا يمكن التراجع عن هذا الإجراء.
          </>
        }
        pending={isRemoving}
        onConfirm={() =>
          deleteDept &&
          removeDept(deleteDept.id, { onSuccess: () => setDeleteDept(null) })
        }
      />
    </SectionCard>
  )
}

/* ── Page ─────────────────────────────────────────────────────────── */
const TABS = [
  { value: "job-titles", label: "المسميات الوظيفية", Content: JobTitlesTab },
  {
    value: "qual-types",
    label: "أنواع المؤهلات",
    Content: QualificationTypesTab,
  },
  { value: "departments", label: "الأقسام والتخصصات", Content: DepartmentsTab },
]

export function SettingsPage() {
  const { user } = useApp()
  const isSuperAdmin = user?.role === "super_admin"

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="الإعدادات"
        description="إدارة المسميات الوظيفية وأنواع المؤهلات والأقسام والدرجات والتخصصات"
      />

      {isSuperAdmin ? (
        <Tabs
          defaultValue="job-titles"
          dir="rtl"
          className="flex flex-col gap-6"
        >
          <TabsList className="h-auto max-w-full gap-1 self-start overflow-x-auto rounded-full border border-border bg-card p-[5px] group-data-horizontal/tabs:h-auto">
            {TABS.map((t) => (
              <TabsTrigger
                key={t.value}
                value={t.value}
                className="h-11 flex-none rounded-full px-5 text-sm font-bold text-muted-foreground data-[state=active]:bg-ink data-[state=active]:text-ink-foreground data-active:bg-ink data-active:text-ink-foreground data-active:shadow-none"
              >
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {TABS.map(({ value, Content }) => (
            <TabsContent key={value} value={value}>
              <Content />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <section className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <Settings2 className="size-6" aria-hidden="true" />
          </span>
          <p className="text-lg font-extrabold">لا توجد إعدادات متاحة لحسابك</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            يدير المشرف العام المسميات الوظيفية والأقسام والمؤهلات للمنصة.
          </p>
        </section>
      )}
    </div>
  )
}
