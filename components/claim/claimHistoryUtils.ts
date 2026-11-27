import {
  Benefits,
  ClaimStatus,
  isRejectedClaimStatus,
  isWaitingFinanceStatus,
} from "@/data/benefit";

const THAI_SHORT_MONTHS = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export const CLAIM_STATUS_LABELS: Record<ClaimStatus, string> = {
  approved_hr: "รอเบิก",
  pending_fin: "รอเบิก",
  approved_fin: "รอเบิก",
  pending_document: "รอส่งเอกสาร",
  pending_hr: "รอตรวจสอบ",
  success: "เบิกสำเร็จ",
  rejected_hr: "ไม่อนุมัติ",
  rejected_fin: "ไม่อนุมัติ",
};

export const CLAIM_STATUS_OPTIONS: { value: ClaimStatus | ""; label: string }[] = [
  { value: "", label: "ทั้งหมด" },
  { value: "approved_hr", label: CLAIM_STATUS_LABELS.approved_hr },
  { value: "pending_document", label: CLAIM_STATUS_LABELS.pending_document },
  { value: "pending_hr", label: CLAIM_STATUS_LABELS.pending_hr },
  { value: "success", label: CLAIM_STATUS_LABELS.success },
  { value: "rejected_hr", label: CLAIM_STATUS_LABELS.rejected_hr },
];

export function matchesClaimStatusFilter(
  claimStatus: ClaimStatus,
  selectedStatuses: ClaimStatus[]
): boolean {
  if (selectedStatuses.length === 0) return true;
  if (selectedStatuses.includes(claimStatus)) return true;
  if (
    isWaitingFinanceStatus(claimStatus) &&
    selectedStatuses.some(isWaitingFinanceStatus)
  ) {
    return true;
  }
  if (
    isRejectedClaimStatus(claimStatus) &&
    selectedStatuses.some(isRejectedClaimStatus)
  ) {
    return true;
  }
  return false;
}

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

/**
 * แปลงวันที่รูปแบบ "DD/MM/YYYY" (พ.ศ.) เป็น "DD ม.ค. YYYY" เช่น "02/11/2569" -> "02 พ.ย. 2569"
 */
export function formatThaiShortDate(thaiSlashDate?: string | null): string {
  if (!thaiSlashDate) return "-";
  const parts = thaiSlashDate.split("/");
  if (parts.length !== 3) return thaiSlashDate;
  const [day, monthStr, year] = parts;
  const monthIdx = Number(monthStr) - 1;
  const monthLabel = THAI_SHORT_MONTHS[monthIdx];
  if (!monthLabel) return thaiSlashDate;
  return `${day.padStart(2, "0")} ${monthLabel} ${year}`;
}

/**
 * แปลง ISO date ("YYYY-MM-DD" ค.ศ.) เป็น "DD พ.ย. 2569" สำหรับแสดงบนตัวกรองปฏิทิน
 */
export function formatIsoToThaiShortDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  const thaiYear = String(Number(y) + 543);
  return formatThaiShortDate(`${d}/${m}/${thaiYear}`);
}

/**
 * แปลง ISO date ("YYYY-MM-DD" ค.ศ.) เป็น "DD/MM/YYYY" (พ.ศ.) เพื่อเทียบกับ requestDate / cutoffdate
 */
export function isoToThaiSlashDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d.padStart(2, "0")}/${m.padStart(2, "0")}/${Number(y) + 543}`;
}

/**
 * สร้างชื่อหมวดหมู่สวัสดิการที่แสดงในตาราง (ต่อท้าย "(เบิกแทน)" เมื่อเป็นการเบิกแทน/ครอบครัว)
 **/
export function getClaimCategoryTitle(claim: Benefits): string {
  const isProxy =
    claim.claimType === "ครอบครัว" || claim.claimType?.includes("แทน");
  return isProxy && !claim.benefitCategory.includes("เบิกแทน")
    ? `${claim.benefitCategory} (เบิกแทน)`
    : claim.benefitCategory;
}

/**
 * ดึงข้อความบรรทัดรองของรายละเอียดคำขอ
 */
export function getClaimSubtitle(claim: Benefits): string | null {
  if (claim.details?.familyMemberName) {
    return `เบิกให้ ${claim.details.familyMemberName}`;
  }
  if (claim.details?.certificateName) {
    return String(claim.details.certificateName);
  }
  if (claim.details?.reason) {
    return String(claim.details.reason);
  }
  return null;
}

/**
 * ตรวจสอบว่าคำขอมีคำค้นหาแบบ substring (.includes) คล้าย Ctrl+F หรือไม่
 */
export function matchesClaimSearch(claim: Benefits, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return true;

  const statusLabel = CLAIM_STATUS_LABELS[claim.status] ?? claim.status;
  const categoryTitle = getClaimCategoryTitle(claim);
  const subtitle = getClaimSubtitle(claim) ?? "";
  const shortReqDate = formatThaiShortDate(claim.requestDate);
  const shortDisbursement = formatThaiShortDate(claim.disbursement);

  const searchableFields = [
    claim.claimId,
    claim.empCode,
    claim.empName,
    claim.department,
    claim.benefitCategory,
    categoryTitle,
    claim.benefitId,
    claim.claimType,
    claim.requestDate,
    shortReqDate,
    claim.cutoffdate,
    claim.disbursement ?? "",
    shortDisbursement,
    String(claim.amountRequested),
    claim.amountRequested.toLocaleString("en-US"),
    statusLabel,
    claim.status,
    subtitle,
    claim.details?.reason ?? "",
  ];

  return searchableFields.some((field) =>
    field.toLowerCase().includes(query)
  );
}

export type ClaimSortKey =
  | "requestDate"
  | "claimId"
  | "empName"
  | "department"
  | "category"
  | "amountRequested"
  | "status"
  | "disbursement"
  | "reviewedDate";

export type ClaimSortDirection = "desc" | "asc";

export interface ClaimSortState {
  key: ClaimSortKey;
  direction: ClaimSortDirection;
}

export const DEFAULT_CLAIM_SORT: ClaimSortState = {
  key: "requestDate",
  direction: "desc",
};

const STATUS_SORT_ORDER: Record<ClaimStatus, number> = {
  pending_document: 1,
  pending_hr: 2,
  approved_hr: 3,
  pending_fin: 3,
  approved_fin: 3,
  rejected_hr: 4,
  rejected_fin: 4,
  success: 5,
};

export function parseThaiDateToTimestamp(thaiDate?: string | null): number {
  if (!thaiDate) return 0;
  const parts = thaiDate.split("/");
  if (parts.length !== 3) return 0;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  const year = Number(parts[2]) - 543;
  if (Number.isNaN(day) || Number.isNaN(month) || Number.isNaN(year)) return 0;
  return new Date(year, month - 1, day).getTime();
}

export function getReviewedTimestamp(claim: Benefits): number {
  const actionAt =
    typeof claim.details?.actionAt === "string" ? claim.details.actionAt : null;
  if (actionAt) {
    const parsed = new Date(actionAt).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (claim.status === "pending_hr" || claim.status === "pending_document") {
    return 0;
  }
  const fallbackDate = claim.disbursement || claim.requestDate;
  const baseTs = parseThaiDateToTimestamp(fallbackDate);
  return baseTs > 0 ? baseTs + 9 * 60 * 60 * 1000 : 0;
}

export function formatReviewedDateParts(
  claim: Benefits
): { date: string; time: string } | null {
  const actionAt =
    typeof claim.details?.actionAt === "string" ? claim.details.actionAt : null;
  if (actionAt) {
    const parsed = new Date(actionAt);
    if (!Number.isNaN(parsed.getTime())) {
      const date = new Intl.DateTimeFormat("th-TH", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(parsed);
      const time = `${new Intl.DateTimeFormat("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(parsed)} น.`;
      return { date, time };
    }
  }

  if (claim.status === "pending_hr" || claim.status === "pending_document") {
    return null;
  }

  const fallbackDate = claim.disbursement || claim.requestDate;
  if (!fallbackDate) return null;
  return {
    date: formatThaiShortDate(fallbackDate),
    time: "09:00 น.",
  };
}

export function sortClaims(
  claims: Benefits[],
  sort: ClaimSortState
): Benefits[] {
  const multiplier = sort.direction === "desc" ? 1 : -1;

  return [...claims].sort((a, b) => {
    let cmp = 0;

    switch (sort.key) {
      case "requestDate":
        cmp =
          parseThaiDateToTimestamp(b.requestDate) -
          parseThaiDateToTimestamp(a.requestDate);
        break;
      case "reviewedDate":
        cmp = getReviewedTimestamp(b) - getReviewedTimestamp(a);
        break;
      case "disbursement":
        cmp =
          parseThaiDateToTimestamp(b.disbursement) -
          parseThaiDateToTimestamp(a.disbursement);
        break;
      case "amountRequested":
        cmp = (b.amountRequested || 0) - (a.amountRequested || 0);
        break;
      case "claimId":
        cmp = b.claimId.localeCompare(a.claimId, "en", { numeric: true });
        break;
      case "empName":
        cmp = a.empName.localeCompare(b.empName, "th", { numeric: true });
        break;
      case "department":
        cmp = a.department.localeCompare(b.department, "th", { numeric: true });
        break;
      case "category":
        cmp = getClaimCategoryTitle(a).localeCompare(
          getClaimCategoryTitle(b),
          "th",
          { numeric: true }
        );
        break;
      case "status":
        cmp =
          (STATUS_SORT_ORDER[a.status] ?? 99) -
          (STATUS_SORT_ORDER[b.status] ?? 99);
        break;
    }

    return cmp * multiplier;
  });
}
