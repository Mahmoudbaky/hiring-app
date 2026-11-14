import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import {
  ArrowLeft,
  Building2,
  Check,
  MapPin,
  Phone,
  Share2,
  UserRound,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar } from "@/components/ui/avatar"
import { careersService } from "@/services/careers.service"

function InfoRow({
  icon,
  label,
  value,
  ltr,
}: {
  icon: React.ReactNode
  label: string
  value: string
  ltr?: boolean
}) {
  return (
    <div className="flex items-center gap-3.5 border-b border-border/70 py-3.5 last:border-0">
      <span className="flex size-[38px] shrink-0 items-center justify-center rounded-xl bg-card text-brand-soft-foreground">
        {icon}
      </span>
      <div className="flex flex-col gap-0.5">
        <dt className="text-[12.5px] text-muted-foreground">{label}</dt>
        <dd dir={ltr ? "ltr" : undefined} className="text-[15px] font-bold">
          {value}
        </dd>
      </div>
    </div>
  )
}

function CardShell({
  children,
  after,
}: {
  children: React.ReactNode
  after?: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col items-center gap-5 bg-muted px-4 py-14">
      <main className="w-full max-w-[520px] overflow-hidden rounded-4xl bg-card shadow-[0_30px_60px_-40px_oklch(0.3_0.06_30/0.45)]">
        <div
          aria-hidden="true"
          className="bg-dots relative h-[140px] overflow-hidden"
        >
          <div className="absolute -start-[60px] -top-20 size-[220px] rounded-full border-[36px] border-primary opacity-[0.12]" />
        </div>
        <div className="flex flex-col gap-[22px] px-6 pb-8 sm:px-8">
          {children}
        </div>
      </main>
      {after}
      <span className="text-[12.5px] text-muted-foreground">
        © {new Date().getFullYear()} ضم. جميع الحقوق محفوظة.
      </span>
    </div>
  )
}

export function CompanyCardPage() {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const [shared, setShared] = useState(false)

  const {
    data: company,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["public", "company", code],
    queryFn: () => careersService.getCompanyByCode(code!),
    enabled: !!code,
    retry: false,
  })

  if (isLoading) {
    return (
      <CardShell>
        <Skeleton className="-mt-12 size-24 rounded-[28px]" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-40 w-full rounded-[20px]" />
        <Skeleton className="h-[54px] w-full rounded-full" />
      </CardShell>
    )
  }

  if (isError || !company) {
    return (
      <CardShell>
        <div className="-mt-10 flex flex-col items-center gap-3 text-center">
          <span className="shadow-float flex size-20 items-center justify-center rounded-[24px] bg-card text-muted-foreground">
            <Building2 className="size-8" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-extrabold">الشركة غير موجودة</h1>
          <p className="max-w-[300px] text-sm leading-relaxed text-muted-foreground">
            لم نتمكن من العثور على شركة بهذا الرمز. تأكد من صحة الرابط.
          </p>
          <Button
            variant="outline"
            size="lg"
            className="mt-2"
            onClick={() => navigate(-1)}
          >
            العودة
          </Button>
        </div>
      </CardShell>
    )
  }

  const share = async () => {
    const url = window.location.href
    if (navigator.share) {
      await navigator.share({ title: company.companyName, url }).catch(() => {})
      return
    }
    await navigator.clipboard.writeText(url)
    setShared(true)
    setTimeout(() => setShared(false), 2000)
  }

  const info = [
    company.managerName && {
      icon: <UserRound className="size-4" />,
      label: "المدير",
      value: company.managerName,
    },
    company.phoneNumber && {
      icon: <Phone className="size-4" />,
      label: "رقم الهاتف",
      value: company.phoneNumber,
      ltr: true,
    },
    company.address && {
      icon: <MapPin className="size-4" />,
      label: "العنوان",
      value: company.address,
    },
  ].filter(Boolean) as {
    icon: React.ReactNode
    label: string
    value: string
    ltr?: boolean
  }[]

  return (
    <CardShell
      after={
        <Button
          variant="ghost"
          onClick={share}
          className="text-muted-foreground"
        >
          {shared ? <Check /> : <Share2 />}
          <span aria-live="polite">
            {shared ? "تم نسخ الرابط" : "مشاركة البطاقة"}
          </span>
        </Button>
      }
    >
      <div className="-mt-12 flex items-end justify-between gap-3">
        <span className="flex size-24 rounded-[28px] bg-card p-1.5 shadow-[0_12px_30px_-16px_oklch(0.3_0.06_30/0.5)]">
          {company.logo ? (
            <img
              src={company.logo}
              alt={`شعار ${company.companyName}`}
              className="size-full rounded-[22px] object-cover"
            />
          ) : (
            <Avatar
              name={company.companyName}
              chars={2}
              size={84}
              tone="sky"
              className="font-extrabold"
            />
          )}
        </span>
        <span className="tone-emerald flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-bold">
          <span
            className="size-[7px] rounded-full bg-[oklch(0.58_0.13_160)]"
            aria-hidden="true"
          />
          جهة توظيف
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="text-[26px] font-extrabold sm:text-[30px]">
          {company.companyName}
        </h1>
        <span
          dir="ltr"
          className="self-end font-mono text-[15px] font-bold tracking-[2px] text-brand-soft-foreground"
        >
          {company.uniqueCode}
        </span>
      </div>

      {info.length > 0 && (
        <dl className="flex flex-col rounded-[20px] bg-surface px-[18px] py-1.5">
          {info.map((r) => (
            <InfoRow key={r.label} {...r} />
          ))}
        </dl>
      )}

      <Button asChild size="xl">
        <Link to={`/apply?code=${encodeURIComponent(company.uniqueCode)}`}>
          تقدم على وظيفة الآن
          <ArrowLeft />
        </Link>
      </Button>
    </CardShell>
  )
}
