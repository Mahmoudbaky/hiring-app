import { useNavigate } from "react-router-dom"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Info, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PhoneInput } from "@/components/ui/phone-input"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { FieldGrid } from "@/components/common/form-section"
import {
  AuthHeading,
  PasswordInput,
  PortalSwitchLink,
} from "@/components/layout/auth-layout"
import { SignUpPrompt } from "@/components/auth/login-form"
import { useApp } from "@/context/AppContext"

const schema = z
  .object({
    companyName: z.string().trim().min(1, "اسم الجهة مطلوب"),
    companyRecord: z.string().optional(),
    managerName: z.string().optional(),
    userPhone: z.string().optional(),
    address: z.string().optional(),
    name: z.string().trim().min(1, "اسم المستخدم مطلوب"),
    email: z.email("البريد الإلكتروني غير صالح"),
    password: z.string().min(8, "كلمة المرور يجب أن تكون 8 أحرف على الأقل"),
    confirmPassword: z.string().min(1, "يرجى تأكيد كلمة المرور"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "كلمتا المرور غير متطابقتين",
  })

type Values = z.infer<typeof schema>

const COPY = {
  hiring: {
    title: "إنشاء حساب جديد",
    namePlaceholder: "مثال: شركة الأفق للتقنية",
    loginPath: "/login",
    switchPath: "/client/register",
    switchLabel: "شركة باحثة عن موظفين؟ أنشئ حساباً من هنا",
    badge: undefined,
  },
  client: {
    title: "إنشاء حساب شركة باحثة",
    namePlaceholder: "مثال: شركة الأفق للتوظيف",
    loginPath: "/client/login",
    switchPath: "/register",
    switchLabel: "جهة توظيف؟ أنشئ حساباً من هنا",
    badge: "الشركات الباحثة",
  },
} as const

function Legend({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <legend className="flex items-center gap-2 px-2 text-[15px] font-extrabold">
      <span className="flex size-[26px] items-center justify-center rounded-[9px] bg-brand-soft text-[13px] text-brand-soft-foreground">
        {n}
      </span>
      {children}
    </legend>
  )
}

export function RegisterForm({
  companyType,
}: {
  companyType: "hiring" | "client"
}) {
  const { register } = useApp()
  const navigate = useNavigate()
  const copy = COPY[companyType]

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: "",
      companyRecord: "",
      managerName: "",
      userPhone: "",
      address: "",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  })
  const { isSubmitting, errors } = form.formState

  const onSubmit = async (v: Values) => {
    try {
      await register({
        companyType,
        companyName: v.companyName,
        address: v.address || undefined,
        managerName: v.managerName || undefined,
        companyRecord: v.companyRecord || undefined,
        name: v.name,
        email: v.email,
        password: v.password,
        userPhoneNumber: v.userPhone || undefined,
      })
      navigate(
        `/verify-otp?email=${encodeURIComponent(v.email)}&type=${companyType}`,
        {
          replace: true,
        }
      )
    } catch (err) {
      form.setError("root", {
        message: err instanceof Error ? err.message : "حدث خطأ غير متوقع",
      })
    }
  }

  const fieldset =
    "m-0 flex flex-col gap-4 rounded-3xl border border-border p-5 sm:p-[22px]"

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-6"
      >
        <AuthHeading
          title={copy.title}
          badge={copy.badge}
          description="أدخل بيانات شركتك ومعلومات المسؤول لإنشاء الحساب."
        />

        <fieldset className={fieldset}>
          <Legend n={1}>معلومات الشركة</Legend>
          <FieldGrid min={220} className="gap-x-3.5 gap-y-4">
            <FormField
              control={form.control}
              name="companyName"
              render={({ field }) => (
                <FormItem className="col-span-full">
                  <FormLabel required>اسم الجهة</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={copy.namePlaceholder}
                      autoComplete="organization"
                      className="bg-surface"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="companyRecord"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>رقم الترخيص</FormLabel>
                  <FormControl>
                    <Input
                      dir="ltr"
                      className="bg-surface text-end"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="managerName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>اسم المفوض</FormLabel>
                  <FormControl>
                    <Input className="bg-surface" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="userPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>رقم الهاتف</FormLabel>
                  <FormControl>
                    <PhoneInput
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      className="bg-surface"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>العنوان</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="المدينة، الحي"
                      className="bg-surface"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </FieldGrid>
        </fieldset>

        <fieldset className={fieldset}>
          <Legend n={2}>بيانات المستخدم</Legend>
          <FieldGrid min={220} className="gap-x-3.5 gap-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="col-span-full">
                  <FormLabel required>اسم المستخدم</FormLabel>
                  <FormControl>
                    <Input
                      autoComplete="name"
                      className="bg-surface"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="col-span-full">
                  <FormLabel required>البريد الإلكتروني</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      dir="ltr"
                      autoComplete="email"
                      placeholder="name@company.com"
                      className="bg-surface text-end"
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
                  <FormLabel required>كلمة المرور</FormLabel>
                  <FormControl>
                    <PasswordInput
                      autoComplete="new-password"
                      placeholder="8 أحرف على الأقل"
                      className="h-[50px] text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>تأكيد كلمة المرور</FormLabel>
                  <FormControl>
                    <PasswordInput
                      autoComplete="new-password"
                      placeholder="أعد إدخال كلمة المرور"
                      className="h-[50px] text-sm"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </FieldGrid>
        </fieldset>

        {errors.root && (
          <p
            role="alert"
            className="tone-rose flex items-center gap-2 rounded-2xl border px-4 py-3 text-[13.5px] font-bold"
          >
            <Info className="size-4 shrink-0" aria-hidden="true" />
            {errors.root.message}
          </p>
        )}

        <Button
          type="submit"
          size="xl"
          className="shadow-cta"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" />
              جاري إنشاء الحساب…
            </>
          ) : (
            "إنشاء الحساب"
          )}
        </Button>

        <p className="text-center text-[13px] leading-[1.8] text-muted-foreground">
          بالنقر على «إنشاء الحساب» أنت توافق على شروط الخدمة وسياسة الخصوصية.
        </p>
        <SignUpPrompt
          to={copy.loginPath}
          question="لديك حساب بالفعل؟"
          action="تسجيل الدخول"
        />
        <PortalSwitchLink to={copy.switchPath}>
          {copy.switchLabel}
        </PortalSwitchLink>
      </form>
    </Form>
  )
}
