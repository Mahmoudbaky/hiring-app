export interface Option {
  value: string
  label: string
}

/** Shared option lists */
/** Stored as codes; older/free-text values fall through experienceLabel unchanged. */
export const EXPERIENCE_OPTIONS: Option[] = [
  { value: "less_than_1", label: "أقل من سنة" },
  { value: "1_3", label: "1 - 3 سنوات" },
  { value: "3_5", label: "3 - 5 سنوات" },
  { value: "5_10", label: "5 - 10 سنوات" },
  { value: "more_than_10", label: "أكثر من 10 سنوات" },
]

export function experienceLabel(value: string | null | undefined): string {
  if (!value) return ""
  return EXPERIENCE_OPTIONS.find((o) => o.value === value)?.label ?? value
}

export const GENDER_OPTIONS = [
  { value: "male" as const, label: "ذكر" },
  { value: "female" as const, label: "أنثى" },
]
