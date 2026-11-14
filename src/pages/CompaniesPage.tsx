import { useState } from "react"
import { Check, Copy, Loader2, Plus } from "lucide-react"
import {
  useCompanies,
  useCreateCompany,
  useFreezeCompany,
} from "@/hooks/useSettings"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/components/ui/phone-input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { PageHeader } from "@/components/common/page-header"
import { SearchField } from "@/components/common/search-field"
import { FieldGrid, FormField } from "@/components/common/form-section"

const EMPTY = {
  companyName: "",
  companyRecord: "",
  managerName: "",
  phoneNumber: "",
  address: "",
}

function CodeChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[10px] bg-brand-soft py-1 ps-2.5 pe-1 text-brand-soft-foreground">
      <span dir="ltr" className="font-mono text-[12.5px] font-bold">
        {code}
      </span>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "تم النسخ" : `نسخ الكود ${code}`}
        className="flex size-6 items-center justify-center rounded-md outline-none hover:bg-card/60 focus-visible:ring-2 focus-visible:ring-ring"
      >
        {copied ? (
          <Check className="size-3.5" />
        ) : (
          <Copy className="size-3.5" />
        )}
      </button>
    </span>
  )
}

export function CompaniesPage() {
  const { data: companies = [], isLoading } = useCompanies()
  const { mutate: freeze, isPending: isFreezing } = useFreezeCompany()
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState("")
  const { mutate: create, isPending } = useCreateCompany(() => {
    setOpen(false)
    setForm(EMPTY)
    setError("")
  })

  const openDialog = () => {
    setForm(EMPTY)
    setError("")
    setOpen(true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.companyName.trim()) return setError("اسم الشركة مطلوب")
    create({
      companyName: form.companyName.trim(),
      companyRecord: form.companyRecord || undefined,
      managerName: form.managerName || undefined,
      phoneNumber: form.phoneNumber || undefined,
      address: form.address || undefined,
    })
  }

  const set =
    (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }))

  const q = search.trim().toLowerCase()
  const filtered = companies.filter(
    (c) =>
      !q ||
      c.companyName.toLowerCase().includes(q) ||
      c.uniqueCode.toLowerCase().includes(q) ||
      (c.managerName ?? "").toLowerCase().includes(q) ||
      (c.phoneNumber ?? "").toLowerCase().includes(q)
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="الشركات"
        description="إدارة شركات التوظيف المسجّلة في المنصة"
        actions={
          <Button onClick={openDialog}>
            <Plus />
            إنشاء شركة
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border/70 px-5 py-[18px]">
          <SearchField
            containerClassName="max-w-[520px]"
            value={search}
            onValueChange={setSearch}
            placeholder="بحث باسم الشركة أو الكود أو المدير أو الهاتف…"
          />
        </div>

        <Table className="min-w-[860px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>اسم الشركة</TableHead>
              <TableHead>الكود الفريد</TableHead>
              <TableHead>المدير</TableHead>
              <TableHead>الهاتف</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead className="text-end">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="py-14 text-center">
                  <Loader2
                    className="mx-auto size-6 animate-spin text-primary"
                    aria-label="جاري التحميل"
                  />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={6}
                  className="py-14 text-center text-muted-foreground"
                >
                  لا توجد شركات
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((c) => (
                <TableRow
                  key={c.id}
                  className="border-t border-b-0 border-border/70"
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar name={c.companyName} chars={2} size={42} />
                      <span className="text-sm font-extrabold">
                        {c.companyName}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <CodeChip code={c.uniqueCode} />
                  </TableCell>
                  <TableCell>{c.managerName ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    <span dir="ltr">{c.phoneNumber ?? "—"}</span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={c.isActive ? "emerald" : "neutral"}
                      className="border-transparent"
                    >
                      {c.isActive ? "نشطة" : "غير نشطة"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={isFreezing}
                        className={
                          c.isActive
                            ? "text-destructive-foreground"
                            : "text-[oklch(0.4_0.11_155)] dark:text-[oklch(0.8_0.12_155)]"
                        }
                        onClick={() =>
                          freeze({ id: c.id, isActive: !c.isActive })
                        }
                      >
                        {c.isActive ? "تجميد الشركة" : "تفعيل الشركة"}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl">
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <DialogHeader>
              <DialogTitle>إنشاء شركة</DialogTitle>
              <DialogDescription>
                سيتم إنشاء كود فريد للشركة تلقائياً.
              </DialogDescription>
            </DialogHeader>
            {error && (
              <p
                role="alert"
                className="tone-rose rounded-xl border px-4 py-2.5 text-[13px] font-bold"
              >
                {error}
              </p>
            )}
            <FieldGrid min={220}>
              <FormField label="اسم الشركة" htmlFor="c-name" required full>
                <Input
                  id="c-name"
                  placeholder="مثال: شركة الأفق للتقنية"
                  value={form.companyName}
                  onChange={set("companyName")}
                />
              </FormField>
              <FormField label="رقم الترخيص" htmlFor="c-record">
                <Input
                  id="c-record"
                  dir="ltr"
                  className="text-end"
                  value={form.companyRecord}
                  onChange={set("companyRecord")}
                />
              </FormField>
              <FormField label="اسم المدير المسؤول" htmlFor="c-manager">
                <Input
                  id="c-manager"
                  placeholder="الاسم الكامل"
                  value={form.managerName}
                  onChange={set("managerName")}
                />
              </FormField>
              <FormField label="رقم الهاتف">
                <PhoneInput
                  value={form.phoneNumber}
                  onChange={(v) => setForm((f) => ({ ...f, phoneNumber: v }))}
                />
              </FormField>
              <FormField label="العنوان" htmlFor="c-address">
                <Input
                  id="c-address"
                  placeholder="المدينة، الحي"
                  value={form.address}
                  onChange={set("address")}
                />
              </FormField>
            </FieldGrid>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                إلغاء
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="animate-spin" />}
                {isPending ? "جاري الإنشاء…" : "إنشاء الشركة"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
