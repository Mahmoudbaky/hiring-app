import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { Check, Info, Loader2 } from "lucide-react"
import { useApp } from "@/context/AppContext"
import {
  MY_COMPANY_QUERY_KEY,
  useUpdateMyCompany,
  useUpdateProfile,
  useUploadImage,
} from "@/hooks/useProfile"
import { profileService } from "@/services/profile.service"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/components/ui/toast"
import { PageHeader } from "@/components/common/page-header"
import { FieldGrid, FormField } from "@/components/common/form-section"
import { PasswordInput } from "@/components/layout/auth-layout"

const ROLE_LABEL = {
  super_admin: "مشرف عام",
  company_user: "مستخدم شركة",
  client_company_user: "مستخدم شركة باحثة",
} as const

const passwordClass = "h-[50px] bg-card text-sm"

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 sm:p-[26px]">
      <h2 className="text-[19px] font-extrabold">{title}</h2>
      {children}
    </section>
  )
}

/** Avatar/logo preview with an upload button. */
function ImagePicker({
  name,
  src,
  uploading,
  onPick,
  label,
  chars = 1,
  tone,
}: {
  name: string
  src: string | null
  uploading: boolean
  onPick: (file: File) => void
  label: string
  chars?: number
  tone?: "sky" | "slate"
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-wrap items-center gap-[18px]">
      <span className="relative">
        <Avatar
          name={name || "؟"}
          src={src}
          size={84}
          chars={chars}
          tone={tone}
          className="font-extrabold"
        />
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center rounded-[28px] bg-black/40">
            <Loader2
              className="size-5 animate-spin text-white"
              aria-label="جاري الرفع"
            />
          </span>
        )}
      </span>
      <div className="flex flex-col gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-[42px] w-fit"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {label}
        </Button>
        <span className="text-[12.5px] text-muted-foreground">
          PNG أو JPG أو WEBP · حتى 5 ميجابايت
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onPick(f)
          e.target.value = ""
        }}
      />
    </div>
  )
}

function PublicCardPreview({
  name,
  code,
  logo,
}: {
  name: string
  code: string
  logo: string | null
}) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/company/${code}`
  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-[22px] lg:sticky lg:top-24">
      <h2 className="text-[17px] font-extrabold">بطاقة الشركة العامة</h2>
      <div className="overflow-hidden rounded-[20px] border border-border">
        <div
          aria-hidden="true"
          className="bg-dots h-[72px] [background-size:14px_14px]"
        />
        <div className="flex flex-col gap-2 px-4 pb-4">
          <span className="-mt-7 w-fit rounded-[18px] border-4 border-card">
            <Avatar
              name={name || "؟"}
              src={logo}
              size={52}
              chars={2}
              tone="sky"
              className="font-extrabold"
            />
          </span>
          <span className="text-base font-extrabold">{name || "—"}</span>
          <span
            dir="ltr"
            className="self-end font-mono text-[13px] font-bold tracking-[1.5px] text-brand-soft-foreground"
          >
            {code}
          </span>
        </div>
      </div>
      <div className="flex gap-2">
        <Button asChild variant="secondary" className="flex-1">
          <Link to={`/company/${code}`} target="_blank" rel="noreferrer">
            معاينة
          </Link>
        </Button>
        <Button type="button" variant="soft" className="flex-1" onClick={copy}>
          {copied && <Check />}
          <span aria-live="polite">{copied ? "تم النسخ" : "نسخ الرابط"}</span>
        </Button>
      </div>
    </aside>
  )
}

export function ProfilePage() {
  const { user, refreshProfile } = useApp()
  const toast = useToast()
  const isCompanyUser = user?.role === "company_user"

  const { data: company, isLoading: companyLoading } = useQuery({
    queryKey: MY_COMPANY_QUERY_KEY,
    queryFn: profileService.getMyCompany,
    enabled: isCompanyUser,
  })

  const upload = useUploadImage()
  const updateProfile = useUpdateProfile()
  const updateCompany = useUpdateMyCompany()

  /* Personal */
  const [name, setName] = useState(user?.name ?? "")
  const [imageUrl, setImageUrl] = useState<string | null>(user?.image ?? null)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [uploadingTarget, setUploadingTarget] = useState<
    "avatar" | "logo" | null
  >(null)

  /* Company */
  const [companyForm, setCompanyForm] = useState({
    companyName: "",
    phoneNumber: "",
    address: "",
    managerName: "",
    companyRecord: "",
  })
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [companyDirty, setCompanyDirty] = useState(false)

  // Re-seed the company form whenever fresh server data arrives
  // ("adjust state during render" — avoids a setState-in-effect cascade).
  const [seededFrom, setSeededFrom] = useState<typeof company>(undefined)
  if (company && company !== seededFrom) {
    setSeededFrom(company)
    setCompanyForm({
      companyName: company.companyName ?? "",
      phoneNumber: company.phoneNumber ?? "",
      address: company.address ?? "",
      managerName: company.managerName ?? "",
      companyRecord: company.companyRecord ?? "",
    })
    setLogoUrl(company.logo ?? null)
    setCompanyDirty(false)
  }

  const setCompanyField =
    (k: keyof typeof companyForm) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setCompanyForm((f) => ({ ...f, [k]: e.target.value }))
      setCompanyDirty(true)
    }

  const pick = (target: "avatar" | "logo") => async (file: File) => {
    setUploadingTarget(target)
    try {
      const url = await upload.mutateAsync(file)
      if (target === "avatar") setImageUrl(url)
      else {
        setLogoUrl(url)
        setCompanyDirty(true)
      }
    } catch {
      toast({ title: "تعذّر رفع الصورة", tone: "error" })
    } finally {
      setUploadingTarget(null)
    }
  }

  const profileDirty =
    name.trim() !== (user?.name ?? "") ||
    imageUrl !== (user?.image ?? null) ||
    !!newPassword
  const saving = updateProfile.isPending || updateCompany.isPending

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (newPassword || confirmPassword) {
      if (!currentPassword) return setError("يرجى إدخال كلمة المرور الحالية")
      if (newPassword.length < 8)
        return setError("كلمة المرور يجب أن تكون 8 أحرف على الأقل")
      if (newPassword !== confirmPassword)
        return setError("كلمتا المرور غير متطابقتين")
    }
    if (!profileDirty && !companyDirty) {
      toast({ title: "لا توجد تغييرات للحفظ", tone: "info" })
      return
    }

    try {
      if (profileDirty) {
        await updateProfile.mutateAsync({
          name: name.trim() || undefined,
          image: imageUrl,
          currentPassword: newPassword ? currentPassword : undefined,
          newPassword: newPassword || undefined,
        })
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
      }
      if (isCompanyUser && companyDirty) {
        await updateCompany.mutateAsync({
          companyName: companyForm.companyName.trim() || undefined,
          phoneNumber: companyForm.phoneNumber.trim() || undefined,
          address: companyForm.address.trim() || undefined,
          managerName: companyForm.managerName.trim() || undefined,
          companyRecord: companyForm.companyRecord.trim() || undefined,
          logo: logoUrl,
        })
        setCompanyDirty(false)
      }
      await refreshProfile()
      toast({ title: "تم الحفظ بنجاح", tone: "success" })
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر حفظ التغييرات")
    }
  }

  const role = user?.role ?? "company_user"

  return (
    <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
      <PageHeader
        title="الملف الشخصي"
        description={
          isCompanyUser
            ? "إدارة بيانات حسابك الشخصي وبيانات شركتك"
            : "إدارة بيانات حسابك الشخصي"
        }
        actions={
          <Button
            type="submit"
            size="lg"
            disabled={saving || !!uploadingTarget}
          >
            {saving && <Loader2 className="animate-spin" />}
            {saving ? "جاري الحفظ…" : "حفظ التغييرات"}
          </Button>
        }
      />

      {error && (
        <p
          role="alert"
          className="tone-rose flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
        >
          <Info className="size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-[999]">
          <Section title="المعلومات الشخصية">
            <ImagePicker
              name={name || user?.name || ""}
              src={imageUrl}
              uploading={uploadingTarget === "avatar"}
              onPick={pick("avatar")}
              label={imageUrl ? "تغيير الصورة" : "رفع صورة"}
              tone="slate"
            />
            <FieldGrid min={260}>
              <FormField label="الاسم الكامل" htmlFor="p-name" required>
                <Input
                  id="p-name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="اسمك الكامل"
                />
              </FormField>
              <FormField
                label="البريد الإلكتروني"
                htmlFor="p-email"
                hint="لا يمكن تغيير البريد الإلكتروني"
              >
                <Input
                  id="p-email"
                  dir="ltr"
                  className="text-end"
                  value={user?.email ?? ""}
                  readOnly
                />
              </FormField>
              <FormField label="الدور" htmlFor="p-role">
                <Input id="p-role" value={ROLE_LABEL[role]} readOnly />
              </FormField>
            </FieldGrid>
          </Section>

          <Section title="تغيير كلمة المرور">
            <FieldGrid min={260}>
              <FormField label="كلمة المرور الحالية" htmlFor="p-current" full>
                <PasswordInput
                  id="p-current"
                  autoComplete="current-password"
                  placeholder="مطلوبة فقط عند تغيير كلمة المرور"
                  className={passwordClass}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </FormField>
              <FormField label="كلمة المرور الجديدة" htmlFor="p-new">
                <PasswordInput
                  id="p-new"
                  autoComplete="new-password"
                  placeholder="اتركه فارغاً للإبقاء على الحالية"
                  className={passwordClass}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </FormField>
              <FormField label="تأكيد كلمة المرور" htmlFor="p-confirm">
                <PasswordInput
                  id="p-confirm"
                  autoComplete="new-password"
                  className={passwordClass}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </FormField>
            </FieldGrid>
          </Section>

          {isCompanyUser && (
            <Section title="معلومات الشركة">
              {companyLoading ? (
                <div className="flex flex-col gap-4">
                  <Skeleton className="size-[84px] rounded-[28px]" />
                  <Skeleton className="h-[50px] rounded-lg" />
                  <Skeleton className="h-[50px] rounded-lg" />
                </div>
              ) : (
                <>
                  <ImagePicker
                    name={companyForm.companyName}
                    src={logoUrl}
                    chars={2}
                    tone="sky"
                    uploading={uploadingTarget === "logo"}
                    onPick={pick("logo")}
                    label={logoUrl ? "تغيير شعار الشركة" : "رفع شعار الشركة"}
                  />
                  <FieldGrid min={260}>
                    <FormField label="كود الشركة" htmlFor="co-code">
                      <Input
                        id="co-code"
                        dir="ltr"
                        className="text-end font-mono"
                        value={company?.uniqueCode ?? ""}
                        readOnly
                      />
                    </FormField>
                    <FormField label="اسم الشركة" htmlFor="co-name" required>
                      <Input
                        id="co-name"
                        value={companyForm.companyName}
                        onChange={setCompanyField("companyName")}
                      />
                    </FormField>
                    <FormField label="رقم الهاتف" htmlFor="co-phone" optional>
                      <Input
                        id="co-phone"
                        type="tel"
                        dir="ltr"
                        className="text-end"
                        placeholder="+966 5X XXX XXXX"
                        value={companyForm.phoneNumber}
                        onChange={setCompanyField("phoneNumber")}
                      />
                    </FormField>
                    <FormField label="اسم المدير" htmlFor="co-manager" optional>
                      <Input
                        id="co-manager"
                        value={companyForm.managerName}
                        onChange={setCompanyField("managerName")}
                      />
                    </FormField>
                    <FormField label="العنوان" htmlFor="co-address" optional>
                      <Input
                        id="co-address"
                        placeholder="المدينة، الحي"
                        value={companyForm.address}
                        onChange={setCompanyField("address")}
                      />
                    </FormField>
                    <FormField
                      label="السجل التجاري"
                      htmlFor="co-record"
                      optional
                    >
                      <Input
                        id="co-record"
                        dir="ltr"
                        className="text-end"
                        placeholder="رقم السجل التجاري"
                        value={companyForm.companyRecord}
                        onChange={setCompanyField("companyRecord")}
                      />
                    </FormField>
                  </FieldGrid>
                </>
              )}
            </Section>
          )}
        </div>

        {isCompanyUser && company?.uniqueCode && (
          <div className="w-full lg:w-auto lg:min-w-[300px] lg:flex-1">
            <PublicCardPreview
              name={companyForm.companyName}
              code={company.uniqueCode}
              logo={logoUrl}
            />
          </div>
        )}
      </div>
    </form>
  )
}
