import { Users } from "lucide-react"
import { AuthLayout, PortalSwitchLink } from "@/components/layout/auth-layout"
import { LoginForm, SignUpPrompt } from "@/components/auth/login-form"

export function ClientLoginPage() {
  return (
    <AuthLayout
      panel={{
        eyebrow: "بوابة الشركات الباحثة",
        lead: "تصفّح أفضل",
        highlight: "المرشحين",
        description:
          "استعرض قاعدة المرشحين المشتركة، واختر من يناسب احتياجات شركتك، وتابع حالة كل مرشح من واجهة واحدة.",
      }}
    >
      <LoginForm
        portal="client"
        redirectTo="/client-applicants"
        verifyType="client"
        badge="الشركات الباحثة"
        title="دخول الشركات الباحثة"
        description="أدخل بيانات حساب شركتك الباحثة للمتابعة."
        footer={
          <>
            <SignUpPrompt to="/client/register" />
            <PortalSwitchLink
              to="/login"
              icon={<Users className="size-4 text-[oklch(0.5_0.13_230)]" />}
            >
              جهة توظيف؟ سجّل الدخول من هنا
            </PortalSwitchLink>
          </>
        }
      />
    </AuthLayout>
  )
}
