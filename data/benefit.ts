// ============================================================================
// Central Benefit Types, Seed Data (11 Policies) & Unified LocalStorage Store
// ============================================================================

export type ClaimStatus =
  | "pending_document"
  | "pending_hr"
  | "approved_hr"
  | "rejected_hr"
  | "pending_fin"
  | "approved_fin"
  | "rejected_fin"
  | "success";

export const WAITING_FINANCE_STATUSES: readonly ClaimStatus[] = [
  "approved_hr",
  "pending_fin",
  "approved_fin",
];

export const REJECTED_CLAIM_STATUSES: readonly ClaimStatus[] = [
  "rejected_hr",
  "rejected_fin",
];

export function isWaitingFinanceStatus(status: ClaimStatus): boolean {
  return (
    status === "approved_hr" ||
    status === "pending_fin" ||
    status === "approved_fin"
  );
}

export function isRejectedClaimStatus(status: ClaimStatus): boolean {
  return status === "rejected_hr" || status === "rejected_fin";
}

export function isApprovedOrPaidStatus(status: ClaimStatus): boolean {
  return isWaitingFinanceStatus(status) || status === "success";
}

export function normalizeClaimStatus(rawStatus: unknown): ClaimStatus {
  if (rawStatus === "approved") return "approved_hr";
  if (rawStatus === "rejected") return "rejected_hr";
  switch (rawStatus) {
    case "pending_document":
    case "pending_hr":
    case "approved_hr":
    case "rejected_hr":
    case "pending_fin":
    case "approved_fin":
    case "rejected_fin":
    case "success":
      return rawStatus;
    default:
      return "pending_hr";
  }
}

export type ClaimAsMode = "self" | "family" | "employee";

export type BenefitDashboardGroupId =
  | "medical"
  | "family"
  | "learning"
  | "lifestyle";

export interface BenefitDashboardGroup {
  id: BenefitDashboardGroupId;
  title: string;
  defaultBudgetLimit: number;
}

export const BENEFIT_DASHBOARD_GROUPS: BenefitDashboardGroup[] = [
  {
    id: "medical",
    title: "ด้านการรักษาพยาบาลและสุขภาพพนักงาน",
    defaultBudgetLimit: 300_000,
  },
  {
    id: "family",
    title: "ด้านครอบครัวและเงินช่วยเหลือ",
    defaultBudgetLimit: 400_000,
  },
  {
    id: "learning",
    title: "ด้านการเรียนรู้และพัฒนาทักษะ",
    defaultBudgetLimit: 200_000,
  },
  {
    id: "lifestyle",
    title: "ด้านไลฟ์สไตล์และเทคโนโลยี",
    defaultBudgetLimit: 200_000,
  },
];

export const CLAIM_AS_LABELS: Record<ClaimAsMode, string> = {
  self: "ตนเอง",
  family: "ครอบครัว",
  employee: "เบิกแทนพนักงาน",
};

export interface BenefitSubLimit {
  label: string;
  maxAmount: number;
}

export interface BenefitPolicy {
  id: string;
  name: string; // ชื่อสวัสดิการ (ตรงกับ benefitCategory)
  maxAmount: number | number[] | null; // วงเงินสูงสุด (ตัวเลข หรือ Array กรณีหลายระดับ)
  amountUnit: "per_time" | "per_year" | "lifetime"; // เงื่อนไขวงเงิน
  maxCount: number | null; // จำนวนครั้งสูงสุด (null = ไม่จำกัดครั้ง)
  countUnit: "per_year" | "lifetime" | "unlimited"; // เงื่อนไขจำนวนครั้ง
  subLimits?: BenefitSubLimit[];
}

export interface BenefitPolicyConfig extends BenefitPolicy {
  code: string;
  category: string; // ชื่อหมวดหมู่ (ตรงกับ BENEFIT_DASHBOARD_GROUPS.title)
  dashboardGroup: BenefitDashboardGroupId;
  subtitle: string;
  maxPerTimeText: string;
  limitPerTime: string;
  eligibleGroup: string;
  requiredDocs: string;
  requiredDocsList: string[];
  attachmentLabel?: string;
  claimAs: string;
  allowedClaimAs: ClaimAsMode[];
  formType: string;
  duration: "range" | "permanent";
  startDate?: string;
  endDate?: string;
  description?: string;
  quotaType?: "ต่อครั้ง" | "ต่อปี" | "ตลอดอายุงาน" | string;
  maxPerTimeAmount?: string;
  maxTimesPerYear?: string;
  maxPerYearAmount?: string;
  budgetLimit: number; // วงเงินงบประมาณประจำปีต่อสวัสดิการ (ใช้ร่วมกันระหว่าง Finance & Manager)
  active: boolean;
}

export const benefitsData: Benefits[] = [
  {
    claimId: "CLM-2611-0001",
    empCode: "CS-001",
    empName: "นาย ปฏิพัทธ์ สร้างตั้น",
    department: "ฝ่ายบริการลูกค้า",
    benefitCategory: "ทุนสอบ Certifications",
    benefitId: "BEN-05",
    claimType: "ตนเอง",
    requestDate: "02/11/2569",
    amountRequested: 4500.0,
    amountLimit: 5000,
    status: "pending_hr",
    statusNote: null,
    details: {
      position: "เจ้าหน้าที่บริการลูกค้า",
      departmentName: "ฝ่ายบริการลูกค้า",
      phone: "081-234-5678",
      certificateName: "AWS Certified Cloud Practitioner",
      instituteName: "Amazon Web Services",
      documentDate: "30/10/2569",
      receiptDate: "30/10/2569",
      reason: "สอบ Certificate เพื่อนำมาใช้ในสายงาน",
    },
    attachments: ["cert_aws_result_cs001.pdf", "receipt_aws_cs001.jpg"],
    approver: null,
    approvedAmount: 0,
    cutoffdate: "30/10/2569",
    disbursement: null,
  },
  {
    claimId: "CLM-2609-0001",
    empCode: "CS-001",
    empName: "นาย ปฏิพัทธ์ สร้างตั้น",
    department: "ฝ่ายบริการลูกค้า",
    benefitCategory: "ค่ากิจกรรมนันทนาการ",
    benefitId: "BEN-08",
    claimType: "ตนเอง",
    requestDate: "02/09/2569",
    amountRequested: 1200.0,
    amountLimit: 3000,
    status: "success",
    statusNote: null,
    details: {
      documentDate: "27/08/2569",
      reason: "เกม MarioKart เพื่อผ่อนคลาย",
    },
    attachments: ["ใบรับรองสุขภาพจิต.pdf", "receipt_MarioKart.jpg"],
    approver: "นางสาว นันทิดา สวยงาม",
    approvedAmount: 1200,
    cutoffdate: "30/08/2569",
    disbursement: "15/09/2569",
  },
  {
    claimId: "CLM-2611-0002",
    empCode: "CS-002",
    empName: "นางสาว จอร์จ ซาร่า",
    department: "ฝ่ายบริการลูกค้า",
    benefitCategory: "สวัสดิการน้ำท่วม",
    benefitId: "BEN-01",
    claimType: "ตนเอง",
    requestDate: "03/11/2569",
    amountRequested: 5000.0,
    amountLimit: 5000,
    status: "approved_hr",
    statusNote: "อนุมัติแล้ว รอโอนเงินรอบบัญชีถัดไป",
    details: {
      position: "เจ้าหน้าที่บริการลูกค้า",
      departmentName: "ฝ่ายบริการลูกค้า",
      phone: "082-345-6789",
      floodImpactLevel: 2,
      impactStartDate: "25/10/2569",
      impactEndDate: "01/11/2569",
      addressType: "ตรงกับทะเบียนประวัติพนักงาน",
      receiptDate: "01/11/2569",
      reason: "น้ำท่วมเข้าภายในตัวบ้านชั้น 1 ทำให้เฟอร์นิเจอร์เสียหาย",
    },
    attachments: ["flood_photo1_cs002.jpg", "flood_photo2_cs002.jpg"],
    approver: "อริยา ติรณะประกิจ",
    approvedAmount: 5000.0,
    cutoffdate: "30/10/2569",
    disbursement: null,
  },
  {
    claimId: "CLM-2611-0003",
    empCode: "CS-003",
    empName: "นาย สมชาย ใจดี",
    department: "ฝ่ายบริการลูกค้า",
    benefitCategory: "ค่ารักษาพยาบาล (พนักงาน)",
    benefitId: "BEN-02",
    claimType: "ตนเอง",
    requestDate: "05/11/2569",
    amountRequested: 1000.0,
    amountLimit: 5000,
    status: "pending_hr",
    statusNote: "พนักงานต้องนำส่งใบเสร็จตัวจริงให้ HR ภายในวันที่ 20",
    details: {
      position: "เจ้าหน้าที่เทคนิค",
      departmentName: "ฝ่ายบริการลูกค้า",
      phone: "083-456-7890",
      medicalType: "OPD",
      documentDate: "04/11/2569",
      receiptDate: "04/11/2569",
      reason: "ไข้หวัด (OPD) รพ. ศิริราช",
    },
    attachments: ["medical_cert_cs003.pdf", "receipt_hospital_cs003.jpg"],
    approver: null,
    approvedAmount: 0,
    cutoffdate: "30/10/2569",
    disbursement: null,
  },
  {
    claimId: "CLM-2611-0004",
    empCode: "CS-001",
    empName: "นาย ปฏิพัทธ์ สร้างตั้น",
    department: "ฝ่ายบริการลูกค้า",
    benefitCategory: "ค่ารักษาพยาบาล (ครอบครัว)",
    benefitId: "BEN-03",
    claimType: "ครอบครัว",
    requestDate: "10/11/2569",
    amountRequested: 2000.0,
    amountLimit: 5000,
    status: "rejected_hr",
    statusNote: "ไม่อนุมัติ เนื่องจากใช้สิทธิ์วงเงินของปีนี้ครบแล้ว",
    details: {
      position: "เจ้าหน้าที่บริการลูกค้า",
      departmentName: "ฝ่ายบริการลูกค้า",
      phone: "081-234-5678",
      familyMemberName: "นาย สมศักดิ์ สร้างตั้น (บิดา)",
      medicalType: "OPD",
      documentDate: "09/11/2569",
      receiptDate: "09/11/2569",
      reason: "พาบิดาไปตรวจสุขภาพประจำปี",
    },
    attachments: ["receipt_family_opd_cs001.jpg"],
    approver: "HR Manager",
    approvedAmount: 0,
    cutoffdate: "30/11/2569",
    disbursement: null,
  },
];

export function formatAllowedClaimAsText(modes: ClaimAsMode[]): string {
  if (!modes || modes.length === 0) return CLAIM_AS_LABELS.self;
  return modes.map((m) => CLAIM_AS_LABELS[m]).join(", ");
}

export function getDashboardGroupTitle(groupId: BenefitDashboardGroupId): string {
  return (
    BENEFIT_DASHBOARD_GROUPS.find((g) => g.id === groupId)?.title ??
    BENEFIT_DASHBOARD_GROUPS[0].title
  );
}

/**
 * ซิงก์ข้อความสรุปบนการ์ด HR จากข้อมูลโครงสร้างตัวเลขจริงของสวัสดิการ
 */
export function formatPolicySummaryFields(
  policy: BenefitPolicyConfig
): BenefitPolicyConfig {
  const unitSuffix =
    policy.amountUnit === "per_time"
      ? "บ./ครั้ง"
      : policy.amountUnit === "per_year"
        ? "บ./ปี"
        : "บ.";

  const quotaTypeLabel =
    policy.amountUnit === "per_time"
      ? "ต่อครั้ง"
      : policy.amountUnit === "per_year"
        ? "ต่อปี"
        : "ตลอดอายุงาน";

  let subtitle = policy.subtitle;
  let maxPerTimeText = policy.maxPerTimeText;
  let limitPerTime = policy.limitPerTime;

  if (Array.isArray(policy.maxAmount) && policy.maxAmount.length > 0) {
    const minAmt = Math.min(...policy.maxAmount);
    const maxAmt = Math.max(...policy.maxAmount);
    subtitle = `เบิกได้ ${minAmt.toLocaleString("en-US")} - ${maxAmt.toLocaleString("en-US")} ${unitSuffix}`;
    maxPerTimeText = `สูงสุด ${maxAmt.toLocaleString("en-US")} บาท/ครั้ง`;
    limitPerTime = `${policy.maxAmount.map((a) => a.toLocaleString("en-US")).join(" / ")} บาท`;
  } else if (typeof policy.maxAmount === "number" && policy.maxAmount > 0) {
    subtitle = `เบิกได้ไม่เกิน ${policy.maxAmount.toLocaleString("en-US")} ${unitSuffix}`;
    maxPerTimeText =
      policy.amountUnit === "per_time"
        ? `สูงสุด ครั้งละ ${policy.maxAmount.toLocaleString("en-US")} บาท`
        : policy.amountUnit === "per_year"
          ? `สูงสุด ปีละ ${policy.maxAmount.toLocaleString("en-US")} บาท`
          : `สูงสุด ${policy.maxAmount.toLocaleString("en-US")} บาท`;
    limitPerTime = `${policy.maxAmount.toLocaleString("en-US")} บาท`;
  } else if (policy.subLimits && policy.subLimits.length > 0) {
    const maxSub = Math.max(...policy.subLimits.map((s) => s.maxAmount));
    subtitle = policy.subLimits
      .map((s) => `${s.label} ${s.maxAmount.toLocaleString("en-US")} บ.`)
      .join(" / ");
    maxPerTimeText = `สูงสุด ${maxSub.toLocaleString("en-US")} บาท`;
    limitPerTime = `สูงสุด ${maxSub.toLocaleString("en-US")} บาท`;
  } else if (policy.maxCount && policy.countUnit === "per_year") {
    subtitle = `เบิกได้ไม่เกิน ${policy.maxCount} ครั้ง/ปี (ตามจริง)`;
    maxPerTimeText = `${policy.maxCount} ครั้ง/ปี`;
    limitPerTime = "ตามใบเสร็จจริง";
  }

  const docsList = (
    policy.requiredDocsList && policy.requiredDocsList.length > 0
      ? policy.requiredDocsList
      : (policy.requiredDocs || "")
          .split(",")
          .map((d) => d.trim())
          .filter(Boolean)
  );

  const allowedClaimAs: ClaimAsMode[] =
    policy.allowedClaimAs && policy.allowedClaimAs.length > 0
      ? Array.from(new Set(policy.allowedClaimAs))
      : ["self"];

  const categoryTitle = getDashboardGroupTitle(policy.dashboardGroup);

  return {
    ...policy,
    category: categoryTitle,
    subtitle,
    maxPerTimeText,
    limitPerTime,
    requiredDocsList: docsList,
    requiredDocs: docsList.join(", "),
    allowedClaimAs,
    claimAs: formatAllowedClaimAsText(allowedClaimAs),
    quotaType: quotaTypeLabel,
    maxPerTimeAmount:
      typeof policy.maxAmount === "number"
        ? `${policy.maxAmount.toLocaleString("en-US")} บาท`
        : Array.isArray(policy.maxAmount)
          ? policy.maxAmount.map((a) => a.toLocaleString("en-US")).join(", ")
          : policy.maxPerTimeAmount || "ตามเงื่อนไข",
    maxTimesPerYear:
      policy.maxCount !== null && policy.maxCount !== undefined
        ? `${policy.maxCount} ครั้ง`
        : "ไม่จำกัด",
    maxPerYearAmount:
      policy.amountUnit === "per_year" && typeof policy.maxAmount === "number"
        ? `${policy.maxAmount.toLocaleString("en-US")} บาท`
        : policy.amountUnit === "per_time" &&
            typeof policy.maxAmount === "number" &&
            policy.maxCount
          ? `${(policy.maxAmount * policy.maxCount).toLocaleString("en-US")} บาท`
          : policy.maxPerYearAmount || "-",
  };
}

// ============================================================================
// ข้อมูลนโยบายสวัสดิการตั้งต้นครบทั้ง 11 รายการจริงในระบบ (BEN-01 ถึง BEN-11)
// ============================================================================
export const initialBenefitPolicies: BenefitPolicyConfig[] = [
  formatPolicySummaryFields({
    id: "BEN-01",
    code: "BEN-01",
    name: "สวัสดิการน้ำท่วม",
    category: "ด้านครอบครัวและเงินช่วยเหลือ",
    dashboardGroup: "family",
    maxAmount: [3000, 5000, 10000],
    amountUnit: "per_time",
    maxCount: 1,
    countUnit: "per_year",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs:
      "ภาพถ่ายความเสียหายจากน้ำท่วม, สำเนาทะเบียนบ้าน / เอกสารยืนยันที่อยู่",
    requiredDocsList: [
      "ภาพถ่ายความเสียหายจากน้ำท่วม",
      "สำเนาทะเบียนบ้าน / เอกสารยืนยันที่อยู่",
    ],
    attachmentLabel: "รูปถ่ายความเสียหาย / หลักฐานที่อยู่",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มเงินช่วยเหลือน้ำท่วม",
    duration: "permanent",
    description:
      "เงินช่วยเหลือพนักงานที่ได้รับผลกระทบจากอุทกภัย แบ่งตามระดับความเสียหาย 3 ระดับ (3,000 / 5,000 / 10,000 บาท)",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-02",
    code: "BEN-02",
    name: "ค่ารักษาพยาบาล (พนักงาน)",
    category: "ด้านการรักษาพยาบาลและสุขภาพพนักงาน",
    dashboardGroup: "medical",
    maxAmount: 1000,
    amountUnit: "per_time",
    maxCount: 30,
    countUnit: "per_year",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงินฉบับจริง, ใบรับรองแพทย์ (ถ้ามี)",
    requiredDocsList: ["ใบเสร็จรับเงินฉบับจริง", "ใบรับรองแพทย์ (ถ้ามี)"],
    attachmentLabel: "ใบเสร็จ/ใบรับรองแพทย์",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มค่ารักษาพยาบาล",
    duration: "permanent",
    description: "ค่ารักษาพยาบาลส่วนเกินจากประกันกลุ่มสำหรับพนักงาน สูงสุด 30 ครั้ง/ปี",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-03",
    code: "BEN-03",
    name: "ค่ารักษาพยาบาล (ครอบครัว)",
    category: "ด้านครอบครัวและเงินช่วยเหลือ",
    dashboardGroup: "family",
    maxAmount: 30000,
    amountUnit: "per_year",
    maxCount: null,
    countUnit: "unlimited",
    subLimits: [
      { label: "IPD (ผู้ป่วยใน)", maxAmount: 20000 },
      { label: "OPD (ผู้ป่วยนอก)", maxAmount: 2000 },
    ],
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานประจำ",
    requiredDocs:
      "ใบเสร็จรับเงินฉบับจริง, ใบรับรองแพทย์, เอกสารแสดงความสัมพันธ์ครอบครัว",
    requiredDocsList: [
      "ใบเสร็จรับเงินฉบับจริง",
      "ใบรับรองแพทย์",
      "เอกสารแสดงความสัมพันธ์ครอบครัว",
    ],
    attachmentLabel: "ใบเสร็จ/ใบรับรองแพทย์",
    claimAs: "ครอบครัว, เบิกแทนพนักงาน",
    allowedClaimAs: ["family", "employee"],
    formType: "ฟอร์มค่ารักษาพยาบาล",
    duration: "permanent",
    description:
      "ค่ารักษาพยาบาลสำหรับบิดา มารดา คู่สมรส และบุตร วงเงินรวม 30,000 บาท/ปี (IPD ไม่เกิน 20,000 บ. / OPD ไม่เกิน 2,000 บ.)",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-04",
    code: "BEN-04",
    name: "ทุนการศึกษาระดับปริญญา",
    category: "ด้านการเรียนรู้และพัฒนาทักษะ",
    dashboardGroup: "learning",
    maxAmount: null,
    amountUnit: "lifetime",
    maxCount: 1,
    countUnit: "lifetime",
    subLimits: [
      { label: "ปริญญาโท", maxAmount: 300000 },
      { label: "ปริญญาเอก", maxAmount: 700000 },
    ],
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานประจำ",
    requiredDocs:
      "ใบเสร็จรับเงินค่าเล่าเรียนฉบับจริง, ใบแจ้งผลการเรียน / หนังสือรับรองสถานภาพนักศึกษา",
    requiredDocsList: [
      "ใบเสร็จรับเงินค่าเล่าเรียนฉบับจริง",
      "ใบแจ้งผลการเรียน / หนังสือรับรองสถานภาพนักศึกษา",
    ],
    attachmentLabel: "ใบเสร็จ",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มการศึกษา",
    duration: "permanent",
    description:
      "ทุนสนับสนุนการศึกษาต่อระดับปริญญาโท/เอก เบิกได้ 1 หลักสูตรตลอดอายุงาน",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-05",
    code: "BEN-05",
    name: "ทุนสอบ Certifications",
    category: "ด้านการเรียนรู้และพัฒนาทักษะ",
    dashboardGroup: "learning",
    maxAmount: 50000,
    amountUnit: "per_year",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงินค่าสอบฉบับจริง, สำเนาใบรับรอง / ผลการสอบ",
    requiredDocsList: [
      "ใบเสร็จรับเงินค่าสอบฉบับจริง",
      "สำเนาใบรับรอง / ผลการสอบ",
    ],
    attachmentLabel: "ผลการสอบ / สำเนาใบรับรอง",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มการศึกษา",
    duration: "permanent",
    description: "สนับสนุนค่าสอบใบรับรองวิชาชีพที่เกี่ยวข้องกับสายงาน",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-06",
    code: "BEN-06",
    name: "เงินช่วยเหลือกรณีคลอดบุตร",
    category: "ด้านครอบครัวและเงินช่วยเหลือ",
    dashboardGroup: "family",
    maxAmount: 10000,
    amountUnit: "per_time",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานประจำ",
    requiredDocs: "สำเนาสูติบัตรบุตร, สำเนาทะเบียนสมรส (กรณีเบิกในนามคู่สมรส)",
    requiredDocsList: [
      "สำเนาสูติบัตรบุตร",
      "สำเนาทะเบียนสมรส (กรณีเบิกในนามคู่สมรส)",
    ],
    attachmentLabel: "สำเนาทะเบียนสมรส/ใบสูติบัตรบุตร",
    claimAs: "ตนเอง, ครอบครัว, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "family", "employee"],
    formType: "ฟอร์มทั่วไป",
    duration: "permanent",
    description: "เงินช่วยเหลือกรณีพนักงานหญิงหรือคู่สมรสที่จดทะเบียนสมรสคลอดบุตร",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-07",
    code: "BEN-07",
    name: "เงินฌาปนกิจ",
    category: "ด้านครอบครัวและเงินช่วยเหลือ",
    dashboardGroup: "family",
    maxAmount: 10000,
    amountUnit: "per_time",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs:
      "สำเนาใบมรณบัตร, เอกสารยืนยันความสัมพันธ์ (ทะเบียนสมรส หรือ ทะเบียนบ้าน)",
    requiredDocsList: [
      "สำเนาใบมรณบัตร",
      "เอกสารยืนยันความสัมพันธ์ (ทะเบียนสมรส หรือ ทะเบียนบ้าน)",
    ],
    attachmentLabel:
      "มรณบัตร/เอกสารยืนยันความสัมพันธ์ (เช่น ทะเบียนสมรส หรือ ทะเบียนบ้าน)",
    claimAs: "ครอบครัว, เบิกแทนพนักงาน",
    allowedClaimAs: ["family", "employee"],
    formType: "ฟอร์มทั่วไป",
    duration: "permanent",
    description: "เงินช่วยเหลือกรณีบุคคลในครอบครัว (บิดา มารดา คู่สมรส บุตร) ถึงแก่กรรม",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-08",
    code: "BEN-08",
    name: "ค่ากิจกรรมนันทนาการ",
    category: "ด้านไลฟ์สไตล์และเทคโนโลยี",
    dashboardGroup: "lifestyle",
    maxAmount: 3000,
    amountUnit: "per_year",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงินฉบับจริง",
    requiredDocsList: ["ใบเสร็จรับเงินฉบับจริง"],
    attachmentLabel: "ใบเสร็จรับเงิน",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มทั่วไป",
    duration: "permanent",
    description: "ค่ากิจกรรมเพื่อสุขภาพ กีฬา ฟิตเนส หรือกิจกรรมสันทนาการ",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-09",
    code: "BEN-09",
    name: "ค่าตรวจสุขภาพ",
    category: "ด้านการรักษาพยาบาลและสุขภาพพนักงาน",
    dashboardGroup: "medical",
    maxAmount: null,
    amountUnit: "per_year",
    maxCount: 1,
    countUnit: "per_year",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงินฉบับจริง, รายงานผลตรวจสุขภาพ",
    requiredDocsList: ["ใบเสร็จรับเงินฉบับจริง", "รายงานผลตรวจสุขภาพ"],
    attachmentLabel: "ใบเสร็จรับเงิน / ผลตรวจสุขภาพ",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มค่ารักษาพยาบาล",
    duration: "permanent",
    description: "ค่าตรวจสุขภาพประจำปีของพนักงาน 1 ครั้งต่อปี",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-10",
    code: "BEN-10",
    name: "ค่าทันตกรรม",
    category: "ด้านการรักษาพยาบาลและสุขภาพพนักงาน",
    dashboardGroup: "medical",
    maxAmount: 3000,
    amountUnit: "per_year",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงินฉบับจริง, ใบรับรองแพทย์ทันตกรรม",
    requiredDocsList: ["ใบเสร็จรับเงินฉบับจริง", "ใบรับรองแพทย์ทันตกรรม"],
    attachmentLabel: "ใบเสร็จรับเงิน / ใบรับรองแพทย์",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มค่ารักษาพยาบาล",
    duration: "permanent",
    description: "ค่าทำฟัน ขูดหินปูน อุดฟัน ถอนฟัน วงเงินรวม 3,000 บาท/ปี",
    budgetLimit: 100_000,
    active: true,
  }),
  formatPolicySummaryFields({
    id: "BEN-11",
    code: "BEN-11",
    name: "สวัสดิการ AI Subscription",
    category: "ด้านไลฟ์สไตล์และเทคโนโลยี",
    dashboardGroup: "lifestyle",
    maxAmount: 5000,
    amountUnit: "per_year",
    maxCount: null,
    countUnit: "unlimited",
    subtitle: "",
    maxPerTimeText: "",
    limitPerTime: "",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบเสร็จรับเงิน / Invoice ค่าบริการรายเดือนหรือรายปี",
    requiredDocsList: ["ใบเสร็จรับเงิน / Invoice ค่าบริการรายเดือนหรือรายปี"],
    attachmentLabel: "ใบเสร็จรับเงิน / Invoice",
    claimAs: "ตนเอง, เบิกแทนพนักงาน",
    allowedClaimAs: ["self", "employee"],
    formType: "ฟอร์มทั่วไป",
    duration: "permanent",
    description: "สนับสนุนค่าสมาชิกเครื่องมือ AI เพื่อเพิ่มประสิทธิภาพในการทำงาน",
    budgetLimit: 100_000,
    active: true,
  }),
];

export const BENEFIT_POLICIES: BenefitPolicy[] = initialBenefitPolicies;

// หมวดหมู่สวัสดิการ 11 ประเภท (คง export เดิมเพื่อไม่กระทบไฟล์อื่น)
export const BENEFIT_CATEGORIES: string[] = initialBenefitPolicies.map(
  (p) => p.name
);
export type BenefitCategory = string;
export type BenefitPolicyId = string;

export interface Benefits {
  claimId: string;
  empCode: string;
  empName: string;
  department: string;
  benefitCategory: BenefitCategory;
  benefitId: BenefitPolicyId;
  claimType: string;
  requestDate: string;
  amountRequested: number;
  amountLimit: number;
  status: ClaimStatus;
  statusNote: string | null;
  details: {
    reason: string;
    [key: string]: string | number | boolean | undefined;
  };
  attachments: string[];
  approver: string | null;
  approvedAmount: number;
  cutoffdate: string;
  disbursement: string | null;
}

// ============================================================================
// Central LocalStorage Store (Single Source of Truth + Event Subscription)
// ============================================================================
export const STORE_SCHEMA_VERSION = "5";
export const SCHEMA_VERSION_STORAGE_KEY = "edbms-store-schema-version";
export const POLICIES_STORAGE_KEY = "edbms-benefit-policies";
export const CLAIMS_STORAGE_KEY = "edbms-benefits-claims";
export const POLICY_REQUESTS_STORAGE_KEY = "edbms-policy-change-requests";
export const STORE_UPDATED_EVENT = "edbms-benefit-store-updated";

export type PolicyChangeRequestStatus = "pending" | "approved" | "rejected";
export type PolicyChangeAction = "edit" | "create" | "delete";

export interface PolicyChangeRequest {
  requestId: string;
  policyId: string;
  action: PolicyChangeAction;
  proposedPolicy: BenefitPolicyConfig;
  previousPolicy?: BenefitPolicyConfig | null;
  requestedByCode: string;
  requestedByName: string;
  requestedDate: string;
  requestedAt: string;
  status: PolicyChangeRequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectReason?: string;
}

// Legacy keys (อ่าน migrate ครั้งแรกเมื่อ schema version ยังไม่เป็น "2")
const LEGACY_HR_CLAIMS_KEY = "edbms-benefits";
const LEGACY_ADDED_CLAIMS_KEY = "benefitsAddedData";
const LEGACY_CANCELLED_CLAIMS_KEY = "benefitsCancelledIds";

let cachedPoliciesRaw: string | null | undefined = undefined;
let cachedPoliciesSnapshot: BenefitPolicyConfig[] = initialBenefitPolicies;

let cachedClaimsRaw: string | null | undefined = undefined;
let cachedClaimsSnapshot: Benefits[] = benefitsData;

const EMPTY_POLICY_REQUESTS: PolicyChangeRequest[] = [];
let cachedPolicyRequestsRaw: string | null | undefined = undefined;
let cachedPolicyRequestsSnapshot: PolicyChangeRequest[] = EMPTY_POLICY_REQUESTS;

let hasMigratedStore = false;

export function notifyBenefitStoreUpdated(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(STORE_UPDATED_EVENT));
}

export function invalidateQuotaCaches(): void {
  if (typeof window === "undefined") return;
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("benefitQuota_")) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore storage errors
  }
}

export function subscribeBenefitStore(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleCustom = () => {
    // Reset raw cache flags so next getSnapshot re-reads fresh values
    cachedPoliciesRaw = undefined;
    cachedClaimsRaw = undefined;
    cachedPolicyRequestsRaw = undefined;
    listener();
  };
  const handleStorage = (e: StorageEvent) => {
    if (
      !e.key ||
      e.key === POLICIES_STORAGE_KEY ||
      e.key === CLAIMS_STORAGE_KEY ||
      e.key === POLICY_REQUESTS_STORAGE_KEY ||
      e.key === SCHEMA_VERSION_STORAGE_KEY
    ) {
      cachedPoliciesRaw = undefined;
      cachedClaimsRaw = undefined;
      cachedPolicyRequestsRaw = undefined;
      listener();
    }
  };

  window.addEventListener(STORE_UPDATED_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(STORE_UPDATED_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

function normalizeStoredPolicy(
  raw: Partial<BenefitPolicyConfig>
): BenefitPolicyConfig | null {
  if (!raw || !raw.id || !raw.name) return null;
  const fallback = initialBenefitPolicies.find((p) => p.id === raw.id);

  const dashboardGroup: BenefitDashboardGroupId =
    raw.dashboardGroup &&
    BENEFIT_DASHBOARD_GROUPS.some((g) => g.id === raw.dashboardGroup)
      ? raw.dashboardGroup
      : (fallback?.dashboardGroup ?? "medical");

  const merged: BenefitPolicyConfig = {
    id: raw.id,
    code: raw.code || raw.id,
    name: raw.name,
    category: raw.category || getDashboardGroupTitle(dashboardGroup),
    dashboardGroup,
    maxAmount:
      raw.maxAmount !== undefined
        ? raw.maxAmount
        : (fallback?.maxAmount ?? null),
    amountUnit: raw.amountUnit ?? fallback?.amountUnit ?? "per_year",
    maxCount:
      raw.maxCount !== undefined ? raw.maxCount : (fallback?.maxCount ?? null),
    countUnit: raw.countUnit ?? fallback?.countUnit ?? "unlimited",
    subLimits: raw.subLimits ?? fallback?.subLimits,
    subtitle: raw.subtitle ?? fallback?.subtitle ?? "",
    maxPerTimeText: raw.maxPerTimeText ?? fallback?.maxPerTimeText ?? "",
    limitPerTime: raw.limitPerTime ?? fallback?.limitPerTime ?? "",
    eligibleGroup: raw.eligibleGroup || fallback?.eligibleGroup || "พนักงานทุกคน",
    requiredDocs: raw.requiredDocs ?? fallback?.requiredDocs ?? "ใบเสร็จรับเงิน",
    requiredDocsList:
      Array.isArray(raw.requiredDocsList) && raw.requiredDocsList.length > 0
        ? raw.requiredDocsList
        : fallback?.requiredDocsList ??
          (raw.requiredDocs || "ใบเสร็จรับเงิน")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
    attachmentLabel: raw.attachmentLabel ?? fallback?.attachmentLabel,
    claimAs: raw.claimAs ?? fallback?.claimAs ?? "ตนเอง",
    allowedClaimAs:
      Array.isArray(raw.allowedClaimAs) && raw.allowedClaimAs.length > 0
        ? raw.allowedClaimAs
        : (fallback?.allowedClaimAs ?? ["self"]),
    formType: raw.formType || fallback?.formType || "ฟอร์มทั่วไป",
    duration: raw.duration ?? fallback?.duration ?? "permanent",
    startDate: raw.startDate ?? fallback?.startDate,
    endDate: raw.endDate ?? fallback?.endDate,
    description: raw.description ?? fallback?.description ?? "",
    quotaType: raw.quotaType ?? fallback?.quotaType,
    maxPerTimeAmount: raw.maxPerTimeAmount ?? fallback?.maxPerTimeAmount,
    maxTimesPerYear: raw.maxTimesPerYear ?? fallback?.maxTimesPerYear,
    maxPerYearAmount: raw.maxPerYearAmount ?? fallback?.maxPerYearAmount,
    budgetLimit:
      typeof raw.budgetLimit === "number" && raw.budgetLimit > 0
        ? raw.budgetLimit
        : (fallback?.budgetLimit ?? 100_000),
    active: typeof raw.active === "boolean" ? raw.active : true,
  };

  return formatPolicySummaryFields(merged);
}

function ensureStoreMigrated(): void {
  if (typeof window === "undefined" || hasMigratedStore) return;
  hasMigratedStore = true;

  try {
    const version = localStorage.getItem(SCHEMA_VERSION_STORAGE_KEY);
    if (version === STORE_SCHEMA_VERSION) {
      return;
    }

    // 1. Migrate Policies: คงข้อมูลที่ HR เคยแก้ไขใน BEN-xx / สวัสดิการที่เพิ่มใหม่ และเติมให้ครบทั้ง 11 รายการจริง (BEN-01..BEN-11)
    const rawPolicies = localStorage.getItem(POLICIES_STORAGE_KEY);
    const mergedPoliciesMap = new Map<string, BenefitPolicyConfig>();
    initialBenefitPolicies.forEach((p) => mergedPoliciesMap.set(p.id, p));

    if (rawPolicies) {
      try {
        const parsed = JSON.parse(rawPolicies);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach((rawItem) => {
            const item = rawItem as Partial<BenefitPolicyConfig>;
            if (
              !item?.id ||
              item.id.startsWith("CLM-") ||
              item.id.startsWith("AID-") ||
              item.code?.startsWith("AID-")
            ) {
              return;
            }
            const normalized = normalizeStoredPolicy(item);
            if (normalized) {
              mergedPoliciesMap.set(normalized.id, normalized);
            }
          });
        }
      } catch {
        // fallback to initialBenefitPolicies
      }
    }
    const nextPolicies = Array.from(mergedPoliciesMap.values());
    localStorage.setItem(POLICIES_STORAGE_KEY, JSON.stringify(nextPolicies));

    // 2. Migrate Claims: รวม benefitsData + legacy keys (benefitsAddedData, edbms-benefits, benefitsCancelledIds)
    const existingNewClaims = localStorage.getItem(CLAIMS_STORAGE_KEY);
    if (!existingNewClaims) {
      const mergedMap = new Map<string, Benefits>();
      benefitsData.forEach((c) => mergedMap.set(c.claimId, c));

      const rawLegacyHr = localStorage.getItem(LEGACY_HR_CLAIMS_KEY);
      if (rawLegacyHr) {
        try {
          const parsedHr = JSON.parse(rawLegacyHr);
          if (Array.isArray(parsedHr)) {
            (parsedHr as Benefits[]).forEach((c) => {
              if (c?.claimId) mergedMap.set(c.claimId, c);
            });
          }
        } catch {
          // ignore
        }
      }

      const rawAdded = localStorage.getItem(LEGACY_ADDED_CLAIMS_KEY);
      if (rawAdded) {
        try {
          const parsedAdded = JSON.parse(rawAdded);
          if (Array.isArray(parsedAdded)) {
            (parsedAdded as Benefits[]).forEach((c) => {
              if (c?.claimId) mergedMap.set(c.claimId, c);
            });
          }
        } catch {
          // ignore
        }
      }

      const rawCancelled = localStorage.getItem(LEGACY_CANCELLED_CLAIMS_KEY);
      if (rawCancelled) {
        try {
          const cancelledIds = JSON.parse(rawCancelled);
          if (Array.isArray(cancelledIds)) {
            cancelledIds.forEach((id: string) => mergedMap.delete(id));
          }
        } catch {
          // ignore
        }
      }

      localStorage.setItem(
        CLAIMS_STORAGE_KEY,
        JSON.stringify(
          Array.from(mergedMap.values()).map((c) => ({
            ...c,
            status: normalizeClaimStatus(c.status),
          }))
        )
      );
    } else {
      try {
        const parsedExisting = JSON.parse(existingNewClaims);
        if (Array.isArray(parsedExisting)) {
          const normalizedExisting = parsedExisting.map((c: Benefits) => ({
            ...c,
            status: normalizeClaimStatus(c.status),
          }));
          localStorage.setItem(
            CLAIMS_STORAGE_KEY,
            JSON.stringify(normalizedExisting)
          );
        }
      } catch {
        // ignore
      }
    }

    localStorage.setItem(SCHEMA_VERSION_STORAGE_KEY, STORE_SCHEMA_VERSION);
    cachedPoliciesRaw = undefined;
    cachedClaimsRaw = undefined;
    invalidateQuotaCaches();
  } catch {
    // ignore storage errors
  }
}

function parseFlexibleDate(value?: string): Date | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;

  // ISO YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const [y, m, d] = trimmed.split("-").map(Number);
    const ceYear = y > 2400 ? y - 543 : y;
    const dt = new Date(ceYear, m - 1, d);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // dd/mm/yyyy or dd / mm / yy
  const cleaned = trimmed.replace(/\s+/g, "");
  const parts = cleaned.split("/");
  if (parts.length === 3) {
    const d = Number(parts[0]);
    const m = Number(parts[1]);
    let y = Number(parts[2]);
    if (Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y)) return null;
    if (y < 100) {
      // Assume Thai 2-digit year e.g. 69 -> 2569 -> 2026
      y = 2500 + y - 543;
    } else if (y > 2400) {
      y = y - 543;
    }
    const dt = new Date(y, m - 1, d);
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  return null;
}

/**
 * ตรวจสอบว่านโยบายเปิดใช้งานอยู่หรือไม่ (เช็กทั้ง active flag และช่วงวันที่หากตั้งแบบ range)
 * หมายเหตุ: รับ `now` เป็น optional เพื่อหลีกเลี่ยงการเรียก `new Date()` ระหว่าง SSR prerender ของ Next.js 16
 */
export function isPolicyCurrentlyActive(
  policy: BenefitPolicyConfig,
  now?: Date | null
): boolean {
  if (!policy.active) return false;
  if (policy.duration === "range" && now) {
    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const start = parseFlexibleDate(policy.startDate);
    const end = parseFlexibleDate(policy.endDate);
    if (start && todayStart < start) return false;
    if (end && todayStart > end) return false;
  }
  return true;
}

// ---------- Policy Store API ----------

export function getServerBenefitPoliciesSnapshot(): BenefitPolicyConfig[] {
  return initialBenefitPolicies;
}

export function getLiveBenefitPolicies(): BenefitPolicyConfig[] {
  if (typeof window === "undefined") {
    return initialBenefitPolicies;
  }
  ensureStoreMigrated();

  try {
    const raw = localStorage.getItem(POLICIES_STORAGE_KEY);
    if (raw === cachedPoliciesRaw && cachedPoliciesRaw !== undefined) {
      return cachedPoliciesSnapshot;
    }

    if (!raw) {
      cachedPoliciesRaw = null;
      cachedPoliciesSnapshot = initialBenefitPolicies;
      return cachedPoliciesSnapshot;
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const normalized = parsed
        .map((p) => normalizeStoredPolicy(p as Partial<BenefitPolicyConfig>))
        .filter((p): p is BenefitPolicyConfig => Boolean(p));
      if (normalized.length > 0) {
        cachedPoliciesRaw = raw;
        cachedPoliciesSnapshot = normalized;
        return cachedPoliciesSnapshot;
      }
    }
  } catch {
    // fallback
  }

  cachedPoliciesRaw = null;
  cachedPoliciesSnapshot = initialBenefitPolicies;
  return cachedPoliciesSnapshot;
}

export function saveBenefitPolicies(
  policies: BenefitPolicyConfig[]
): BenefitPolicyConfig[] {
  const formatted = policies.map(formatPolicySummaryFields);
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(formatted);
      localStorage.setItem(POLICIES_STORAGE_KEY, serialized);
      localStorage.setItem(SCHEMA_VERSION_STORAGE_KEY, STORE_SCHEMA_VERSION);
      cachedPoliciesRaw = serialized;
      cachedPoliciesSnapshot = formatted;
      invalidateQuotaCaches();
      notifyBenefitStoreUpdated();
    } catch {
      // ignore quota errors
    }
  } else {
    cachedPoliciesSnapshot = formatted;
  }
  return formatted;
}

export function upsertBenefitPolicy(
  policy: BenefitPolicyConfig
): BenefitPolicyConfig[] {
  const current = getLiveBenefitPolicies();
  const formatted = formatPolicySummaryFields(policy);
  const exists = current.some((p) => p.id === formatted.id);
  const next = exists
    ? current.map((p) => (p.id === formatted.id ? formatted : p))
    : [...current, formatted];
  return saveBenefitPolicies(next);
}

export function toggleBenefitPolicyActive(
  policyId: string
): BenefitPolicyConfig[] {
  const current = getLiveBenefitPolicies();
  const next = current.map((p) =>
    p.id === policyId ? { ...p, active: !p.active } : p
  );
  return saveBenefitPolicies(next);
}

export function deleteBenefitPolicy(policyId: string): BenefitPolicyConfig[] {
  const current = getLiveBenefitPolicies();
  const next = current.filter((p) => p.id !== policyId);
  return saveBenefitPolicies(next);
}

// ---------- Policy Change Requests Store API (HR -> Manager Approval) ----------

export function getServerPolicyChangeRequestsSnapshot(): PolicyChangeRequest[] {
  return EMPTY_POLICY_REQUESTS;
}

export function getLivePolicyChangeRequests(): PolicyChangeRequest[] {
  if (typeof window === "undefined") {
    return EMPTY_POLICY_REQUESTS;
  }

  try {
    const raw = localStorage.getItem(POLICY_REQUESTS_STORAGE_KEY);
    if (raw === cachedPolicyRequestsRaw && cachedPolicyRequestsRaw !== undefined) {
      return cachedPolicyRequestsSnapshot;
    }

    if (!raw) {
      cachedPolicyRequestsRaw = null;
      cachedPolicyRequestsSnapshot = EMPTY_POLICY_REQUESTS;
      return cachedPolicyRequestsSnapshot;
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedPolicyRequestsRaw = raw;
      cachedPolicyRequestsSnapshot = parsed as PolicyChangeRequest[];
      return cachedPolicyRequestsSnapshot;
    }
  } catch {
    // fallback
  }

  cachedPolicyRequestsRaw = null;
  cachedPolicyRequestsSnapshot = EMPTY_POLICY_REQUESTS;
  return cachedPolicyRequestsSnapshot;
}

export function savePolicyChangeRequests(
  requests: PolicyChangeRequest[]
): PolicyChangeRequest[] {
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(requests);
      localStorage.setItem(POLICY_REQUESTS_STORAGE_KEY, serialized);
      cachedPolicyRequestsRaw = serialized;
      cachedPolicyRequestsSnapshot = requests;
      notifyBenefitStoreUpdated();
    } catch {
      // ignore storage errors
    }
  } else {
    cachedPolicyRequestsSnapshot = requests;
  }
  return requests;
}

export function submitPolicyChangeRequest(
  request: PolicyChangeRequest
): PolicyChangeRequest[] {
  const current = getLivePolicyChangeRequests();
  // หากมีคำขอ pending ของ policy เดียวกันอยู่แล้ว ให้แทนที่ด้วยคำขอล่าสุด
  const filtered = current.filter(
    (item) => !(item.policyId === request.policyId && item.status === "pending")
  );
  const formattedRequest: PolicyChangeRequest = {
    ...request,
    proposedPolicy: formatPolicySummaryFields(request.proposedPolicy),
  };
  return savePolicyChangeRequests([formattedRequest, ...filtered]);
}

export function resolvePolicyChangeRequest(
  requestId: string,
  decision: "approved" | "rejected",
  reviewerName: string,
  rejectReason?: string
): PolicyChangeRequest[] {
  const current = getLivePolicyChangeRequests();
  const target = current.find((item) => item.requestId === requestId);
  if (!target) return current;

  const reviewedAt = new Date().toISOString();
  const nextRequests = current.map((item) =>
    item.requestId === requestId
      ? {
          ...item,
          status: decision,
          reviewedBy: reviewerName,
          reviewedAt,
          rejectReason: decision === "rejected" ? rejectReason : undefined,
        }
      : item
  );

  // บันทึกสถานะคำขอก่อน จากนั้นค่อยอัปเดต policy จริงเมื่ออนุมัติ
  savePolicyChangeRequests(nextRequests);

  if (decision === "approved") {
    if (target.action === "delete") {
      deleteBenefitPolicy(target.policyId);
    } else {
      upsertBenefitPolicy(target.proposedPolicy);
    }
  }

  return nextRequests;
}

export function revertPolicyChangeRequest(
  previousRequest: PolicyChangeRequest,
  previousPoliciesSnapshot?: BenefitPolicyConfig[]
): PolicyChangeRequest[] {
  const current = getLivePolicyChangeRequests();
  const nextRequests = current.map((item) =>
    item.requestId === previousRequest.requestId ? previousRequest : item
  );
  if (previousPoliciesSnapshot) {
    saveBenefitPolicies(previousPoliciesSnapshot);
  }
  return savePolicyChangeRequests(nextRequests);
}

// ---------- Claims Store API ----------

export function getServerBenefitsClaimsSnapshot(): Benefits[] {
  return benefitsData;
}

export function getLiveBenefitsData(): Benefits[] {
  if (typeof window === "undefined") {
    return benefitsData;
  }
  ensureStoreMigrated();

  try {
    const raw = localStorage.getItem(CLAIMS_STORAGE_KEY);
    if (raw === cachedClaimsRaw && cachedClaimsRaw !== undefined) {
      return cachedClaimsSnapshot;
    }

    if (!raw) {
      cachedClaimsRaw = null;
      cachedClaimsSnapshot = benefitsData;
      return cachedClaimsSnapshot;
    }

    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const normalized = (parsed as Benefits[]).map((c) => ({
        ...c,
        status: normalizeClaimStatus(c.status),
      }));
      cachedClaimsRaw = raw;
      cachedClaimsSnapshot = normalized;
      return cachedClaimsSnapshot;
    }
  } catch {
    // fallback
  }

  cachedClaimsRaw = null;
  cachedClaimsSnapshot = benefitsData;
  return cachedClaimsSnapshot;
}

export function saveBenefitsClaims(claims: Benefits[]): Benefits[] {
  if (typeof window !== "undefined") {
    try {
      const serialized = JSON.stringify(claims);
      localStorage.setItem(CLAIMS_STORAGE_KEY, serialized);
      localStorage.setItem(SCHEMA_VERSION_STORAGE_KEY, STORE_SCHEMA_VERSION);
      cachedClaimsRaw = serialized;
      cachedClaimsSnapshot = claims;
      invalidateQuotaCaches();
      notifyBenefitStoreUpdated();
    } catch {
      // ignore quota errors
    }
  } else {
    cachedClaimsSnapshot = claims;
  }
  return claims;
}

export function generateNextClaimId(date = new Date()): string {
  const thaiYearShort = String(date.getFullYear() + 543).slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const prefix = `CLM-${thaiYearShort}${month}-`;

  const allClaims = getLiveBenefitsData();
  let maxSeq = 0;
  allClaims.forEach((c) => {
    if (c.claimId.startsWith(prefix)) {
      const seq = Number(c.claimId.slice(prefix.length));
      if (!Number.isNaN(seq) && seq > maxSeq) {
        maxSeq = seq;
      }
    }
  });

  return `${prefix}${String(maxSeq + 1).padStart(4, "0")}`;
}

export function addBenefitClaim(claim: Benefits): Benefits[] {
  const current = getLiveBenefitsData().filter(
    (item) => item.claimId !== claim.claimId
  );
  const next = [claim, ...current];
  saveBenefitsClaims(next);
  return next.filter((item) => item.empCode === claim.empCode);
}

export function updateBenefitClaim(
  claimId: string,
  updater: (prev: Benefits) => Benefits
): Benefits[] {
  const current = getLiveBenefitsData();
  const next = current.map((item) =>
    item.claimId === claimId ? updater(item) : item
  );
  return saveBenefitsClaims(next);
}

export function cancelBenefitClaim(
  claimId: string,
  empCode?: string
): Benefits[] {
  const current = getLiveBenefitsData();
  const next = current.filter((item) => item.claimId !== claimId);
  saveBenefitsClaims(next);
  return empCode ? next.filter((item) => item.empCode === empCode) : next;
}

export function restoreBenefitClaim(
  claim: Benefits,
  index?: number
): Benefits[] {
  const current = getLiveBenefitsData();
  if (current.some((item) => item.claimId === claim.claimId)) {
    return current;
  }
  const next = [...current];
  if (typeof index === "number" && index >= 0 && index <= next.length) {
    next.splice(index, 0, claim);
  } else {
    next.unshift(claim);
  }
  return saveBenefitsClaims(next);
}

// ============================================================================
// Backward-compatible async wrappers (ดึงสดจาก Store กลาง)
// ============================================================================
export const fetchBenefitsPolicy = (): Promise<BenefitPolicy[]> => {
  return Promise.resolve(getLiveBenefitPolicies());
};

export const fetchBenefits = (): Promise<Benefits[]> => {
  return Promise.resolve(getLiveBenefitsData());
};

export const benefitsSort = (empCode: string): Promise<Benefits[]> => {
  const filtered = getLiveBenefitsData().filter((e) => e.empCode === empCode);
  return Promise.resolve(filtered);
};
