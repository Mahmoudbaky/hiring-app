import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2, Info, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  AuthHeading,
  PasswordInput,
  authInputClass,
} from "@/components/layout/auth-layout"
import { useApp, type Portal } from "@/context/AppContext"

const loginSchema = z.object({
  email: z.email("البريد الإلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
  remember: z.boolean(),
})

type LoginValues = z.infer<typeof loginSchema>

interface LoginFormProps {
  portal: Portal
  /** Where to go after a successful sign-in */
  redirectTo: string
  title: string
  description: string
  badge?: string
  icon?: React.ReactNode
  emailPlaceholder?: string
  submitLabel?: string
  /** Admin login uses the dark "ink" button */
  submitVariant?: "default" | "ink"
  /** Query suffix for the verify-otp link (client accounts verify separately) */
  verifyType?: "client"
  /** Rendered under the submit button (sign-up link, portal switch…) */
  footer?: React.ReactNode
}

export function LoginForm({
  portal,
  redirectTo,
  title,
  description,
  badge,
  icon,
  emailPlaceholder = "name@company.com",
  submitLabel = "تسجيل الدخول",
  submitVariant = "default",
  verifyType,
  footer,
}: LoginFormProps) {
  const { login } = useApp()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const justVerified = searchParams.get("verified") === "1"

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = async (values: LoginValues) => {
    try {
      await login(portal, values.email, values.password, values.remember)
      navigate(redirectTo, { replace: true })
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "حدث خطأ غير متوقع",
      })
    }
  }

  const needsVerification = errors.root?.message?.includes("تأكيد")
  const verifyHref = `/verify-otp?email=${encodeURIComponent(form.getValues("email"))}${
    verifyType ? `&type=${verifyType}` : ""
  }`

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-[22px]"
      >
        <AuthHeading
          title={title}
          description={description}
          badge={badge}
          icon={icon}
        />

        {justVerified && !errors.root && (
          <p
            role="status"
            className="tone-emerald flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
          >
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            تم تأكيد بريدك بنجاح، سجّل الدخول للمتابعة.
          </p>
        )}

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>البريد الإلكتروني</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  placeholder={emailPlaceholder}
                  className={`${authInputClass} text-end`}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>كلمة المرور</FormLabel>
              <FormControl>
                <PasswordInput
                  autoComplete="current-password"
                  placeholder="أدخل كلمة المرور"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="remember"
          render={({ field }) => (
            <FormItem className="flex-row items-center gap-2.5">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={(v) => field.onChange(v === true)}
                  className="size-5"
                />
              </FormControl>
              <FormLabel className="text-sm font-normal">
                تذكرني على هذا الجهاز
              </FormLabel>
            </FormItem>
          )}
        />

        {errors.root && (
          <div
            role="alert"
            className="tone-rose flex flex-col gap-1.5 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
          >
            <span className="flex items-center gap-2">
              <Info className="size-4 shrink-0" aria-hidden="true" />
              {errors.root.message}
            </span>
            {needsVerification && (
              <Link
                to={verifyHref}
                className="text-[13px] underline underline-offset-2"
              >
                تأكيد بريدك الإلكتروني الآن
              </Link>
            )}
          </div>
        )}

        <Button
          type="submit"
          size="xl"
          variant={submitVariant}
          disabled={isSubmitting}
          className={submitVariant === "default" ? "shadow-cta" : undefined}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              جاري تسجيل الدخول…
            </>
          ) : (
            submitLabel
          )}
        </Button>

        {footer}
      </form>
    </Form>
  )
}

/** "ليس لديك حساب؟ إنشاء حساب" */
export function SignUpPrompt({
  to,
  question = "ليس لديك حساب؟",
  action = "إنشاء حساب",
}: {
  to: string
  question?: string
  action?: string
}) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {question}{" "}
      <Link
        to={to}
        className="font-extrabold text-brand-soft-foreground hover:underline"
      >
        {action}
      </Link>
    </p>
  )
}
