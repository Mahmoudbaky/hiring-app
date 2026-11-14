import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { BrandLogo } from "@/components/brand"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"

/** Simple header for inner public pages (apply, contact): logo + back-home pill. */
export function PublicHeader() {
  return (
    <header className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-5 sm:px-6">
      <BrandLogo />
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Button asChild variant="outline">
          <Link to="/">
            العودة للرئيسية
            <ArrowLeft />
          </Link>
        </Button>
      </div>
    </header>
  )
}

export function PublicFooter() {
  return (
    <footer className="mx-auto max-w-[1200px] px-4 py-9 text-[13px] text-muted-foreground sm:px-6">
      © {new Date().getFullYear()} ضم. جميع الحقوق محفوظة.
    </footer>
  )
}
