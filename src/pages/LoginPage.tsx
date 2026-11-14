import { Search } from "lucide-react"
import { AuthLayout, PortalSwitchLink } from "@/components/layout/auth-layout"
import { LoginForm, SignUpPrompt } from "@/components/auth/login-form"

export function LoginPage() {
  return (
    <AuthLayout
      panel={{
        eyebrow: "منصة إدارة التوظيف",
        lead: "أدر طلبات التوظيف من",
        highlight: "مكان",
        tail: "واحد",
        description:
          "راجع المتقدمين، صنّف السير الذاتية، وانشر الوظائف الجديدة. كل ما تحتاجه لبناء فريقك في واجهة واحدة بسيطة.",
      }}
    >
      <LoginForm
        portal="hiring"
        redirectTo="/incoming"
        title="تسجيل الدخول"
        description="أدخل بيانات حساب شركتك للمتابعة."
        footer={
          <>
            <SignUpPrompt to="/register" />
            <PortalSwitchLink
              to="/client/login"
              icon={<Search className="size-4 text-[oklch(0.5_0.13_155)]" />}
            >
              شركة باحثة عن موظفين؟ سجّل الدخول من هنا
            </PortalSwitchLink>
          </>
        }
      />
    </AuthLayout>
  )
}
