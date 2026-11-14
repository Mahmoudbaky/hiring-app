import { Link } from "react-router-dom"
import {
  ArrowLeft,
  Building2,
  Check,
  ChevronLeft,
  CloudUpload,
  Mail,
  QrCode,
  Search,
  Users,
} from "lucide-react"
import { BrandLogo } from "@/components/brand"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import { PublicFooter } from "@/components/layout/public-header"
import { TrustPoints } from "@/components/common/trust-points"

/** Illustrative floating cards — example content, not live data. */
function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="bg-dots relative hidden h-[440px] overflow-hidden rounded-4xl md:block"
    >
      <div className="shadow-float absolute start-10 top-11 flex w-[300px] flex-col gap-3.5 rounded-[22px] bg-card p-[22px]">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-[oklch(0.58_0.13_160)] text-white">
            <Check className="size-4" />
          </span>
          <span className="text-base font-extrabold">تم إرسال طلبك بنجاح</span>
        </div>
        <div className="flex flex-col gap-1 rounded-[14px] border border-dashed border-border bg-surface px-3.5 py-3">
          <span className="text-xs text-muted-foreground">رقمك المرجعي</span>
          <span
            dir="ltr"
            className="text-end font-mono text-xl font-bold tracking-[2px] text-brand-soft-foreground"
          >
            REF-1042
          </span>
        </div>
        <Badge tone="amber">قيد المراجعة</Badge>
      </div>

      <div className="shadow-float absolute end-9 bottom-11 flex w-[280px] flex-col gap-2.5 rounded-[22px] bg-card p-4">
        <span className="text-xs font-bold text-muted-foreground">
          الكود الفريد للمكتب
        </span>
        <div className="flex items-center justify-between gap-2">
          <span
            dir="ltr"
            className="font-mono text-lg font-bold tracking-[2px]"
          >
            AG-2024-001234
          </span>
          <span className="tone-rose flex size-[34px] items-center justify-center rounded-[10px]">
            <QrCode className="size-4" />
          </span>
        </div>
      </div>
    </div>
  )
}

function SecondaryTile({
  to,
  icon,
  tone,
  eyebrow,
  title,
  description,
}: {
  to: string
  icon: React.ReactNode
  tone: "sky" | "emerald"
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <Link
      to={to}
      className="group hover:shadow-float flex flex-1 items-start gap-5 rounded-[28px] border border-border bg-card p-6 transition-all outline-none hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring sm:p-7"
    >
      <span
        className={`tone-${tone} flex size-14 shrink-0 items-center justify-center rounded-[18px]`}
      >
        {icon}
      </span>
      <span className="flex flex-1 flex-col gap-2">
        <span className="text-[13px] font-bold text-muted-foreground">
          {eyebrow}
        </span>
        <span className="text-[22px] font-extrabold">{title}</span>
        <span className="text-[15px] leading-[1.8] text-muted-foreground">
          {description}
        </span>
      </span>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border transition-colors group-hover:border-primary group-hover:text-primary">
        <ChevronLeft className="size-[18px]" aria-hidden="true" />
      </span>
    </Link>
  )
}

export function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Floating pill header */}
      <div className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
        <header className="shadow-pill flex flex-wrap items-center justify-between gap-3 rounded-full border border-border bg-card py-2.5 ps-4 pe-2.5">
          <BrandLogo className="ps-1.5" />
          <nav aria-label="روابط الموقع" className="flex items-center gap-1">
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link to="/contact">اتصل بنا</Link>
            </Button>
            <ThemeToggle />
            <Button asChild variant="ink">
              <Link to="/login">تسجيل دخول الشركات</Link>
            </Button>
          </nav>
        </header>
      </div>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-[1200px] items-center gap-10 px-4 pt-14 sm:px-6 md:grid-cols-2">
          <div className="flex flex-col gap-6">
            <h1 className="text-[40px] leading-[1.2] font-extrabold sm:text-5xl lg:text-[60px]">
              نربط <span className="text-highlight">المواهب</span> بالفرص
            </h1>
            <p className="max-w-[480px] text-lg leading-[1.8] text-muted-foreground">
              منصة متكاملة للتوظيف تتيح للشركات والجهات العثور على أفضل الكفاءات
              بسهولة وكفاءة
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Button asChild size="xl" className="shadow-cta">
                <Link to="/apply">
                  <CloudUpload />
                  رفع السيرة الذاتية
                </Link>
              </Button>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-md text-[15px] font-bold outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring"
              >
                تسجيل جهة توظيف
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-2">
              <TrustPoints />
            </div>
          </div>
          <HeroVisual />
        </section>

        {/* Audience tiles */}
        <section
          aria-label="اختر مسارك"
          className="mx-auto flex max-w-[1200px] flex-col gap-5 px-4 pt-14 sm:px-6 lg:flex-row"
        >
          <Link
            to="/apply"
            className="group relative flex min-h-[340px] flex-1 flex-col justify-between gap-6 overflow-hidden rounded-[28px] bg-primary p-8 text-white transition-colors outline-none hover:bg-primary-hover focus-visible:ring-3 focus-visible:ring-ring"
          >
            <div
              aria-hidden="true"
              className="absolute -start-[70px] -bottom-[90px] size-[260px] rounded-full border-[40px] border-white opacity-10"
            />
            <span className="flex size-14 items-center justify-center rounded-[18px] bg-white/15">
              <CloudUpload className="size-6" aria-hidden="true" />
            </span>
            <span className="relative flex flex-col gap-2.5">
              <span className="text-sm font-bold opacity-85">
                للأفراد الباحثين عن عمل
              </span>
              <span className="text-[28px] font-extrabold sm:text-[32px]">
                رفع السيرة الذاتية
              </span>
              <span className="max-w-[380px] text-base leading-[1.8]">
                أضف معلوماتك مباشرة بدون الحاجة لإنشاء حساب وابدأ رحلتك المهنية
              </span>
            </span>
            <span className="relative inline-flex h-11 w-fit items-center gap-2 rounded-full bg-white px-5 text-sm font-extrabold text-brand-soft-foreground dark:text-primary">
              ابدأ الآن
              <ArrowLeft
                className="size-4 transition-transform group-hover:-translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>

          <div className="flex flex-1 flex-col gap-5">
            <SecondaryTile
              to="/register"
              tone="sky"
              icon={<Users className="size-6" aria-hidden="true" />}
              eyebrow="لمكاتب التوظيف"
              title="تسجيل جهة توظيف"
              description="سجل كمكتب توظيف واحصل على كودك الفريد وأضف المرشحين لديك"
            />
            <SecondaryTile
              to="/client/login"
              tone="emerald"
              icon={<Search className="size-6" aria-hidden="true" />}
              eyebrow="ابحث عن أفضل الكفاءات لشركتك"
              title="الشركات الباحثة"
              description="تصفح قاعدة البيانات وابحث عن أفضل المواهب المناسبة لوظائفك"
            />
          </div>
        </section>

        {/* Contact strip */}
        <section className="mx-auto max-w-[1200px] px-4 pt-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-5 rounded-[28px] bg-muted px-6 py-7 sm:px-8">
            <div className="flex flex-col gap-1">
              <h2 className="text-[22px] font-extrabold">هل لديك استفسار؟</h2>
              <p className="text-[15px] text-muted-foreground">
                تواصل معنا وسيتم الرد عليك في أسرع وقت ممكن
              </p>
            </div>
            <Button asChild variant="outline" size="lg">
              <Link to="/contact">
                <Mail />
                اتصل بنا
              </Link>
            </Button>
          </div>
        </section>

        {/* Secondary entry for client companies */}
        <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6">
          <Link
            to="/client/login"
            className="inline-flex items-center gap-2 rounded-md text-[13px] text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            <Building2 className="size-4" aria-hidden="true" />
            شركة تبحث عن كفاءات؟ سجّل دخول كشركة باحثة
            <ChevronLeft className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  )
}
