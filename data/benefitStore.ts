import {
  addBenefitClaim,
  BENEFIT_DASHBOARD_GROUPS,
  BenefitDashboardGroupId,
  BenefitPolicyConfig,
  Benefits,
  cancelBenefitClaim,
  deleteBenefitPolicy,
  generateNextClaimId,
  getLiveBenefitPolicies,
  getLiveBenefitsData,
  getLivePolicyChangeRequests,
  getServerBenefitPoliciesSnapshot,
  getServerBenefitsClaimsSnapshot,
  getServerPolicyChangeRequestsSnapshot,
  isPolicyCurrentlyActive,
  isWaitingFinanceStatus,
  PolicyChangeAction,
  PolicyChangeRequest,
  PolicyChangeRequestStatus,
  resolvePolicyChangeRequest,
  restoreBenefitClaim,
  revertPolicyChangeRequest,
  saveBenefitPolicies,
  saveBenefitsClaims,
  savePolicyChangeRequests,
  submitPolicyChangeRequest,
  subscribeBenefitStore,
  toggleBenefitPolicyActive,
  updateBenefitClaim,
  upsertBenefitPolicy,
} from "@/data/benefit";
import { yearBudget } from "@/data/budget";

export type {
  PolicyChangeAction,
  PolicyChangeRequest,
  PolicyChangeRequestStatus,
};

export {
  addBenefitClaim,
  BENEFIT_DASHBOARD_GROUPS,
  cancelBenefitClaim,
  deleteBenefitPolicy,
  generateNextClaimId,
  getLiveBenefitPolicies,
  getLiveBenefitsData,
  getLivePolicyChangeRequests,
  getServerBenefitPoliciesSnapshot,
  getServerBenefitsClaimsSnapshot,
  getServerPolicyChangeRequestsSnapshot,
  isPolicyCurrentlyActive,
  isWaitingFinanceStatus,
  resolvePolicyChangeRequest,
  restoreBenefitClaim,
  revertPolicyChangeRequest,
  saveBenefitPolicies,
  saveBenefitsClaims,
  savePolicyChangeRequests,
  submitPolicyChangeRequest,
  subscribeBenefitStore,
  toggleBenefitPolicyActive,
  updateBenefitClaim,
  upsertBenefitPolicy,
};

export interface BenefitBudgetItemSummary {
  benefitId: string;
  name: string;
  dashboardGroup: BenefitDashboardGroupId;
  budgetLimit: number;
  paidAmount: number; // จ่ายเงินแล้วจริง (status === "success") — หักงบจริงทันที
  approvedPendingPayAmount: number; // HR อนุมัติแล้ว รอการเงินจ่าย (status === "approved")
  remainingAmount: number; // คงเหลือหลังหักยอดจ่ายจริง (budgetLimit - paidAmount)
}

export interface BenefitBudgetGroupSummary {
  id: BenefitDashboardGroupId;
  title: string;
  budgetLimit: number;
  paidAmount: number;
  approvedPendingPayAmount: number;
  remainingAmount: number;
  items: BenefitBudgetItemSummary[];
}

export interface BudgetUsageSummary {
  fiscalYear: string;
  totalBudget: number;
  paidTotal: number;
  approvedPendingPayTotal: number;
  remainingTotal: number;
  groups: BenefitBudgetGroupSummary[];
  byBenefitId: Record<string, BenefitBudgetItemSummary>;
}

/**
 * สูตรคำนวณวงเงินกลางสำหรับใช้ร่วมกันทั้งฝ่ายการเงิน (Finance) และฝ่ายบริหาร (Manager)
 * - เมื่อการเงินเปลี่ยนสถานะคำขอเป็น "success" (จ่ายแล้ว) ยอดจะถูกหักออกจริงทั้งรายสวัสดิการ, รายหมวดหมู่, และงบภาพรวมก้อนใหญ่
 * - แยกยอด "approved" (รอการเงินโอนจ่าย) ไว้คู่กันให้เห็นภาพตรงกันทั้งสองฝั่ง
 */
export function getBudgetUsageSummary(
  claims: Benefits[],
  policies: BenefitPolicyConfig[],
  fiscalYear = "2569"
): BudgetUsageSummary {
  const yearNum = Number(fiscalYear);
  const totalBudget = yearBudget[yearNum] ?? 3_000_000;

  const yearClaims = claims.filter((c) => {
    const claimYear = c.requestDate?.split("/")[2];
    return !claimYear || claimYear === fiscalYear;
  });

  const paidByBenefit: Record<string, number> = {};
  const approvedByBenefit: Record<string, number> = {};

  for (const claim of yearClaims) {
    const amount =
      typeof claim.approvedAmount === "number" && claim.approvedAmount > 0
        ? claim.approvedAmount
        : claim.amountRequested || 0;

    if (claim.status === "success") {
      paidByBenefit[claim.benefitId] =
        (paidByBenefit[claim.benefitId] ?? 0) + amount;
    } else if (isWaitingFinanceStatus(claim.status)) {
      approvedByBenefit[claim.benefitId] =
        (approvedByBenefit[claim.benefitId] ?? 0) + amount;
    }
  }

  const byBenefitId: Record<string, BenefitBudgetItemSummary> = {};
  const groups: BenefitBudgetGroupSummary[] = BENEFIT_DASHBOARD_GROUPS.map(
    (group) => {
      const groupPolicies = policies.filter(
        (p) => p.dashboardGroup === group.id
      );

      const items: BenefitBudgetItemSummary[] = groupPolicies.map((policy) => {
        const limit = policy.budgetLimit || 100_000;
        const paidAmount = paidByBenefit[policy.id] ?? 0;
        const approvedPendingPayAmount = approvedByBenefit[policy.id] ?? 0;
        const itemSummary: BenefitBudgetItemSummary = {
          benefitId: policy.id,
          name: policy.name,
          dashboardGroup: group.id,
          budgetLimit: limit,
          paidAmount,
          approvedPendingPayAmount,
          remainingAmount: Math.max(0, limit - paidAmount),
        };
        byBenefitId[policy.id] = itemSummary;
        return itemSummary;
      });

      const budgetLimit =
        items.reduce((sum, i) => sum + i.budgetLimit, 0) ||
        group.defaultBudgetLimit;
      const paidAmount = items.reduce((sum, i) => sum + i.paidAmount, 0);
      const approvedPendingPayAmount = items.reduce(
        (sum, i) => sum + i.approvedPendingPayAmount,
        0
      );

      return {
        id: group.id,
        title: group.title,
        budgetLimit,
        paidAmount,
        approvedPendingPayAmount,
        remainingAmount: Math.max(0, budgetLimit - paidAmount),
        items,
      };
    }
  );

  const paidTotal = Object.values(paidByBenefit).reduce(
    (sum, val) => sum + val,
    0
  );
  const approvedPendingPayTotal = Object.values(approvedByBenefit).reduce(
    (sum, val) => sum + val,
    0
  );

  return {
    fiscalYear,
    totalBudget,
    paidTotal,
    approvedPendingPayTotal,
    remainingTotal: Math.max(0, totalBudget - paidTotal),
    groups,
    byBenefitId,
  };
}
