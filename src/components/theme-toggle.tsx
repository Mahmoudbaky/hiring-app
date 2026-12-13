import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/components/theme-provider"
import { useActiveBrand } from "@/themes/brands"

function useIsDark() {
  const { theme } = useTheme()
  return (
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  )
}

export function ThemeToggle({ className }: { className?: string }) {
  const { setTheme } = useTheme()
  const isDark = useIsDark()
  // Brand themes are light-only.
  const brand = useActiveBrand()
  if (brand) return null

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-lg"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "تفعيل المظهر الفاتح" : "تفعيل المظهر الداكن"}
      className={cn("rounded-full", className)}
    >
      {isDark ? <Sun /> : <Moon />}
    </Button>
  )
}
