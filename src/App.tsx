import { lazy, Suspense, useRef } from "react"
import { Navigate, Outlet, Route, Routes } from "react-router-dom"
import { Loader2 } from "lucide-react"
import { DashboardLayout } from "@/layouts/DashboardLayout"
import { useApp } from "@/context/AppContext"

/** Route-level code splitting for named page exports. */
const page = <K extends string>(
  load: () => Promise<Record<K, React.ComponentType>>,
  name: K
) => lazy(() => load().then((m) => ({ default: m[name] })))

const HomePage = page(() => import("@/pages/HomePage"), "HomePage")
const ApplyPage = page(() => import("@/pages/ApplyPage"), "ApplyPage")
const ContactPage = page(() => import("@/pages/ContactPage"), "ContactPage")
const CompanyCardPage = page(
  () => import("@/pages/CompanyCardPage"),
  "CompanyCardPage"
)
const LoginPage = page(() => import("@/pages/LoginPage"), "LoginPage")
const RegisterPage = page(() => import("@/pages/RegisterPage"), "RegisterPage")
const ClientLoginPage = page(
  () => import("@/pages/ClientLoginPage"),
  "ClientLoginPage"
)
const ClientRegisterPage = page(
  () => import("@/pages/ClientRegisterPage"),
  "ClientRegisterPage"
)
const AdminLoginPage = page(
  () => import("@/pages/AdminLoginPage"),
  "AdminLoginPage"
)
const VerifyOtpPage = page(
  () => import("@/pages/VerifyOtpPage"),
  "VerifyOtpPage"
)
const DashboardPage = page(
  () => import("@/pages/DashboardPage"),
  "DashboardPage"
)
const IncomingPage = page(() => import("@/pages/IncomingPage"), "IncomingPage")
const ManualApplyPage = page(
  () => import("@/pages/ManualApplyPage"),
  "ManualApplyPage"
)
const JobsPage = page(() => import("@/pages/JobsPage"), "JobsPage")
const ClientApplicantsPage = page(
  () => import("@/pages/ClientApplicantsPage"),
  "ClientApplicantsPage"
)
const CompaniesPage = page(
  () => import("@/pages/CompaniesPage"),
  "CompaniesPage"
)
const UsersPage = page(() => import("@/pages/UsersPage"), "UsersPage")
const AdminsPage = page(() => import("@/pages/AdminsPage"), "AdminsPage")
const SettingsPage = page(() => import("@/pages/SettingsPage"), "SettingsPage")
const ProfilePage = page(() => import("@/pages/ProfilePage"), "ProfilePage")
const ContactMessagesPage = page(
  () => import("@/pages/ContactMessagesPage"),
  "ContactMessagesPage"
)

function Spinner({ fullScreen }: { fullScreen?: boolean }) {
  return (
    <div
      role="status"
      className={
        fullScreen
          ? "flex min-h-screen items-center justify-center bg-background"
          : "flex min-h-[50vh] items-center justify-center"
      }
    >
      <Loader2
        className="size-8 animate-spin text-primary"
        aria-hidden="true"
      />
      <span className="sr-only">جاري التحميل…</span>
    </div>
  )
}

/* ── Super-admin-only route guard ─────────────────────────────────── */
function SuperAdminOnly() {
  const { user } = useApp()
  if (user?.role !== "super_admin") return <Navigate to="/dashboard" replace />
  return <Outlet />
}

/* ── Protected dashboard shell ────────────────────────────────────── */
const LOGIN_PATH = {
  super_admin: "/admin/login",
  company_user: "/login",
  client_company_user: "/client/login",
} as const

function AdminLayout() {
  const { loggedIn, authLoading, user } = useApp()
  // Remember the last signed-in role so that after logout (or session expiry)
  // we send the user back to the login page that matches their role.
  const lastRole = useRef(user?.role)
  if (user) lastRole.current = user.role
  if (authLoading) return <Spinner fullScreen />
  if (!loggedIn)
    return (
      <Navigate to={LOGIN_PATH[lastRole.current ?? "company_user"]} replace />
    )
  return <DashboardLayout />
}

export default function App() {
  const { loggedIn, authLoading, user } = useApp()
  const defaultHome =
    user?.role === "client_company_user" ? "/client-applicants" : "/incoming"

  // While the session check is in-flight, block rendering to avoid flicker
  if (authLoading) return <Spinner fullScreen />

  return (
    <Suspense fallback={<Spinner fullScreen />}>
      <Routes>
        {/* Public home page */}
        <Route path="/" element={<HomePage />} />

        {/* Redirect already-logged-in users away from auth pages */}
        <Route
          path="/login"
          element={
            loggedIn ? <Navigate to={defaultHome} replace /> : <LoginPage />
          }
        />
        <Route
          path="/register"
          element={
            loggedIn ? <Navigate to={defaultHome} replace /> : <RegisterPage />
          }
        />
        <Route
          path="/client/login"
          element={
            loggedIn ? (
              <Navigate to={defaultHome} replace />
            ) : (
              <ClientLoginPage />
            )
          }
        />
        <Route
          path="/client/register"
          element={
            loggedIn ? (
              <Navigate to={defaultHome} replace />
            ) : (
              <ClientRegisterPage />
            )
          }
        />
        <Route
          path="/admin/login"
          element={
            loggedIn ? <Navigate to="/dashboard" replace /> : <AdminLoginPage />
          }
        />

        {/* Protected admin routes */}
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/incoming" element={<IncomingPage />} />
          <Route path="/manual-apply" element={<ManualApplyPage />} />
          <Route path="/client-applicants" element={<ClientApplicantsPage />} />
          <Route path="/users" element={<UsersPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route element={<SuperAdminOnly />}>
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/companies" element={<CompaniesPage />} />
            <Route path="/admins" element={<AdminsPage />} />
            <Route path="/contact-messages" element={<ContactMessagesPage />} />
          </Route>
        </Route>

        {/* OTP verification — public, no auth guard */}
        <Route path="/verify-otp" element={<VerifyOtpPage />} />

        {/* Public routes — pages are self-contained */}
        <Route path="/apply" element={<ApplyPage />} />
        <Route path="/company/:code" element={<CompanyCardPage />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to={loggedIn ? defaultHome : "/"} replace />}
        />
      </Routes>
    </Suspense>
  )
}
