import { ShieldCheck } from "lucide-react"
import { AuthLayout } from "@/components/layout/auth-layout"
import { LoginForm } from "@/components/auth/login-form"

export function AdminLoginPage() {
  return (
    <AuthLayout
      panel={{
        eyebrow: "لوحة تحكم المشرف العام",
        lead: "مرحباً بك في",
        highlight: "مركز الإدارة",
        description:
          "أدر الشركات والوظائف والمتقدمين من مكان واحد. هذه الواجهة مخصصة للمشرفين العامين فقط.",
      }}
    >
      <LoginForm
        portal="admin"
        redirectTo="/dashboard"
        title="دخول المشرف العام"
        description="هذه الصفحة مخصصة للمشرفين العامين فقط."
        emailPlaceholder="admin@example.com"
        submitLabel="دخول"
        submitVariant="ink"
        icon={
          <span className="mb-1 flex size-[52px] items-center justify-center rounded-2xl bg-ink text-ink-foreground">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </span>
        }
      />
    </AuthLayout>
  )
}
