export function nationalityFlag(nat: string | null): string {
  if (!nat) return ""
  const n = nat.trim()
  if (n.includes("مصر")) return "🇪🇬"
  if (n.includes("سعودي") || n.includes("السعودية")) return "🇸🇦"
  if (n.includes("إمارات") || n.includes("إماراتي")) return "🇦🇪"
  if (n.includes("أردن") || n.includes("أردني")) return "🇯🇴"
  if (n.includes("كويت") || n.includes("كويتي")) return "🇰🇼"
  if (n.includes("يمن") || n.includes("يمني")) return "🇾🇪"
  if (n.includes("عراق") || n.includes("عراقي")) return "🇮🇶"
  if (n.includes("سوريا") || n.includes("سوري")) return "🇸🇾"
  if (n.includes("لبنان") || n.includes("لبناني")) return "🇱🇧"
  if (n.includes("مغرب") || n.includes("مغربي")) return "🇲🇦"
  if (n.includes("تونس") || n.includes("تونسي")) return "🇹🇳"
  if (n.includes("ليبيا") || n.includes("ليبي")) return "🇱🇾"
  if (n.includes("فلسطين") || n.includes("فلسطيني")) return "🇵🇸"
  if (n.includes("باكستان") || n.includes("باكستاني")) return "🇵🇰"
  if (n.includes("الهند") || n.includes("هندي")) return "🇮🇳"
  if (n.includes("سودان") || n.includes("سوداني")) return "🇸🇩"
  return ""
}

export function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  const hours = Math.floor(mins / 60)
  const days = Math.floor(hours / 24)
  const weeks = Math.floor(days / 7)
  const months = Math.floor(days / 30)
  if (mins < 1) return "الآن"
  if (mins < 60) return `منذ ${mins} دقيقة`
  if (hours < 24) return `منذ ${hours} ساعة`
  if (days === 1) return "منذ يوم"
  if (days < 7) return `منذ ${days} أيام`
  if (weeks === 1) return "منذ أسبوع"
  if (weeks < 5) return `منذ ${weeks} أسابيع`
  if (months === 1) return "منذ شهر"
  return `منذ ${months} أشهر`
}

export const genderLabel = (g: "male" | "female" | null | undefined) =>
  g === "male" ? "ذكر" : g === "female" ? "أنثى" : "—"

export const sourceLabel = (t: "self" | "manual") =>
  t === "self" ? "ذاتي" : "يدوي"
