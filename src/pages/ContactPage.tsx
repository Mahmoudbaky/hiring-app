import { useState } from "react"
import {
  ArrowLeft,
  Check,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  Smartphone,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { PublicFooter, PublicHeader } from "@/components/layout/public-header"
import { FieldGrid, FormField } from "@/components/common/form-section"
import { useSubmitContact } from "@/hooks/useContact"

const ADDRESS = "المملكة العربية السعودية - مكة المكرمة - حي الزاهر"

const CONTACT_INFO = [
  {
    label: "الهاتف",
    value: "+966 12 542 0029",
    href: "tel:+966125420029",
    icon: Phone,
    ltr: true,
  },
  {
    label: "الجوال",
    value: "+966 55 442 444",
    href: "tel:+96655442444",
    icon: Smartphone,
    ltr: true,
  },
  {
    label: "البريد الالكتروني",
    value: "Contact@Ainaa.Sa",
    href: "mailto:Contact@Ainaa.Sa",
    icon: Mail,
    ltr: true,
  },
  {
    label: "العنوان",
    value: ADDRESS,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`,
    icon: MapPin,
    ltr: false,
  },
]

const EMPTY = { fullName: "", email: "", phone: "", subject: "", message: "" }
type ContactForm = typeof EMPTY

export function ContactPage() {
  const [form, setForm] = useState<ContactForm>(EMPTY)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")

  const { mutate: submit, isPending } = useSubmitContact(() => {
    setSent(true)
    setForm(EMPTY)
  })

  const set =
    (key: keyof ContactForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }))
      setError("")
    }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, v.trim()])
    ) as ContactForm
    if (Object.values(trimmed).some((v) => !v)) {
      setError("يرجى تعبئة جميع الحقول المطلوبة")
      return
    }
    submit(trimmed, {
      onError: () => setError("تعذّر إرسال الرسالة، يرجى المحاولة مجدداً"),
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />

      <section className="mx-auto flex max-w-[1200px] flex-col gap-3 px-4 pt-6 pb-10 sm:px-6">
        <h1 className="text-[38px] font-extrabold sm:text-5xl">
          اتصل <span className="text-highlight">بنا</span>
        </h1>
        <p className="text-[17px] text-muted-foreground">
          راسلنا وسيتم الرد عليك في أسرع وقت
        </p>
      </section>

      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-5 px-4 pb-16 sm:px-6 lg:flex-row">
        <aside className="bg-dots flex w-full flex-col gap-3.5 rounded-[28px] p-6 sm:p-7 lg:max-w-[400px] lg:flex-1">
          <h2 className="mb-1 text-xl font-extrabold">معلومات التواصل</h2>
          {CONTACT_INFO.map(({ label, value, href, icon: Icon, ltr }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noreferrer" : undefined}
              className="flex items-center gap-3.5 rounded-[18px] bg-card p-3.5 transition-colors outline-none hover:bg-card/80 focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-brand-soft text-brand-soft-foreground">
                <Icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[12.5px] text-muted-foreground">
                  {label}
                </span>
                <span
                  dir={ltr ? "ltr" : undefined}
                  className="text-[15px] font-bold [overflow-wrap:anywhere]"
                >
                  {value}
                </span>
              </span>
            </a>
          ))}
          <a
            href={CONTACT_INFO[3].href}
            target="_blank"
            rel="noreferrer"
            className="flex w-fit items-center gap-1.5 rounded-md px-1 py-2 text-sm font-bold outline-none hover:text-brand-soft-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            عرض العنوان على الخريطة
            <ArrowLeft className="size-4" aria-hidden="true" />
          </a>
        </aside>

        <div className="w-full min-w-0 rounded-[28px] border border-border bg-card p-6 sm:p-8 lg:flex-[2]">
          {sent ? (
            <div
              className="flex flex-col items-center gap-4 py-10 text-center"
              role="status"
            >
              <span className="tone-emerald flex size-16 items-center justify-center rounded-full">
                <Check className="size-7" aria-hidden="true" />
              </span>
              <h2 className="text-2xl font-extrabold">تم إرسال رسالتك</h2>
              <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
                شكراً لتواصلك معنا، سيتم الرد عليك في أسرع وقت ممكن.
              </p>
              <Button
                variant="outline"
                size="lg"
                onClick={() => setSent(false)}
              >
                إرسال رسالة أخرى
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-[18px]"
            >
              <FieldGrid min={240}>
                <FormField label="الاسم رباعي" htmlFor="c-name" required full>
                  <Input
                    id="c-name"
                    autoComplete="name"
                    value={form.fullName}
                    onChange={set("fullName")}
                  />
                </FormField>
                <FormField label="البريد الإلكتروني" htmlFor="c-email" required>
                  <Input
                    id="c-email"
                    type="email"
                    dir="ltr"
                    autoComplete="email"
                    placeholder="name@example.com"
                    className="text-end"
                    value={form.email}
                    onChange={set("email")}
                  />
                </FormField>
                <FormField label="رقم الهاتف" htmlFor="c-phone" required>
                  <Input
                    id="c-phone"
                    type="tel"
                    dir="ltr"
                    autoComplete="tel"
                    placeholder="+966 5X XXX XXXX"
                    className="text-end"
                    value={form.phone}
                    onChange={set("phone")}
                  />
                </FormField>
                <FormField
                  label="عنوان الرسالة"
                  htmlFor="c-subject"
                  required
                  full
                >
                  <Input
                    id="c-subject"
                    value={form.subject}
                    onChange={set("subject")}
                  />
                </FormField>
              </FieldGrid>
              <FormField label="الرسالة" htmlFor="c-message" required>
                <Textarea
                  id="c-message"
                  rows={6}
                  className="min-h-[150px]"
                  value={form.message}
                  onChange={set("message")}
                />
              </FormField>

              {error && (
                <p
                  role="alert"
                  className="tone-rose rounded-xl border px-4 py-3 text-sm font-bold"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                className="self-start"
                disabled={isPending}
              >
                {isPending ? <Loader2 className="animate-spin" /> : null}
                {isPending ? "جاري الإرسال…" : "إرسال الرسالة"}
                {!isPending && <Send />}
              </Button>
            </form>
          )}
        </div>
      </div>

      <PublicFooter />
    </div>
  )
}
