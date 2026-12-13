import { useState } from "react"
import { NavLink } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import {
  BarChart3,
  Briefcase,
  Building2,
  Check,
  Copy,
  Link2,
  Mail,
  Settings,
  ShieldCheck,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BrandMark } from "@/components/brand"
import { useApp, type AuthUser } from "@/context/AppContext"
import { useActiveBrand } from "@/themes/brands"
import { REQUESTS_QUERY_KEY } from "@/hooks/useRequests"
import { CONTACT_QUERY_KEY } from "@/hooks/useContact"
import { requestsService } from "@/services/requests.service"
import { contactService } from "@/services/contact.service"

type Role = AuthUser["role"]

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  roles: Role[]
  badge?: "unseenRequests" | "unreadMessages"
}

const ALL: Role[] = ["super_admin", "company_user", "client_company_user"]

const NAV: NavItem[] = [
  {
    to: "/incoming",
    label: "طلبات التوظيف",
    icon: Briefcase,
    roles: ["super_admin", "company_user"],
    badge: "unseenRequests",
  },
  {
    to: "/manual-apply",
    label: "إضافة طلب يدوي",
    icon: UserPlus,
    roles: ["super_admin", "company_user"],
  },
  {
    to: "/client-applicants",
    label: "قاعدة المرشحين",
    icon: Users,
    roles: ["client_company_user"],
  },
  {
    to: "/dashboard",
    label: "لوحة المعلومات",
    icon: BarChart3,
    roles: ["super_admin", "company_user"],
  },
  {
    to: "/companies",
    label: "الشركات",
    icon: Building2,
    roles: ["super_admin"],
  },
  {
    to: "/users",
    label: "المستخدمون",
    icon: Users,
    roles: ["super_admin", "company_user"],
  },
  {
    to: "/admins",
    label: "المشرفون",
    icon: ShieldCheck,
    roles: ["super_admin"],
  },
  {
    to: "/contact-messages",
    label: "رسائل التواصل",
    icon: Mail,
    roles: ["super_admin"],
    badge: "unreadMessages",
  },
  { to: "/settings", label: "الإعدادات", icon: Settings, roles: ALL },
]

function useNavBadges(role: Role | undefined) {
  const canSeeRequests = role === "super_admin" || role === "company_user"
  const requests = useQuery({
    queryKey: REQUESTS_QUERY_KEY,
    queryFn: requestsService.list,
    staleTime: 30_000,
    enabled: canSeeRequests,
  })
  const messages = useQuery({
    queryKey: CONTACT_QUERY_KEY,
    queryFn: contactService.list,
    staleTime: 30_000,
    enabled: role === "super_admin",
  })
  return {
    // isViewedByAdmin tracks super-admin review, so only admins get this badge
    unseenRequests:
      role === "super_admin"
        ? (requests.data?.filter((r) => !r.isViewedByAdmin).length ?? 0)
        : 0,
    unreadMessages: messages.data?.filter((m) => !m.isRead).length ?? 0,
  }
}

function CompanyCodeCard({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const share = async () => {
    const url = `${window.location.origin}/company/${code}`
    if (navigator.share) {
      await navigator
        .share({ title: "بطاقة الشركة", text: code, url })
        .catch(() => {})
    } else {
      await navigator.clipboard.writeText(url)
    }
  }

  const btn =
    "flex h-[38px] flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-navy-border bg-navy text-[12.5px] font-bold text-navy-foreground outline-none transition-colors hover:bg-navy-border focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <div className="rounded-2xl border border-navy-border bg-navy-raised p-3.5">
      <span className="block text-[11px] font-bold text-navy-muted">
        الكود الفريد للمكتب
      </span>
      <span
        dir="ltr"
        className="mt-1 block text-end font-mono text-[19px] font-bold tracking-[2px] text-white"
      >
        {code}
      </span>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={copy} className={btn}>
          {copied ? (
            <Check className="size-3.5 text-[oklch(0.8_0.15_155)]" />
          ) : (
            <Copy className="size-3.5" />
          )}
          <span aria-live="polite">{copied ? "تم النسخ" : "نسخ"}</span>
        </button>
        <button type="button" onClick={share} className={btn}>
          <Link2 className="size-3.5" />
          مشاركة
        </button>
      </div>
    </div>
  )
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useApp()
  const queryClient = useQueryClient()
  const role = user?.role
  const badges = useNavBadges(role)
  const activeBrand = useActiveBrand()

  const isAdmin = role === "super_admin"
  const brand = isAdmin ? "ضم" : (user?.companyName ?? "ضم")
  const items = NAV.filter((n) => role && n.roles.includes(role))

  const prefetch = (to: string) => {
    if (to === "/incoming") {
      queryClient.prefetchQuery({
        queryKey: REQUESTS_QUERY_KEY,
        queryFn: requestsService.list,
        staleTime: 30_000,
      })
    }
  }

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto bg-navy px-4 py-6 text-white">
      <NavLink
        to="/"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl px-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {/* A brand theme's mark wins over an uploaded company logo */}
        {!isAdmin && !activeBrand && user?.companyLogo ? (
          <img
            src={user.companyLogo}
            alt=""
            className="size-10 shrink-0 rounded-[10px] object-cover"
          />
        ) : (
          <BrandMark />
        )}
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-base font-extrabold">{brand}</span>
          <span className="text-xs text-navy-muted">نظام التوظيف</span>
        </span>
      </NavLink>

      {user?.uniqueCode && role === "company_user" && (
        <CompanyCodeCard code={user.uniqueCode} />
      )}

      <nav aria-label="القائمة الرئيسية" className="flex flex-col gap-1">
        <span className="px-3 pt-2 pb-1 text-[11px] font-bold text-navy-muted">
          القائمة
        </span>
        {items.map(({ to, label, icon: Icon, badge }) => {
          const count = badge ? badges[badge] : 0
          return (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              onMouseEnter={() => prefetch(to)}
              className={({ isActive }) =>
                cn(
                  "flex h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive
                    ? "bg-primary font-bold text-white"
                    : "text-navy-foreground hover:bg-navy-raised hover:text-white"
                )
              }
            >
              <Icon
                className="size-[18px] shrink-0"
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <span className="flex-1">{label}</span>
              {count > 0 && (
                <span className="tabular flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-navy-border px-1.5 text-[11px] font-bold text-white">
                  <span className="sr-only">عدد العناصر الجديدة: </span>
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}

/** Desktop sidebar — fixed width, sticky. Mobile uses the same content inside a Sheet. */
export function AppSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 lg:block">
      <SidebarContent />
    </aside>
  )
}
