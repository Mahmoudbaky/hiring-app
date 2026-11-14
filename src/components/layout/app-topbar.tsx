import { useNavigate } from "react-router-dom"
import { Bell, LogOut, Menu, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { useApp } from "@/context/AppContext"

const ROLE_LABEL = {
  super_admin: "مشرف عام",
  company_user: "مستخدم الشركة",
  client_company_user: "الشركة الباحثة",
} as const

const LOGIN_PATH = {
  super_admin: "/admin/login",
  company_user: "/login",
  client_company_user: "/client/login",
} as const

export function AppTopbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { user, logout } = useApp()
  const navigate = useNavigate()
  const role = user?.role ?? "company_user"

  const handleLogout = async () => {
    const target = LOGIN_PATH[role]
    await logout()
    navigate(target, { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex min-h-[72px] items-center gap-2 border-b border-border bg-card/95 px-4 backdrop-blur supports-backdrop-filter:bg-card/80 sm:px-8">
      <Button
        variant="ghost"
        size="icon-lg"
        className="lg:hidden"
        aria-label="فتح القائمة"
        onClick={onMenuClick}
      >
        <Menu />
      </Button>

      <div className="flex-1" />

      <ThemeToggle className="rounded-xl" />
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="الإشعارات"
        className="relative"
      >
        <Bell />
        <span
          aria-hidden="true"
          className="absolute end-3 top-[11px] size-2 rounded-full bg-chart-1 ring-2 ring-card"
        />
      </Button>

      <span
        className="mx-2 hidden h-7 w-px bg-border sm:block"
        aria-hidden="true"
      />

      <DropdownMenu dir="rtl">
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring aria-expanded:bg-muted"
          >
            <span className="hidden flex-col items-end gap-0.5 sm:flex">
              <span className="text-sm font-bold">{user?.name ?? "—"}</span>
              <span className="text-xs text-muted-foreground">
                {ROLE_LABEL[role]}
              </span>
            </span>
            <Avatar
              name={user?.name ?? "؟"}
              src={user?.image}
              shape="circle"
              tone={role === "super_admin" ? "navy" : "slate"}
            />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" sideOffset={8} className="w-60">
          <DropdownMenuLabel className="flex flex-col gap-0.5 px-3 py-2">
            <span className="truncate text-sm font-bold">
              {user?.name ?? "—"}
            </span>
            <span
              dir="ltr"
              className="truncate text-end text-xs font-normal text-muted-foreground"
            >
              {user?.email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => navigate("/profile")}>
            <UserRound />
            الملف الشخصي
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
            <LogOut />
            تسجيل الخروج
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}
