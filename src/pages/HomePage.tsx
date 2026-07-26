import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Icon } from "@/components/icons"
import { BrandLogo } from "@/components/shell"
import { ThemeToggle } from "@/components/theme-toggle"

/* ── Section rule ─────────────────────────────────────────────────────
   A named divider: the label says what the section is, the rule carries
   the eye across. Used instead of decorative separators. */
function SectionRule({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-4">
      <h2 className="font-heading text-[13px] font-semibold text-muted-foreground">
        {label}
      </h2>
      <div className="h-px flex-1 bg-border" />
    </div>
  )
}

/* ── Entry point ──────────────────────────────────────────────────────
   Secondary doors into the system. Deliberately quiet: the applicant
   path in the hero is the one that carries volume. */
function EntryPoint({
  icon,
  title,
  desc,
  action,
  onClick,
}: {
  icon: string
  title: string
  desc: string
  action: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="focus-ring group flex cursor-pointer flex-col rounded-lg border border-border bg-card p-5 text-start transition-colors hover:border-foreground/25"
    >
      <Icon name={icon} size={20} className="mb-3 text-muted-foreground" />
      <h3 className="font-heading text-[15px] font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-1.5 flex-1 text-[12.5px] leading-[1.9] text-muted-foreground">
        {desc}
      </p>
      <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-primary">
        {action}
        <Icon
          name="chevLeft"
          size={13}
          className="transition-transform group-hover:-translate-x-0.5"
        />
      </span>
    </button>
  )
}

/* ── Home page ────────────────────────────────────────────────────────
   The hero is the product's first real step, not a description of it:
   an application requires a hiring-entity code, so the code entry is
   the page. Everything else is quieter by design. */
export function HomePage() {
  const navigate = useNavigate()
  const [code, setCode] = useState("")

  const normalized = code.trim().toUpperCase()

  const startApplication = (e: React.FormEvent) => {
    e.preventDefault()
    if (!normalized) return
    navigate(`/apply?code=${encodeURIComponent(normalized)}`)
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-5 py-3.5 sm:px-8">
          <BrandLogo size={36} />

          <nav className="flex items-center gap-1">
            {/* Two doors sit below, so this points at both rather than
                guessing which one the visitor wants. */}
            <a
              href="#entry"
              className="focus-ring flex h-9 items-center gap-2 rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Icon name="briefcase" size={16} />
              <span className="hidden sm:inline">دخول الجهات</span>
            </a>
            <button
              onClick={() => navigate("/contact")}
              className="focus-ring flex h-9 cursor-pointer items-center gap-2 rounded-md px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <Icon name="mail" size={16} />
              <span className="hidden sm:inline">اتصل بنا</span>
            </button>
            <ThemeToggle size={16} />
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 sm:px-8">
        {/* ── Hero: the code is the door ──────────────────────────── */}
        <section className="grid grid-cols-1 items-center gap-10 py-14 lg:grid-cols-[1fr_400px] lg:gap-16 lg:py-20">
          <div className="anim-fade">
            <div className="mb-5 flex items-center gap-2.5">
              <span className="h-3 w-[3px] rounded-full bg-primary" />
              <span className="text-[12px] font-semibold text-primary">
                للمتقدمين
              </span>
            </div>

            <h1 className="text-[38px] leading-[1.2] font-extrabold tracking-tight text-foreground sm:text-[48px] lg:text-[56px]">
              نربط <span className="text-primary">المواهب</span> بالفرص
            </h1>

            <p className="mt-4 max-w-[560px] text-[13.5px] leading-relaxed text-muted-foreground sm:mt-5 sm:text-[15px]">
              منصة متكاملة للتوظيف تتيح للشركات والجهات العثور على أفضل
              الكفاءات بسهولة وكفاءة
            </p>
          </div>

          {/* Code entry — the signature element */}
          <form
            onSubmit={startApplication}
            className="anim-pop rounded-xl border border-border bg-card p-6 elev-shadow sm:p-7"
          >
            <label
              htmlFor="entity-code"
              className="font-heading block text-[13px] font-semibold text-foreground"
            >
              كود جهة التوظيف
            </label>

            <input
              id="entity-code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="DHUM2024"
              autoComplete="off"
              spellCheck={false}
              dir="ltr"
              aria-describedby="code-help"
              className="focus-ring mt-3 h-14 w-full rounded-md border border-input bg-background px-4 text-center font-mono text-[20px] font-medium tracking-[0.18em] text-foreground uppercase transition-shadow placeholder:font-normal placeholder:tracking-[0.14em] placeholder:text-muted-foreground/50"
            />

            <button
              type="submit"
              disabled={!normalized}
              className="focus-ring mt-4 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary text-[14px] font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              ابدأ التقديم
              <Icon name="chevLeft" size={15} />
            </button>

            {/* <p
              id="code-help"
              className="mt-4 border-t border-border pt-4 text-[12px] leading-[1.9] text-muted-foreground"
            >
              ليس لدي كود —{" "}
              <button
                type="button"
                onClick={() => navigate("/contact")}
                className="focus-ring cursor-pointer rounded font-medium text-primary underline underline-offset-2"
              >
                اطلبه من الجهة أو تواصل معنا
              </button>
            </p> */}
          </form>
        </section>

        {/* ── Entry points for the two other audiences ────────────── */}
        <section id="entry" className="scroll-mt-8 pb-16 lg:pb-24">
          <SectionRule label="دخول الجهات" />

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <EntryPoint
              icon="users"
              title="مكاتب التوظيف"
              desc="أضف مرشحيك، تابع حالة طلباتهم، واحصل على كود الجهة الخاص بمكتبك."
              action="دخول المكاتب"
              onClick={() => navigate("/login")}
            />
            <EntryPoint
              icon="building2"
              title="الشركات الباحثة"
              desc="تصفّح قاعدة المرشحين وفلترها بالقطاع والدرجة المهنية والتخصص."
              action="دخول الشركات"
              onClick={() => navigate("/client/login")}
            />
          </div>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────── */}
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center justify-between gap-3 px-5 py-6 text-[12px] text-muted-foreground sm:flex-row sm:px-8">
          <span>© {new Date().getFullYear()} منصة ضم — نظام التوظيف</span>
          <button
            onClick={() => navigate("/contact")}
            className="focus-ring cursor-pointer rounded font-medium transition-colors hover:text-foreground"
          >
            اتصل بنا
          </button>
        </div>
      </footer>
    </div>
  )
}
