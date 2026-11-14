import { useState } from "react"
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  MoreHorizontal,
  Plus,
  Trash2,
} from "lucide-react"
import { useApp } from "@/context/AppContext"
import {
  useCompanies,
  useCreateUser,
  useDeleteUser,
  useFreezeUser,
  useUsers,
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
import { OptionSelect } from "@/components/common/option-select"
import { TablePagination } from "@/components/common/table-pagination"
import { ConfirmDialog } from "@/components/common/confirm-dialog"
import { ActiveDot } from "@/components/common/status-badge"
import { FormField } from "@/components/common/form-section"
import { PasswordInput } from "@/components/layout/auth-layout"
import type { CompanyUser } from "@/types/api"

const ROLE = {
  super_admin: { label: "مشرف عام", tone: "ink" },
  client_company_user: { label: "شركة باحثة", tone: "emerald" },
  company_user: { label: "جهة توظيف", tone: "brand" },
} as const

const roleMeta = (role?: CompanyUser["role"]) => ROLE[role ?? "company_user"]

const PAGE_SIZES = ["5", "10", "20", "50"].map((v) => ({ value: v, label: v }))

export function UsersPage() {
  const { user: me } = useApp()
  const isSuperAdmin = me?.role === "super_admin"

  const { data: users = [], isLoading } = useUsers()
  const { data: companies = [] } = useCompanies()
  const { mutate: freeze, isPending: isFreezing } = useFreezeUser()
  const { mutate: deleteUser, isPending: isDeleting } = useDeleteUser()

  const [search, setSearch] = useState("")
  const [companyFilter, setCompanyFilter] = useState("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const emptyForm = {
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    hiringCompanyId: isSuperAdmin ? "" : (me?.hiringCompanyId ?? ""),
  }
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formError, setFormError] = useState("")
  const { mutate: create, isPending: isCreating } = useCreateUser(() => {
    setCreateOpen(false)
    setForm(emptyForm)
    setFormError("")
  })

  const [detailUser, setDetailUser] = useState<CompanyUser | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CompanyUser | null>(null)

  const openCreate = () => {
    setForm(emptyForm)
    setFormError("")
    setCreateOpen(true)
  }

  const submitCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return setFormError("الاسم مطلوب")
    if (!form.email.trim()) return setFormError("البريد الإلكتروني مطلوب")
    if (form.password.length < 8)
      return setFormError("كلمة المرور يجب أن تكون 8 أحرف على الأقل")
    create({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      phoneNumber: form.phoneNumber || undefined,
      hiringCompanyId: form.hiringCompanyId || undefined,
    })
  }

  // Table filter covers hiring + client companies present in the cross-portal list
  const companyFilterOptions = Array.from(
    new Map(
      users
        .map((u) => [u.companyId ?? u.hiringCompanyId, u.companyName] as const)
        .filter(([id]) => !!id)
        .map(([id, name]) => [id as string, name ?? "—"])
    ).entries()
  ).map(([value, label]) => ({ value, label }))

  const q = search.trim().toLowerCase()
  const filtered = users.filter((u) => {
    const matchSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phoneNumber ?? "").toLowerCase().includes(q)
    const companyId = u.companyId ?? u.hiringCompanyId
    return (
      matchSearch && (companyFilter === "all" || companyId === companyFilter)
    )
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  )
  const colCount = isSuperAdmin ? 7 : 6

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="المستخدمون"
        description="إدارة حسابات المستخدمين في المنصة"
        actions={
          <Button onClick={openCreate}>
            <Plus />
            إنشاء مستخدم
          </Button>
        }
      />

      <section className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-border/70 px-5 py-[18px]">
          <SearchField
            containerClassName="flex-[1_1_280px]"
            value={search}
            onValueChange={(v) => {
              setSearch(v)
              setPage(1)
            }}
            placeholder="بحث بالاسم أو البريد أو الهاتف…"
          />
          {isSuperAdmin && companyFilterOptions.length > 0 && (
            <OptionSelect
              variant="filter"
              aria-label="الشركة"
              value={companyFilter}
              onValueChange={(v) => {
                setCompanyFilter(v)
                setPage(1)
              }}
              options={[
                { value: "all", label: "كل الشركات" },
                ...companyFilterOptions,
              ]}
            />
          )}
        </div>

        <Table className="min-w-[900px]">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>الاسم</TableHead>
              <TableHead>البريد الإلكتروني</TableHead>
              <TableHead>رقم الهاتف</TableHead>
              <TableHead>الدور</TableHead>
              {isSuperAdmin && <TableHead>الشركة</TableHead>}
              <TableHead>الحالة</TableHead>
              <TableHead className="text-end">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={colCount}
                  className="py-14 text-center text-muted-foreground"
                >
                  <Loader2
                    className="mx-auto size-6 animate-spin text-primary"
                    aria-label="جاري التحميل"
                  />
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={colCount}
                  className="py-14 text-center text-muted-foreground"
                >
                  لا يوجد مستخدمون
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((u) => {
                const role = roleMeta(u.role)
                return (
                  <TableRow
                    key={u.id}
                    className="border-t border-b-0 border-border/70"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={u.name}
                          tone={u.role === "super_admin" ? "navy" : undefined}
                        />
                        <span className="text-sm font-extrabold">{u.name}</span>
                      </div>
                    </TableCell>
                    <TableCell dir="ltr" className="text-end">
                      {u.email}
                    </TableCell>
                    <TableCell
                      dir="ltr"
                      className="text-end text-muted-foreground"
                    >
                      {u.phoneNumber ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge tone={role.tone} shape="tag">
                        {role.label}
                      </Badge>
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell>{u.companyName ?? "—"}</TableCell>
                    )}
                    <TableCell>
                      <ActiveDot active={!u.isFrozen} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end">
                        <DropdownMenu dir="rtl">
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              aria-label={`خيارات ${u.name}`}
                            >
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => setDetailUser(u)}>
                              <Eye />
                              عرض التفاصيل
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              disabled={isFreezing}
                              onSelect={() =>
                                freeze({ id: u.id, isFrozen: !u.isFrozen })
                              }
                            >
                              {u.isFrozen ? <CheckCircle2 /> : <Ban />}
                              {u.isFrozen ? "إلغاء التجميد" : "تجميد الحساب"}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onSelect={() => setDeleteTarget(u)}
                            >
                              <Trash2 />
                              حذف المستخدم
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>

        <TablePagination
          page={safePage}
          pageCount={totalPages}
          pageSize={pageSize}
          total={filtered.length}
          noun="مستخدم"
          onPageChange={setPage}
        >
          <label className="flex items-center gap-2">
            صفوف في الصفحة:
            <OptionSelect
              variant="filter"
              aria-label="صفوف في الصفحة"
              value={String(pageSize)}
              onValueChange={(v) => {
                setPageSize(Number(v))
                setPage(1)
              }}
              options={PAGE_SIZES}
              className="h-9 rounded-[10px] px-3 font-bold"
            />
          </label>
        </TablePagination>
      </section>

      {/* Create */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-lg">
          <form
            onSubmit={submitCreate}
            noValidate
            className="flex flex-col gap-5"
          >
            <DialogHeader>
              <DialogTitle>إنشاء مستخدم جديد</DialogTitle>
              <DialogDescription>
                أضف مستخدماً يمكنه الدخول إلى لوحة الشركة.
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
            <FormField label="الاسم الكامل" htmlFor="u-name" required>
              <Input
                id="u-name"
                placeholder="مثال: أحمد محمد"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
            </FormField>
            <FormField label="البريد الإلكتروني" htmlFor="u-email" required>
              <Input
                id="u-email"
                type="email"
                dir="ltr"
                className="text-end"
                placeholder="user@example.com"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
              />
            </FormField>
            <FormField label="كلمة المرور" htmlFor="u-password" required>
              <PasswordInput
                id="u-password"
                autoComplete="new-password"
                placeholder="8 أحرف على الأقل"
                className="h-[50px] bg-card text-sm"
                value={form.password}
                onChange={(e) =>
                  setForm((f) => ({ ...f, password: e.target.value }))
                }
              />
            </FormField>
            <FormField label="رقم الهاتف">
              <PhoneInput
                value={form.phoneNumber}
                onChange={(v) => setForm((f) => ({ ...f, phoneNumber: v }))}
              />
            </FormField>
            <FormField label="الشركة" optional={isSuperAdmin}>
              {isSuperAdmin ? (
                <OptionSelect
                  aria-label="الشركة"
                  value={form.hiringCompanyId}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, hiringCompanyId: v }))
                  }
                  options={companies.map((c) => ({
                    value: c.id,
                    label: c.companyName,
                  }))}
                  placeholder="اختر شركة"
                />
              ) : (
                <Input
                  value={me?.companyName ?? ""}
                  readOnly
                  aria-label="الشركة"
                />
              )}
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
                {isCreating ? "جاري الإنشاء…" : "إنشاء المستخدم"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Details */}
      <Dialog
        open={!!detailUser}
        onOpenChange={(o) => !o && setDetailUser(null)}
      >
        <DialogContent>
          {detailUser && (
            <>
              <DialogHeader className="flex-row items-center gap-3.5">
                <Avatar
                  name={detailUser.name}
                  size={52}
                  tone={detailUser.role === "super_admin" ? "navy" : undefined}
                />
                <div className="flex flex-col gap-1">
                  <DialogTitle>{detailUser.name}</DialogTitle>
                  <DialogDescription dir="ltr" className="text-end">
                    {detailUser.email}
                  </DialogDescription>
                </div>
              </DialogHeader>
              <dl className="grid grid-cols-2 gap-4 rounded-[20px] bg-surface p-[18px]">
                <div className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">رقم الهاتف</dt>
                  <dd dir="ltr" className="text-end text-sm font-bold">
                    {detailUser.phoneNumber ?? "—"}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">الدور</dt>
                  <dd>
                    <Badge tone={roleMeta(detailUser.role).tone} shape="tag">
                      {roleMeta(detailUser.role).label}
                    </Badge>
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">الشركة</dt>
                  <dd className="text-sm font-bold">
                    {detailUser.companyName ?? "—"}
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">الحالة</dt>
                  <dd>
                    <ActiveDot active={!detailUser.isFrozen} />
                  </dd>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">
                    تاريخ الإنشاء
                  </dt>
                  <dd className="text-sm font-bold">
                    {new Date(detailUser.createdAt).toLocaleDateString(
                      "ar-SA",
                      { year: "numeric", month: "long", day: "numeric" }
                    )}
                  </dd>
                </div>
              </dl>
              <DialogFooter showCloseButton />
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        description={
          <>
            هل أنت متأكد من حذف المستخدم «{deleteTarget?.name}»؟ لا يمكن التراجع
            عن هذا الإجراء.
          </>
        }
        pending={isDeleting}
        onConfirm={() =>
          deleteTarget &&
          deleteUser(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null),
          })
        }
      />
    </div>
  )
}
