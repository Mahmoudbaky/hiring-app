import { useWatch, type UseFormReturn } from "react-hook-form"
import { z } from "zod"
import {
  useDepartments,
  useGeneralSpecialties,
  useProfessionalGrades,
} from "@/hooks/useCareers"
import type { SubmitApplicationBody } from "@/types/api"

/* ── Shared schema ────────────────────────────────────────────────── */
export const applicationSchema = z.object({
  hiringCompanyCode: z.string().trim().min(1, "كود الشركة مطلوب"),
  applicant: z.object({
    name: z.string().trim().min(1, "الاسم مطلوب"),
    email: z.email("بريد إلكتروني غير صالح"),
    phone: z.string().min(1, "رقم الجوال مطلوب"),
    gender: z.enum(["male", "female"]).optional(),
    dateOfBirth: z.string().optional(),
    nationality: z.string().optional(),
  }),
  qualificationTypeId: z.string().optional(),
  qualificationYear: z.string().optional(),
  jobProfile: z.object({
    departmentId: z.string().optional(),
    professionalGradeId: z.string().optional(),
    generalSpecialtyId: z.string().optional(),
    yearsOfExperience: z.string().optional(),
    additionalInfo: z.string().optional(),
  }),
  cvUrl: z.string().optional(),
})

export type ApplicationValues = z.infer<typeof applicationSchema>

export const applicationDefaults = (
  hiringCompanyCode = ""
): ApplicationValues => ({
  hiringCompanyCode,
  cvUrl: "",
  qualificationTypeId: "",
  qualificationYear: "",
  applicant: {
    name: "",
    email: "",
    phone: "",
    gender: undefined,
    dateOfBirth: "",
    nationality: "",
  },
  jobProfile: {
    departmentId: "",
    professionalGradeId: "",
    generalSpecialtyId: "",
    yearsOfExperience: "",
    additionalInfo: "",
  },
})

/** Form values → POST /requests body. Empty strings become undefined. */
export function toApplicationBody(v: ApplicationValues): SubmitApplicationBody {
  const jp = v.jobProfile
  return {
    hiringCompanyCode: v.hiringCompanyCode,
    cvUrl: v.cvUrl || undefined,
    applicant: {
      ...v.applicant,
      dateOfBirth: v.applicant.dateOfBirth || undefined,
      nationality: v.applicant.nationality || undefined,
    },
    qualifications: v.qualificationTypeId
      ? [
          {
            qualificationTypeId: v.qualificationTypeId,
            yearObtained: v.qualificationYear
              ? parseInt(v.qualificationYear, 10)
              : undefined,
          },
        ]
      : [],
    jobProfile: {
      departmentId: jp.departmentId || undefined,
      professionalGradeId: jp.professionalGradeId || undefined,
      generalSpecialtyId: jp.generalSpecialtyId || undefined,
      yearsOfExperience: jp.yearsOfExperience || undefined,
      additionalInfo: jp.additionalInfo || undefined,
    },
  }
}

/** Resolve department/grade/specialty names for summary screens. */
export function useJobLabels(form: UseFormReturn<ApplicationValues>) {
  const { data: departments = [] } = useDepartments()
  const departmentId =
    useWatch({ control: form.control, name: "jobProfile.departmentId" }) ||
    undefined
  const { data: grades = [] } = useProfessionalGrades(departmentId)
  const { data: specialties = [] } = useGeneralSpecialties(departmentId)
  return (v: ApplicationValues) => {
    const dept = departments.find((d) => d.id === v.jobProfile.departmentId)
    const grade = grades.find((g) => g.id === v.jobProfile.professionalGradeId)
    const specialty = specialties.find(
      (s) => s.id === v.jobProfile.generalSpecialtyId
    )
    return {
      jobLabel: [dept?.name, grade?.name].filter(Boolean).join(" — "),
      specialtyLabel: specialty?.name ?? "",
    }
  }
}
