import { useNavigate } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Icon } from "@/components/icons"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

/* ── Path card ────────────────────────────────────────────────────── */
type PathTone = "rose" | "sky" | "emerald"

const PATH_TEXT_TONE: Record<PathTone, string> = {
  rose: "text-[oklch(0.55_0.17_25)]",
  sky: "text-[oklch(0.5_0.13_230)]",
  emerald: "text-[oklch(0.5_0.13_155)]",
}

function PathCard({
  num,
  title,
  desc,
  cta,
  tone,
  icon,
  onClick,
}: {
  num: string
  title: string
  desc: string
  cta: string
  tone: PathTone
  icon: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="group cursor-pointer rounded-2xl border border-border bg-card p-5 text-start transition-all hover:-translate-y-1 hover:border-primary hover:shadow-[0_16px_36px_-18px_oklch(0.2_0.01_260/0.25)]"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div
          className={cn(
            `tone-${tone}`,
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          )}
        >
          <Icon name={icon} size={20} />
        </div>
        <div
          className={cn(
            "text-end text-[16px] font-bold",
            PATH_TEXT_TONE[tone]
          )}
        >
          {num}. {title}
        </div>
      </div>
      <p className="mb-4 min-h-[64px] text-[12.5px] leading-[1.85] text-muted-foreground">
        {desc}
      </p>
      <div className="flex items-center justify-between gap-1.5 border-t border-border pt-3 text-[13px] font-medium text-primary">
        <Icon
          name="chevLeft"
          size={14}
          className="transition-transform group-hover:-translate-x-1"
        />
        <span>{cta}</span>
      </div>
    </button>
  )
}

/* ── QR icon ──────────────────────────────────────────────────────── */
function QrIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--primary)"
      strokeWidth="1.6"
    >
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <path d="M14 14h3v3h-3zM18 18h3v3h-3z" />
    </svg>
  )
}

/* ── Home page ────────────────────────────────────────────────────────
   Ported from the Claude Design mockup (project 4fb1155c…, app.html /
   src/page-home.jsx). The hero is deliberately dark and fixed regardless
   of site theme — a marketing moment, not a themed app screen. Two
   things changed from the source: no fabricated usage stats (no real
   numbers to cite honestly), and the client-companies login is now a
   first-class action — the source design only exposed a generic
   "admin" entry, but this product has three distinct audiences and the
   companies portal (/client/login) was missing a way in. */
export function HomePage() {
  const navigate = useNavigate()

  return (
    <div className="bg-white dark:bg-background" dir="rtl">
      {/* ============ HERO ============ */}
      <section className="relative flex min-h-screen flex-col overflow-hidden bg-[oklch(0.16_0.02_28)] text-white">
        {/* Atmosphere */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(110% 75% at 88% 8%, oklch(0.58 0.21 30 / 0.55), transparent 58%), radial-gradient(95% 70% at 4% 96%, oklch(0.42 0.16 348 / 0.42), transparent 60%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(1 0 0/.7) 1px,transparent 1px),linear-gradient(90deg,oklch(1 0 0/.7) 1px,transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-40 -top-40 h-[520px] w-[520px] rounded-full border border-white/10"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -end-24 -top-24 h-[380px] w-[380px] rounded-full border border-white/[0.07]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -start-32 bottom-[-120px] h-[420px] w-[420px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, oklch(0.6 0.2 30/0.16), transparent 68%)",
          }}
        />

        {/* Nav */}
        <header className="relative z-10 border-b border-white/[0.08]">
          <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between px-5 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm">
                <Icon
                  name="userPlus"
                  size={19}
                  className="text-[oklch(0.82_0.16_35)]"
                />
              </div>
              <div className="hidden leading-tight sm:block">
                <div className="text-[16px] font-bold">منصة التوظيف</div>
                <div className="-mt-0.5 text-[11px] text-white/50">
                  ربط المواهب بالفرص
                </div>
              </div>
            </div>

            <nav className="flex items-center gap-1.5">
              <button
                onClick={() => navigate("/contact")}
                className="h-10 cursor-pointer rounded-full px-3 text-[13px] text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white sm:px-4 sm:text-[13.5px]"
              >
                تواصل معنا
              </button>
              <div className="mx-1 h-6 w-px bg-white/10" />
              <button
                onClick={() => navigate("/login")}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-full border border-white/15 bg-white/[0.08] px-3 text-[13px] font-medium transition-colors hover:bg-white/[0.14] sm:px-4 sm:text-[13.5px]"
              >
                <Icon
                  name="users"
                  size={13}
                  className="text-[oklch(0.82_0.16_35)]"
                />
                <span className="hidden sm:inline">مكاتب التوظيف</span>
              </button>
              {/* Client companies — the entry point the source design left out */}
              <button
                onClick={() => navigate("/client/login")}
                className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-white px-3 text-[13px] font-medium text-[oklch(0.2_0.02_28)] transition-colors hover:bg-white/90 sm:px-4 sm:text-[13.5px]"
              >
                <Icon name="building2" size={13} />
                <span className="hidden sm:inline">دخول الشركات</span>
              </button>
            </nav>
          </div>
        </header>

        {/* Hero body */}
        <div className="relative z-10 flex flex-1 items-center">
          <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-12 px-5 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-16">
            {/* Copy */}
            <div>
              <div className="mb-6 inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.07] ps-2 pe-3.5 text-[12.5px] text-white/75 sm:mb-7">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                  <Icon name="sparkles" size={11} />
                </span>
                منصة متكاملة لربط الكفاءات بفرص العمل
              </div>

              <h1 className="text-balance text-[38px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[52px] lg:text-[68px]">
                نربط{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 text-[oklch(0.78_0.18_32)]">
                    المواهب
                  </span>
                  <span className="absolute inset-x-0 bottom-1.5 -z-0 h-2.5 rounded-sm bg-primary/25 sm:bottom-2 sm:h-3" />
                </span>
                <br className="hidden sm:block" /> بالفرص الحقيقية
              </h1>

              <p className="mt-5 max-w-[520px] text-[14.5px] leading-[1.9] text-white/60 sm:mt-6 sm:text-[16px]">
                منصة متكاملة للتوظيف تتيح للشركات ومكاتب التوظيف العثور على
                أفضل الكفاءات، وتمنح الأفراد طريقاً أسرع إلى وظيفة أحلامهم.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-9">
                <button
                  onClick={() => navigate("/apply")}
                  className="flex h-14 cursor-pointer items-center gap-3.5 rounded-xl bg-primary px-6 shadow-[0_14px_40px_-12px_oklch(0.55_0.2_30/0.7)] transition-colors hover:bg-[var(--primary-hover)] sm:h-[60px] sm:px-7"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/15">
                    <Icon name="upload" size={17} />
                  </span>
                  <span className="text-start">
                    <span className="block text-[14.5px] font-bold sm:text-[15.5px]">
                      رفع السيرة الذاتية
                    </span>
                    <span className="-mt-0.5 block text-[11px] text-white/80">
                      للأفراد الباحثين عن عمل
                    </span>
                  </span>
                </button>
                <button
                  onClick={() => navigate("/login")}
                  className="flex h-14 cursor-pointer items-center gap-3.5 rounded-xl border border-white/15 bg-white/[0.06] px-6 transition-colors hover:bg-white/[0.12] sm:h-[60px] sm:px-7"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    <Icon
                      name="briefcase"
                      size={17}
                      className="text-[oklch(0.82_0.16_35)]"
                    />
                  </span>
                  <span className="text-start">
                    <span className="block text-[14.5px] font-bold sm:text-[15.5px]">
                      تسجيل جهة توظيف
                    </span>
                    <span className="-mt-0.5 block text-[11px] text-white/55">
                      لمكاتب التوظيف
                    </span>
                  </span>
                </button>
              </div>

              <button
                onClick={() => navigate("/client/login")}
                className="mt-6 flex cursor-pointer items-center gap-2 text-[13px] text-white/55 underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                <Icon name="building2" size={14} />
                شركة تبحث عن كفاءات؟ سجّل دخول كشركة
                <Icon name="chevLeft" size={13} />
              </button>
            </div>

            {/* Visual: floating cards — illustrative examples, not live data */}
            <div className="relative hidden h-[480px] lg:block">
              <div
                className="elev-shadow absolute end-4 top-6 w-[320px] rounded-2xl bg-white p-5 text-foreground"
                style={{ transform: "rotate(2deg)" }}
              >
                <div className="mb-4 flex items-center justify-between">
                  <Badge tone="emerald">تم الترشيح</Badge>
                  <div className="text-[11px] text-muted-foreground">
                    مثال توضيحي
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar name="نورة السبيعي" tone="emerald" size={42} />
                  <div>
                    <div className="text-[14px] font-semibold">
                      نورة السبيعي
                    </div>
                    <div className="text-[12px] text-muted-foreground">
                      مصمم واجهات UI/UX
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 border-t border-border pt-4">
                  <span className="tone-rose flex h-7 w-7 items-center justify-center rounded-md">
                    <Icon name="pdf" size={13} />
                  </span>
                  <span className="text-[12px] text-muted-foreground">
                    السيرة الذاتية.pdf
                  </span>
                </div>
              </div>

              <div
                className="elev-shadow absolute start-0 top-[200px] w-[290px] rounded-2xl bg-white p-5 text-foreground"
                style={{ transform: "rotate(-3deg)" }}
              >
                <div className="mb-3 text-[12px] text-muted-foreground">
                  الأقسام الأكثر طلباً
                </div>
                {(
                  [
                    ["التطوير البرمجي", 78],
                    ["التصميم", 54],
                    ["التسويق", 36],
                  ] as const
                ).map(([n, p]) => (
                  <div key={n} className="mb-2.5 last:mb-0">
                    <div className="mb-1 flex items-center justify-between text-[12px]">
                      <span>{n}</span>
                      <span className="tabular text-muted-foreground">
                        {p}%
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${p}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div
                className="elev-shadow absolute bottom-6 end-8 flex w-[260px] items-center gap-3 rounded-2xl bg-white p-4 text-foreground"
                style={{ transform: "rotate(1.5deg)" }}
              >
                <div className="tone-sky flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
                  <Icon name="briefcase" size={18} />
                </div>
                <div className="flex-1">
                  <div className="text-[13.5px] font-semibold">
                    مطور Laravel (Senior)
                  </div>
                  <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                    مثال على إعلان وظيفة
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div className="relative z-10 flex justify-center pb-8">
          <div className="flex flex-col items-center gap-1.5 text-[11px] text-white/35">
            <span>اكتشف المزيد</span>
            <Icon name="chevDown" size={16} className="animate-bounce" />
          </div>
        </div>
      </section>

      {/* ============ PATHS ============ */}
      <section className="mx-auto max-w-[1200px] px-5 py-16 sm:px-6 sm:py-20">
        <div className="mb-10 text-center sm:mb-11">
          <h2 className="text-[26px] font-bold tracking-tight text-foreground sm:text-[32px]">
            اختر <span className="text-primary">مسارك</span>
          </h2>
          <p className="mt-2.5 text-[13.5px] text-muted-foreground sm:text-[14px]">
            ثلاثة مسارات مختلفة، كل واحد مصمّم لاحتياج محدد
          </p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <PathCard
            num="1"
            title="مكاتب التوظيف"
            desc="سجل كمكتب توظيف واحصل على كودك الفريد وأضف المرشحين لديك"
            cta="سجل الآن"
            tone="rose"
            icon="users"
            onClick={() => navigate("/login")}
          />
          <PathCard
            num="2"
            title="الشركات"
            desc="سجّل دخولك وتصفح قاعدة المرشحين وابحث عن أفضل الكفاءات المناسبة لشركتك"
            cta="دخول الشركات"
            tone="sky"
            icon="building2"
            onClick={() => navigate("/client/login")}
          />
          <PathCard
            num="3"
            title="الأفراد"
            desc="أضف معلوماتك مباشرة بدون الحاجة لإنشاء حساب وابدأ رحلتك المهنية"
            cta="أضف معلوماتك"
            tone="emerald"
            icon="user"
            onClick={() => navigate("/apply")}
          />
        </div>
      </section>

      {/* ============ UNIQUE CODE ============ */}
      <section className="mx-auto max-w-[1200px] px-5 pb-20 sm:px-6 sm:pb-24">
        <div className="mx-auto flex max-w-[820px] flex-col items-start gap-5 rounded-2xl border border-dashed border-primary/30 bg-card p-6 sm:flex-row sm:items-center sm:gap-6 sm:p-7">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-2 border-dashed border-primary/40 bg-background">
            <QrIcon />
          </div>
          <div className="flex-1 text-start">
            <div className="mb-1 text-[15px] font-bold text-foreground">
              الكود الفريد
            </div>
            <div className="text-[12.5px] leading-relaxed text-muted-foreground">
              كل مكتب توظيف يحصل على كود فريد خاص به يستخدم لإضافة وإدارة
              المرشحين بسهولة
            </div>
          </div>
          <div
            dir="ltr"
            className="tabular shrink-0 rounded-lg border border-border bg-background px-5 py-3 font-mono text-[15px] font-bold tracking-wider text-primary"
          >
            AG-2024-001234
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-6 text-[12px] text-muted-foreground sm:px-6 sm:py-7">
          <span>© {new Date().getFullYear()} منصة ضم — نظام التوظيف</span>
          <button
            onClick={() => navigate("/contact")}
            className="cursor-pointer transition-colors hover:text-foreground"
          >
            تواصل معنا
          </button>
        </div>
      </footer>
    </div>
  )
}
