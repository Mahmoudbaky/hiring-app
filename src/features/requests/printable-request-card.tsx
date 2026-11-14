import { REQUEST_STATUS } from "@/lib/request-status"
import { experienceLabel } from "@/lib/options"
import type { JobRequest, JobRequestDetail } from "@/types/api"

/* Rendered off-screen and captured to an image for PDF export — uses fixed
   light colours on purpose so exports look the same in dark mode. */
function PrintField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-medium text-[#888]">{label}</span>
      <span className="text-[13px] font-medium text-[#1a1a1a]">
        {value || "—"}
      </span>
    </div>
  )
}

function PrintSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="border-t border-[#e5e5e5] px-6 py-4 first:border-t-0">
      <h3 className="mb-3 text-[11px] font-bold tracking-wide text-[#666]">
        {title}
      </h3>
      {children}
    </div>
  )
}

export function PrintableRequestCard({
  data,
}: {
  data: JobRequest | JobRequestDetail
}) {
  const dob =
    "dateOfBirth" in data.applicant ? data.applicant.dateOfBirth : null
  const additionalInfo = "additionalInfo" in data ? data.additionalInfo : null

  return (
    <div
      dir="rtl"
      className="w-[700px] bg-white"
      style={{ fontFamily: "'Almarai', sans-serif" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#e5e5e5] px-6 py-5">
        <div>
          <h2 className="text-[18px] font-bold text-[#1a1a1a]">
            {data.applicant.name}
          </h2>
          <p className="text-[12px] text-[#888]">{data.applicant.email}</p>
        </div>
        <span className="rounded-full bg-[#f3f0ff] px-3 py-1 text-[12px] font-semibold text-[#6d4fd1]">
          {REQUEST_STATUS[data.status].label}
        </span>
      </div>

      {/* Personal info */}
      <PrintSection title="البيانات الشخصية">
        <div className="grid grid-cols-2 gap-4">
          <PrintField label="الجوال" value={data.applicant.phone} />
          <PrintField
            label="الجنس"
            value={
              data.applicant.gender === "male"
                ? "ذكر"
                : data.applicant.gender === "female"
                  ? "أنثى"
                  : "—"
            }
          />
          {dob && <PrintField label="تاريخ الميلاد" value={dob} />}
          <PrintField
            label="الجنسية"
            value={data.applicant.nationality ?? "—"}
          />
          <PrintField
            label="مكان العمل الحالي"
            value={data.applicant.currentJobLocation ?? "—"}
          />
        </div>
      </PrintSection>

      {/* Application info */}
      <PrintSection title="تفاصيل الطلب">
        <div className="grid grid-cols-2 gap-4">
          <PrintField label="الوظيفة" value={data.jobAd?.adTitle ?? "—"} />
          <PrintField label="الشركة" value={data.company.companyName} />
          <PrintField
            label="نوع التقديم"
            value={data.submissionType === "self" ? "ذاتي" : "يدوي"}
          />
          <PrintField
            label="تاريخ التقديم"
            value={new Date(data.createdAt).toLocaleDateString("ar-SA")}
          />
          {data.referenceNumber && (
            <PrintField label="الرقم المرجعي" value={data.referenceNumber} />
          )}
          {data.assignedClientCompany && (
            <PrintField
              label="الشركة الباحثة"
              value={data.assignedClientCompany.companyName}
            />
          )}
        </div>
        {data.notes && (
          <div className="mt-3 rounded-md bg-[#f7f7f7] px-3 py-2">
            <p className="mb-1 text-[10px] text-[#888]">ملاحظات</p>
            <p className="text-[12.5px] text-[#1a1a1a]">{data.notes}</p>
          </div>
        )}
      </PrintSection>

      {/* Job profile */}
      {(data.department ||
        data.professionalGrade ||
        data.generalSpecialty ||
        data.yearsOfExperience) && (
        <PrintSection title="بيانات الوظيفة المطلوبة">
          <div className="grid grid-cols-2 gap-4">
            {data.department && (
              <PrintField label="القطاع" value={data.department.name} />
            )}
            {data.professionalGrade && (
              <PrintField
                label="الدرجة المهنية"
                value={data.professionalGrade.name}
              />
            )}
            {data.generalSpecialty && (
              <PrintField
                label="التخصص العام"
                value={data.generalSpecialty.name}
              />
            )}
            {data.yearsOfExperience && (
              <PrintField
                label="سنوات الخبرة"
                value={experienceLabel(data.yearsOfExperience)}
              />
            )}
          </div>
          {additionalInfo && (
            <div className="mt-3 rounded-md bg-[#f7f7f7] px-3 py-2">
              <p className="mb-1 text-[10px] text-[#888]">معلومات إضافية</p>
              <p className="text-[12.5px] text-[#1a1a1a]">{additionalInfo}</p>
            </div>
          )}
        </PrintSection>
      )}

      {/* Qualifications */}
      <PrintSection title="المؤهلات الأكاديمية">
        {data.qualifications.length === 0 ? (
          <p className="text-[12px] text-[#888]">لا توجد مؤهلات مسجلة</p>
        ) : (
          <div className="space-y-1.5">
            {data.qualifications.map((q) => {
              const isDetailQ = "typeName" in q
              const label = isDetailQ ? (q.typeName ?? "مؤهل أكاديمي") : q.name
              const meta = isDetailQ
                ? [q.yearObtained, q.instituteName].filter(Boolean).join(" · ")
                : ""
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between rounded-md border border-[#e5e5e5] px-3 py-2"
                >
                  <span className="text-[12.5px] font-medium text-[#1a1a1a]">
                    {label}
                  </span>
                  {meta && (
                    <span className="text-[11px] text-[#888]">{meta}</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </PrintSection>

      <div className="px-6 py-3 text-center text-[10px] text-[#aaa]">
        تم الإنشاء بتاريخ {new Date().toLocaleDateString("ar-SA")}
      </div>
    </div>
  )
}
