import { AuthLayout } from "@/components/layout/auth-layout"
import { RegisterForm } from "@/components/auth/register-form"

export function RegisterPage() {
  return (
    <AuthLayout
      wide
      panel={{
        eyebrow: "منصة إدارة التوظيف",
        lead: "ابدأ رحلة التوظيف مع",
        highlight: "شركتك",
        description:
          "أنشئ حساب شركتك في دقيقتين. راجع المتقدمين، صنّف السير الذاتية، وانشر الوظائف الجديدة من واجهة واحدة بسيطة.",
      }}
    >
      <RegisterForm companyType="hiring" />
    </AuthLayout>
  )
}
