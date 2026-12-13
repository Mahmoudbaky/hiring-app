import { Suspense, useState } from "react"
import { Loader2 } from "lucide-react"
import { Outlet } from "react-router-dom"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { AppSidebar, SidebarContent } from "@/components/layout/app-sidebar"
import { AppTopbar } from "@/components/layout/app-topbar"
import { useApp } from "@/context/AppContext"
import { useBrandTheme } from "@/themes/brands"

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user } = useApp()
  // Hiring company users see their company's brand theme, if it has one.
  useBrandTheme(user?.role === "company_user" ? user.companyThemeKey : null)

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar />

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-[280px] max-w-[85vw] gap-0 border-0 p-0 sm:max-w-[280px]"
        >
          <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <AppTopbar onMenuClick={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1680px] flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense
            fallback={
              <div
                role="status"
                className="flex min-h-[50vh] items-center justify-center"
              >
                <Loader2
                  className="size-7 animate-spin text-primary"
                  aria-hidden="true"
                />
                <span className="sr-only">جاري التحميل…</span>
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
