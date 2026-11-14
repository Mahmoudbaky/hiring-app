import { useState } from "react"
import { Loader2, Plus, Trash2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import {
  useAdmins,
  useCreateAdmin,
  useDeleteAdmin,
  useFreezeAdmin,
} from "@/hooks/useSettings"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ActiveDot } from "@/components/common/status-badge"
import { FormField } from "@/components/common/form-section"
import { PasswordInput } from "@/components/layout/auth-layout"
import type { AdminUser } from "@/types/api"

const EMPTY = { name: "", email: "", password: "" }

export function AdminsPage() {
  const { user: me } = useApp()
  const { data: admins = [], isLoading } = useAdmins()
  const { mutate: freeze, isPending: isFreezing } = useFreezeAdmin()
  const { mutate: deleteAdmin, isPending: isDeleting } = useDeleteAdmin()

  const [search, setSearch] = useState("")
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [formError, setFormError] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null)

  const { mutate: create, isPending: isCreating } = useCreateAdmin(() => {
    setCreateOpen(false)
    setForm(EMPTY)
    setFormError("")
  })

  const openCreate = () => {
    setForm(EMPTY)
    setFormError("")
    setCreateOpen(true)
  }

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return setFormError("الاسم مطلوب")
    if (!form.email.trim()) return setFormError("البريد الإلكتروني مطلوب")
    if (form.password.length < 8)
      return setFormError("كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    create(
      {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      },
      {
        onError: (err) =>
          setFormError(
            err instanceof Error ? err.message : "تعذّر إنشاء المشرف"
          ),
      }
    )
  }

  const q = search.trim().toLowerCase()
  const filtered = admins.filter(
    (a) =>
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q)
  )

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="المشرفون"
        description="إدارة حسابات المشرفين العامين"
        actions={
          <Button onClick={openCreate}>
            <Plus />
            إضافة مشرف
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="border-b border-border/70 px-5 py-[18px]">
          <SearchField
            containerClassName="max-w-[420px]"
            value={search}
            onValueChange={setSearch}
            placeholder="بحث بالاسم أو البريد…"
          />
        </div>

        <Table className="min-w-[760px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>الاسم</TableHead>
              <TableHead>البريد الإلكتروني</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>تاريخ الإنشاء</TableHead>
              <TableHead className="text-end">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="py-14 text-center">
                  <Loader2
                    className="mx-auto size-6 animate-spin text-primary"
                    aria-label="جاري التحميل"
                  />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="py-14 text-center text-muted-foreground"
                >
                  لا يوجد مشرفون
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((a) => {
                const isSelf = a.id === me?.id
                return (
                  <TableRow
                    key={a.id}
                    className="border-t border-b-0 border-border/70"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={a.name} tone="navy" />
                        <span className="text-sm font-extrabold">{a.name}</span>
                        {isSelf && (
                          <Badge
                            tone="brand"
                            className="px-2 py-0.5 text-[11px]"
                          >
                            أنت
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span dir="ltr">{a.email}</span>
                    </TableCell>
                    <TableCell>
                      <ActiveDot active={!a.isFrozen} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(a.createdAt).toLocaleDateString("ar-SA", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </TableCell>
                    <TableCell>
                      {!isSelf && (
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isFreezing}
                            onClick={() =>
                              freeze({ id: a.id, isFrozen: !a.isFrozen })
                            }
                          >
                            {a.isFrozen ? "إلغاء التجميد" : "تجميد الحساب"}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-destructive-foreground"
                            aria-label={`حذف ${a.name}`}
                            onClick={() => setDeleteTarget(a)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </section>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <form
            onSubmit={submitCreate}
            noValidate
            className="flex flex-col gap-5"
          >
            <DialogHeader>
              <DialogTitle>إضافة مشرف</DialogTitle>
              <DialogDescription>
                سيتمكن المشرف من إدارة جميع الشركات والطلبات.
              </DialogDescription>
            </DialogHeader>
            {formError && (
              <p
                role="alert"
                className="tone-rose rounded-xl border px-4 py-2.5 text-[13px] font-bold"
              >
                {formError}
              </p>
            )}
            <FormField label="الاسم الكامل" htmlFor="a-name" required>
              <Input
                id="a-name"
                placeholder="مثال: أحمد محمد"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </FormField>
            <FormField label="البريد الإلكتروني" htmlFor="a-email" required>
              <Input
                id="a-email"
                type="email"
                dir="ltr"
                className="text-end"
                placeholder="admin@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </FormField>
            <FormField label="كلمة المرور" htmlFor="a-password" required>
              <PasswordInput
                id="a-password"
                autoComplete="new-password"
                placeholder="8 أحرف على الأقل"
                className="h-[50px] bg-card text-sm"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
              />
            </FormField>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                إلغاء
              </Button>
              <Button type="submit" disabled={isCreating}>
                {isCreating && <Loader2 className="animate-spin" />}
                {isCreating ? "جاري الإنشاء…" : "إضافة المشرف"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description={
          <>
            هل أنت متأكد من حذف المشرف «{deleteTarget?.name}»؟ لا يمكن التراجع
            عن هذا الإجراء.
          </>
        }
        pending={isDeleting}
        onConfirm={() =>
          deleteTarget &&
          deleteAdmin(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null),
          })
        }
      />
    </div>
  )
}
