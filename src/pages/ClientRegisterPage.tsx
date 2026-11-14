import { AuthLayout } from "@/components/layout/auth-layout"
import { RegisterForm } from "@/components/auth/register-form"

export function ClientRegisterPage() {
  return (
    <AuthLayout
      wide
      panel={{
        eyebrow: "بوابة الشركات الباحثة",
        lead: "ابدأ في اختيار",
        highlight: "فريقك",
        description:
          "أنشئ حساب شركتك الباحثة في دقيقتين، وابدأ بتصفح المرشحين واختيار الأنسب لاحتياجاتك من واجهة واحدة بسيطة.",
      }}
    >
      <RegisterForm companyType="client" />
    </AuthLayout>
  )
}
