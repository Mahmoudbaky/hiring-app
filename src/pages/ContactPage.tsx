import { useState } from "react"
import { Icon } from "@/components/icons"
import { BrandLogo, Btn, DInput, DLabel, DTextarea } from "@/components/shell"
import { ThemeToggle } from "@/components/theme-toggle"
import { useSubmitContact } from "@/hooks/useContact"

/* ── Field wrapper ────────────────────────────────────────────────────
   Mirrors the react-hook-form FormItem spacing so this plain-state form
   reads identically to the apply form next to it. */
function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <DLabel required={required}>{label}</DLabel>
      {children}
    </div>
  )
}

/* ── Contact page ──────────────────────────────────────────────────────
   The page's only live job is the message form — the contact-info and
   map layout that used to sit beside it is switched off, so this is
   built as a single focused column rather than a form stranded next to
   empty space. */
export function ContactPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  })
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const { mutate: submit, isPending } = useSubmitContact(() => {
    setSent(true)
    setForm({ fullName: "", email: "", phone: "", subject: "", message: "" })
  })

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
    setError("")
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const { fullName, email, phone, subject, message } = form
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      setError("يرجى تعبئة جميع الحقول المطلوبة")
      return
    }
    submit({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    })
  }

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      {/* ── Header ─────────────────────────────────────────────────── */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 py-3.5 sm:px-8">
          <BrandLogo size={36} />
          <ThemeToggle size={16} />
        </div>
      </header>

      <main className="mx-auto max-w-[620px] px-5 py-14 sm:px-8 sm:py-16">
        {/* ── Page intro ───────────────────────────────────────────── */}
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="h-3 w-[3px] rounded-full bg-primary" />
            <span className="text-[12px] font-semibold text-primary">
              الدعم
            </span>
          </div>
          <h1 className="font-heading text-[27px] font-semibold text-foreground sm:text-[30px]">
            تواصل معنا
          </h1>
          <p className="mt-2 text-[13.5px] leading-[1.9] text-muted-foreground">
            راسلنا وسيتم الرد عليك في أسرع وقت ممكن.
          </p>
        </div>

        {/* ── Form card ────────────────────────────────────────────── */}
        <div className="rounded-xl border border-border bg-card p-6 elev-shadow sm:p-7">
          {sent ? (
            <div className="anim-pop flex flex-col items-center py-6 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[oklch(0.96_0.04_155)] text-[oklch(0.5_0.13_155)] dark:bg-[oklch(0.28_0.05_155)] dark:text-[oklch(0.75_0.13_155)]">
                <Icon name="check" size={24} strokeWidth={2.4} />
              </span>
              <h2 className="mt-5 font-heading text-[18px] font-semibold text-foreground">
                تم إرسال رسالتك
              </h2>
              <p className="mt-1.5 max-w-xs text-[13px] leading-[1.9] text-muted-foreground">
                سنتواصل معك في أقرب وقت ممكن.
              </p>
              <Btn
                variant="outline"
                className="mt-6 h-10"
                onClick={() => setSent(false)}
              >
                إرسال رسالة أخرى
              </Btn>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <Field label="الاسم رباعي" required>
                <DInput
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="أدخل اسمك الكامل"
                  icon={<Icon name="user" size={14} />}
                />
              </Field>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="البريد الإلكتروني" required>
                  <DInput
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    icon={<Icon name="mail" size={14} />}
                  />
                </Field>
                <Field label="رقم الهاتف" required>
                  <DInput
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="رقم الهاتف"
                    icon={<Icon name="phone" size={14} />}
                  />
                </Field>
              </div>

              <Field label="عنوان الرسالة" required>
                <DInput
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="بما يتعلق طلبك؟"
                />
              </Field>

              <Field label="الرسالة" required>
                <DTextarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="اكتب رسالتك هنا…"
                  rows={5}
                  className="min-h-0 resize-none"
                />
              </Field>

              {error && (
                <p className="flex items-center gap-1.5 text-[12.5px] text-destructive">
                  <Icon name="info" size={13} />
                  {error}
                </p>
              )}

              <Btn
                type="submit"
                disabled={isPending}
                size="lg"
                className="h-11 w-full"
              >
                <Icon name="send" size={14} />
                {isPending ? "جاري الإرسال…" : "إرسال الرسالة"}
              </Btn>
            </form>
          )}
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-[11.5px] text-muted-foreground">
          © {new Date().getFullYear()} منصة ضم — نظام التوظيف
        </div>
      </main>
    </div>
  )
}
