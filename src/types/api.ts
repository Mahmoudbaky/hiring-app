/** Public company card returned by GET /companies/public/:code */
export interface PublicCompany {
  companyName: string;
  uniqueCode: string;
  logo: string | null;
  phoneNumber: string | null;
  address: string | null;
  managerName: string | null;
  /** Brand theme key (see src/themes/brands.ts); null = default theme. */
  themeKey?: string | null;
}

/** Published job ad returned by GET /jobs/public */
export interface PublicJob {
  id: string;
  adTitle: string;
  adType: 'remote' | 'on_site' | 'hybrid';
  salaryFrom: number | null;
  salaryTo: number | null;
  description: string | null;
  deadline: string | null;
  createdAt: string;
}

/** Body for POST /requests (self-apply) */
export interface SubmitApplicationBody {
  jobAdId?: string;
  hiringCompanyCode: string;
  cvUrl?: string;
  applicant: {
    name: string;
    email: string;
    phone: string;
    gender?: 'male' | 'female';
    dateOfBirth?: string;
    nationality?: string;
    currentJobLocation?: string;
  };
  qualifications: {
    qualificationTypeId?: string;
    yearObtained?: number;
    instituteName?: string;
  }[];
  jobProfile?: {
    departmentId?: string;
    professionalGradeId?: string;
    generalSpecialtyId?: string;
    yearsOfExperience?: string;
    additionalInfo?: string;
  };
}

/** Response from POST /requests (self-apply) */
export interface SubmitApplicationResponse {
  id: string;
  referenceNumber: string | null;
  status: string;
  createdAt: string;
}

export type RequestStatus =
  | "new"
  | "review"
  | "shortlisted"
  | "interview"
  | "rejected"
  | "hired";

/** Full job request returned by GET /requests */
export interface JobRequest {
  id: string;
  status: RequestStatus;
  submissionType: "self" | "manual";
  cvUrl: string | null;
  notes: string | null;
  isViewedByAdmin: boolean;
  referenceNumber: string | null;
  yearsOfExperience: string | null;
  createdAt: string;
  updatedAt: string;
  applicant: {
    id: string;
    name: string;
    email: string;
    phone: string;
    gender: "male" | "female" | null;
    nationality: string | null;
    currentJobLocation: string | null;
  };
  jobAd: {
    id: string;
    adTitle: string;
  } | null;
  company: {
    id: string;
    companyName: string;
  };
  department: { id: string; name: string } | null;
  professionalGrade: { id: string; name: string } | null;
  generalSpecialty: { id: string; name: string } | null;
  assignedClientCompany: { id: string; companyName: string } | null;
  qualifications: { id: string; name: string }[];
}

/** Full request detail returned by GET /requests/:id (includes qualifications) */
export interface JobRequestDetail extends Omit<JobRequest, "applicant" | "qualifications" | "assignedClientCompany"> {
  applicant: JobRequest["applicant"] & {
    dateOfBirth: string | null;
    nationality: string | null;
  };
  yearsOfExperience: string | null;
  additionalInfo: string | null;
  department: { id: string; name: string } | null;
  professionalGrade: { id: string; name: string } | null;
  generalSpecialty: { id: string; name: string } | null;
  assignedClientCompany: { id: string; companyName: string } | null;
  qualifications: {
    id: string;
    yearObtained: number | null;
    instituteName: string | null;
    typeName: string | null;
  }[];
}

/** Qualification type option from /settings/qualification-types */
export interface QualificationType {
  id: string;
  name: string;
  isActive: boolean;
}

/** Department from /settings/departments */
export interface Department {
  id: string;
  name: string;
  hasExtraSpecialties: boolean;
  isActive: boolean;
  createdAt: string;
}

/** Professional grade from /settings/professional-grades */
export interface ProfessionalGrade {
  id: string;
  name: string;
  departmentId: string;
  isActive: boolean;
  createdAt: string;
}

/** General specialty from /settings/general-specialties */
export interface GeneralSpecialty {
  id: string;
  name: string;
  departmentId: string;
  isActive: boolean;
  createdAt: string;
}

/** Wrapped response envelope from backend utils/response.ts */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  timestamp: string;
}

/** Authenticated job ad returned by GET /jobs */
export interface JobAd {
  id: string;
  adTitle: string;
  adType: 'remote' | 'on_site' | 'hybrid';
  salaryFrom: number | null;
  salaryTo: number | null;
  description: string | null;
  isPublished: boolean;
  deadline: string | null;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Job title option from GET /settings/job-titles */
export interface JobTitle {
  id: string;
  title: string;
  isActive: boolean;
}

/** Hiring company from GET /companies */
export interface HiringCompany {
  id: string;
  companyName: string;
  uniqueCode: string;
  phoneNumber: string | null;
  address: string | null;
  managerName: string | null;
  companyRecord: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Body for POST /requests/manual (authenticated company_user or super_admin) */
export interface ManualApplicationBody {
  jobAdId: string;
  companyId?: string;
  cvUrl?: string;
  applicant: {
    name: string;
    email: string;
    phone: string;
    gender?: 'male' | 'female';
    dateOfBirth?: string;
    currentJobLocation?: string;
  };
  qualifications: {
    qualificationTypeId?: string;
    yearObtained?: number;
    instituteName?: string;
  }[];
}

/** Body for POST /companies */
export interface CreateCompanyBody {
  companyName: string;
  companyRecord?: string;
  managerName?: string;
  phoneNumber?: string;
  address?: string;
}

/** User from GET /users.
 *  Super admin gets the cross-portal shape (companyType/companyId/companyName/role);
 *  a company user gets their own hiring users (hiringCompanyId, no role/companyType). */
export interface CompanyUser {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  isFrozen: boolean;
  role?: 'super_admin' | 'company_user' | 'client_company_user';
  companyType?: 'hiring' | 'client';
  companyId?: string | null;
  companyName?: string | null;
  hiringCompanyId?: string | null;
  createdAt: string;
}

/** Body for POST /users */
export interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  phoneNumber?: string;
  hiringCompanyId?: string;
}

/** Admin (super admin) account from GET /admin-users */
export interface AdminUser {
  id: string;
  name: string;
  email: string;
  isFrozen: boolean;
  createdAt: string;
}

/** Body for POST /admin-users */
export interface CreateAdminBody {
  name: string;
  email: string;
  password: string;
}

/** Body for POST /settings/job-titles */
export interface CreateJobTitleBody {
  title: string;
}

/** Body for POST /settings/qualification-types */
export interface CreateQualificationTypeBody {
  name: string;
}

/** Body for POST /settings/departments */
export interface CreateDepartmentBody {
  name: string;
  hasExtraSpecialties?: boolean;
}

/** Body for POST /settings/professional-grades */
export interface CreateProfessionalGradeBody {
  name: string;
  departmentId: string;
}

/** Body for POST /settings/general-specialties */
export interface CreateGeneralSpecialtyBody {
  name: string;
  departmentId: string;
}

/** Body for POST /jobs (super_admin only) */
export interface CreateJobBody {
  adTitle: string;
  jobTitleId?: string | null;
  adType: 'remote' | 'on_site' | 'hybrid';
  salaryFrom?: number;
  salaryTo?: number;
  description?: string;
  isPublished: boolean;
  deadline?: string | null;
}

/** Dashboard data from GET /api/dashboard */
export interface DashboardStats {
  totalRequests: number;
  totalRequestsTrend: number | null;
  underReview: number;
  scheduledInterviews: number;
  rejected: number;
}

export interface DashboardChartEntry {
  date: string;
  new: number;
  shortlisted: number;
  rejected: number;
}

export interface DashboardDepartment {
  departmentId: string;
  name: string;
  count: number;
}

export interface DashboardRecentRequest {
  id: string;
  status: RequestStatus;
  submissionType: "self" | "manual";
  referenceNumber: string | null;
  createdAt: string;
  applicant: { id: string; name: string; email: string; phone: string };
  jobAd: { id: string; adTitle: string } | null;
}

export interface DashboardData {
  stats: DashboardStats;
  chart: DashboardChartEntry[];
  topDepartments: DashboardDepartment[];
  recentRequests: DashboardRecentRequest[];
}

/** Body for POST /contact (public) */
export interface SubmitContactBody {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

/** Contact message from GET /contact (super admin only) */
export interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
