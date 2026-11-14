import { useEffect, useState } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { CheckCircle2, Info, Loader2, MailCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import { AuthHeading, AuthLayout } from "@/components/layout/auth-layout"
import { otpService } from "@/services/otp.service"

const OTP_LENGTH = 6
const RESEND_SECONDS = 60

function maskEmail(email: string): string {
  const [local, domain] = email.split("@")
  if (!local || !domain) return email
  const visible = local.slice(0, Math.min(3, local.length))
  return `${visible}${"*".repeat(Math.max(2, local.length - 3))}@${domain}`
}

function formatCountdown(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`
}

export function VerifyOtpPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const email = params.get("email") ?? ""
  // Which portal registered — decides where to send the user after verifying.
  const isClient = params.get("type") === "client"
  const loginPath = isClient ? "/client/login" : "/login"
  const registerPath = isClient ? "/client/register" : "/register"

  const [otp, setOtp] = useState("")
  const [verifying, setVerifying] = useState(false)
  const [error, setError] = useState("")
  // The OTP was just sent by registration, so start in cooldown.
  const [cooldown, setCooldown] = useState(RESEND_SECONDS)
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  useEffect(() => {
    if (cooldown <= 0) return
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [cooldown])

  async function verify(code: string) {
    if (code.length < OTP_LENGTH) {
      setError("أدخل الرمز المكوّن من 6 أرقام")
      return
    }
    setVerifying(true)
    setError("")
    try {
      await otpService.verify(email, code)
      navigate(`${loginPath}?verified=1`, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع")
      setOtp("")
    } finally {
      setVerifying(false)
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    void verify(otp)
  }

  async function resend() {
    setResending(true)
    setResendSuccess(false)
    setError("")
    try {
      await otpService.send(email)
      setResendSuccess(true)
      setCooldown(RESEND_SECONDS)
      setOtp("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "تعذّر إرسال الرمز")
    } finally {
      setResending(false)
    }
  }

  const panel = {
    eyebrow: "تأكيد الحساب",
    lead: "خطوة واحدة لتفعيل",
    highlight: "شركتك",
    description:
      "أرسلنا رمز تحقق إلى بريدك الإلكتروني. أدخله لتأكيد حساب شركتك وبدء استخدام المنصة.",
  }

  if (!email) {
    return (
      <AuthLayout panel={panel}>
        <div className="flex flex-col items-start gap-4">
          <AuthHeading
            title="رابط غير صالح"
            description="لم نتمكن من تحديد البريد الإلكتروني المراد تأكيده."
          />
          <Button asChild variant="outline" size="lg">
            <Link to={registerPath}>إنشاء حساب</Link>
          </Button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout panel={panel}>
      <form
        onSubmit={submit}
        noValidate
        className="flex max-w-[440px] flex-col gap-6"
      >
        <AuthHeading
          icon={
            <span className="mb-2 flex size-[60px] items-center justify-center rounded-[20px] bg-brand-soft text-brand-soft-foreground">
              <MailCheck className="size-7" aria-hidden="true" />
            </span>
          }
          title="تأكيد البريد الإلكتروني"
          description={
            <>
              أرسلنا رمزاً مكوناً من 6 أرقام إلى{" "}
              <span dir="ltr" className="font-extrabold text-foreground">
                {maskEmail(email)}
              </span>
            </>
          }
        />

        <InputOTP
          maxLength={OTP_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          value={otp}
          onChange={(v) => {
            setOtp(v)
            setError("")
          }}
          onComplete={(code: string) => void verify(code)}
          disabled={verifying}
          autoFocus
          aria-label="رمز التحقق المكوّن من 6 أرقام"
          containerClassName="w-full"
          dir="ltr"
        >
          <InputOTPGroup className="grid w-full grid-cols-6 gap-2.5">
            {Array.from({ length: OTP_LENGTH }, (_, i) => (
              <InputOTPSlot
                key={i}
                index={i}
                aria-invalid={!!error || undefined}
                className="h-16 w-auto rounded-2xl border-[1.5px] border-input bg-card font-mono text-[26px] font-bold not-empty:border-brand-dashed not-empty:bg-brand-soft/40 first:rounded-2xl first:border-l-[1.5px] last:rounded-2xl data-[active=true]:border-primary data-[active=true]:ring-ring/40"
              />
            ))}
          </InputOTPGroup>
        </InputOTP>

        {error && (
          <p
            role="alert"
            className="tone-rose flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
          >
            <Info className="size-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )}
        {resendSuccess && !error && (
          <p
            role="status"
            className="tone-emerald flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
          >
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            تم إرسال رمز جديد
          </p>
        )}

        <Button
          type="submit"
          size="xl"
          className="shadow-cta"
          disabled={verifying || otp.length < OTP_LENGTH}
        >
          {verifying ? (
            <>
              <Loader2 className="animate-spin" />
              جاري التحقق…
            </>
          ) : (
            "تأكيد الحساب"
          )}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-3.5 text-sm">
          <span className="text-muted-foreground">لم تستلم الرمز؟</span>
          {cooldown > 0 ? (
            <span
              className="font-bold text-muted-foreground"
              aria-live="polite"
            >
              إعادة الإرسال بعد{" "}
              <span dir="ltr" className="font-mono text-brand-soft-foreground">
                {formatCountdown(cooldown)}
              </span>
            </span>
          ) : (
            <Button
              type="button"
              variant="link"
              onClick={resend}
              disabled={resending}
              className="h-auto font-bold"
            >
              {resending ? "جاري الإرسال…" : "إعادة إرسال الرمز"}
            </Button>
          )}
        </div>

        <Link
          to={registerPath}
          className="self-center rounded-md p-2.5 text-sm font-bold outline-none hover:text-brand-soft-foreground focus-visible:ring-3 focus-visible:ring-ring"
        >
          العودة للتسجيل
        </Link>
      </form>
    </AuthLayout>
  )
}
