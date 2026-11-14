import { useEffect, useRef } from "react"
import { useWatch, type UseFormReturn } from "react-hook-form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Combobox } from "@/components/ui/combobox"
import { PhoneInput } from "@/components/ui/phone-input"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { FieldGrid, Segmented } from "@/components/common/form-section"
import { OptionSelect } from "@/components/common/option-select"
import { DateField } from "@/components/common/date-field"
import { NATIONALITIES } from "@/lib/nationalities"
import { EXPERIENCE_OPTIONS, GENDER_OPTIONS } from "@/lib/options"
import {
  useDepartments,
  useGeneralSpecialties,
  useProfessionalGrades,
  useQualificationTypes,
} from "@/hooks/useCareers"
import type { ApplicationValues } from "./application-schema"

const QUALIFICATION_YEARS = Array.from({ length: 50 }, (_, i) => {
  const y = String(new Date().getFullYear() - i)
  return { value: y, label: y }
})

// Both apply forms extend ApplicationValues; fields are addressed by the shared names.
type AnyApplicationForm = UseFormReturn<ApplicationValues>

/* ── Personal + qualification fields ──────────────────────────────── */
export function PersonalFields({ form }: { form: AnyApplicationForm }) {
  const { data: qualificationTypes = [] } = useQualificationTypes()
  return (
    <FieldGrid>
      <FormField
        control={form.control}
        name="applicant.name"
        render={({ field }) => (
          <FormItem className="col-span-full">
            <FormLabel required>الاسم الكامل</FormLabel>
            <FormControl>
              <Input
                placeholder="أدخل الاسم الكامل"
                autoComplete="name"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="applicant.phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>رقم الجوال</FormLabel>
            <FormControl>
              <PhoneInput value={field.value} onChange={field.onChange} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="applicant.email"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>البريد الإلكتروني</FormLabel>
            <FormControl>
              <Input
                type="email"
                dir="ltr"
                autoComplete="email"
                placeholder="name@example.com"
                className="text-end"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="applicant.nationality"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الجنسية</FormLabel>
            <FormControl>
              <Combobox
                value={field.value ?? ""}
                onChange={field.onChange}
                options={NATIONALITIES}
                placeholder="اختر الجنسية"
                searchPlaceholder="ابحث عن جنسية…"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="applicant.dateOfBirth"
        render={({ field }) => (
          <FormItem>
            <FormLabel>تاريخ الميلاد</FormLabel>
            <FormControl>
              <DateField
                value={field.value}
                onChange={field.onChange}
                placeholder="اختر تاريخ الميلاد"
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="applicant.gender"
        render={({ field }) => (
          <FormItem>
            <FormLabel>الجنس</FormLabel>
            <Segmented
              label="الجنس"
              value={field.value}
              onChange={field.onChange}
              options={GENDER_OPTIONS}
            />
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="qualificationTypeId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>أعلى مؤهل علمي</FormLabel>
            <FormControl>
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                placeholder="اختر المؤهل"
                options={qualificationTypes.map((q) => ({
                  value: q.id,
                  label: q.name,
                }))}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="qualificationYear"
        render={({ field }) => (
          <FormItem>
            <FormLabel>سنة الحصول على المؤهل</FormLabel>
            <FormControl>
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                placeholder="مثال: 2018"
                options={QUALIFICATION_YEARS}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </FieldGrid>
  )
}

/* ── Sector → grade → specialty cascade + experience ──────────────── */
export function JobFields({ form }: { form: AnyApplicationForm }) {
  const { data: departments = [] } = useDepartments()
  const departmentId =
    useWatch({ control: form.control, name: "jobProfile.departmentId" }) ||
    undefined
  const department = departments.find((d) => d.id === departmentId)
  const hasExtra = department?.hasExtraSpecialties ?? false
  const { data: grades = [] } = useProfessionalGrades(departmentId)
  const { data: specialties = [] } = useGeneralSpecialties(departmentId)

  // Clear dependent selects when the department changes
  const prev = useRef(departmentId)
  useEffect(() => {
    if (prev.current !== departmentId) {
      form.setValue("jobProfile.professionalGradeId", "")
      form.setValue("jobProfile.generalSpecialtyId", "")
      prev.current = departmentId
    }
  }, [departmentId, form])

  return (
    <FieldGrid>
      <FormField
        control={form.control}
        name="jobProfile.departmentId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>القطاع</FormLabel>
            <FormControl>
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                placeholder="اختر القطاع"
                options={departments.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
      {hasExtra && (
        <>
          <FormField
            control={form.control}
            name="jobProfile.professionalGradeId"
            render={({ field }) => (
              <FormItem className="anim-chain">
                <FormLabel>الدرجة المهنية</FormLabel>
                <FormControl>
                  <OptionSelect
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="اختر الدرجة"
                    options={grades.map((g) => ({
                      value: g.id,
                      label: g.name,
                    }))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="jobProfile.generalSpecialtyId"
            render={({ field }) => (
              <FormItem className="anim-chain">
                <FormLabel>التخصص العام</FormLabel>
                <FormControl>
                  <OptionSelect
                    value={field.value}
                    onValueChange={field.onChange}
                    placeholder="اختر التخصص"
                    options={specialties.map((s) => ({
                      value: s.id,
                      label: s.name,
                    }))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </>
      )}
      <FormField
        control={form.control}
        name="jobProfile.yearsOfExperience"
        render={({ field }) => (
          <FormItem>
            <FormLabel>سنوات الخبرة</FormLabel>
            <FormControl>
              <OptionSelect
                value={field.value}
                onValueChange={field.onChange}
                placeholder="اختر سنوات الخبرة"
                options={EXPERIENCE_OPTIONS}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </FieldGrid>
  )
}

/** Free-text extra info (rendered separately so layouts can place it). */
export function AdditionalInfoField({
  form,
  label = "أخرى (معلومات إضافية اختيارية)",
  placeholder = "أي معلومات إضافية تود إضافتها مثل شهادات، مهارات، أو ملاحظات خاصة...",
}: {
  form: AnyApplicationForm
  label?: string
  placeholder?: string
}) {
  return (
    <FormField
      control={form.control}
      name="jobProfile.additionalInfo"
      render={({ field }) => (
        <FormItem className="flex-1">
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Textarea
              rows={5}
              placeholder={placeholder}
              className="min-h-[150px] flex-1"
              {...field}
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
