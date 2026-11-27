"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  BenefitPolicyConfig,
  Benefits,
  PolicyChangeRequest,
} from "@/data/benefit";
import {
  addBenefitClaim,
  cancelBenefitClaim,
  deleteBenefitPolicy,
  getBudgetUsageSummary,
  getLiveBenefitPolicies,
  getLiveBenefitsData,
  getLivePolicyChangeRequests,
  getServerBenefitPoliciesSnapshot,
  getServerBenefitsClaimsSnapshot,
  getServerPolicyChangeRequestsSnapshot,
  isPolicyCurrentlyActive,
  resolvePolicyChangeRequest,
  restoreBenefitClaim,
  revertPolicyChangeRequest,
  saveBenefitPolicies,
  saveBenefitsClaims,
  submitPolicyChangeRequest,
  subscribeBenefitStore,
  toggleBenefitPolicyActive,
  updateBenefitClaim,
  upsertBenefitPolicy,
} from "@/data/benefitStore";

/**
 * Reactive hook สำหรับนโยบายสวัสดิการทั้งหมด (sync ทั้งในหน้าเดียวกันและข้ามแท็บผ่าน useSyncExternalStore)
 */
export function useBenefitPolicies() {
  const policies = useSyncExternalStore(
    subscribeBenefitStore,
    getLiveBenefitPolicies,
    getServerBenefitPoliciesSnapshot
  );

  const activePolicies = useMemo(
    () => policies.filter((p) => p.active),
    [policies]
  );

  const inactivePolicies = useMemo(
    () => policies.filter((p) => !p.active),
    [policies]
  );

  const [clientNow, setClientNow] = useState<Date | null>(null);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      setClientNow(new Date());
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const currentlyAvailablePolicies = useMemo(
    () => policies.filter((p) => isPolicyCurrentlyActive(p, clientNow)),
    [policies, clientNow]
  );

  const togglePolicyActive = useCallback((policyId: string) => {
    return toggleBenefitPolicyActive(policyId);
  }, []);

  const upsertPolicy = useCallback((policy: BenefitPolicyConfig) => {
    return upsertBenefitPolicy(policy);
  }, []);

  const deletePolicy = useCallback((policyId: string) => {
    return deleteBenefitPolicy(policyId);
  }, []);

  const replaceAllPolicies = useCallback((next: BenefitPolicyConfig[]) => {
    return saveBenefitPolicies(next);
  }, []);

  return {
    policies,
    activePolicies,
    inactivePolicies,
    currentlyAvailablePolicies,
    togglePolicyActive,
    upsertPolicy,
    deletePolicy,
    replaceAllPolicies,
  };
}

/**
 * Reactive hook สำหรับคำขอเบิกสวัสดิการทั้งหมด (หรือกรองเฉพาะ empCode ที่ระบุ)
 */
export function useBenefitClaims(empCode?: string) {
  const allClaims = useSyncExternalStore(
    subscribeBenefitStore,
    getLiveBenefitsData,
    getServerBenefitsClaimsSnapshot
  );

  const claims = useMemo(() => {
    if (!empCode) return allClaims;
    return allClaims.filter((c) => c.empCode === empCode);
  }, [allClaims, empCode]);

  const addClaim = useCallback((claim: Benefits) => {
    return addBenefitClaim(claim);
  }, []);

  const updateClaim = useCallback(
    (claimId: string, updater: (prev: Benefits) => Benefits) => {
      return updateBenefitClaim(claimId, updater);
    },
    []
  );

  const removeClaim = useCallback((claimId: string, targetEmpCode?: string) => {
    return cancelBenefitClaim(claimId, targetEmpCode);
  }, []);

  const restoreClaim = useCallback((claim: Benefits, index?: number) => {
    return restoreBenefitClaim(claim, index);
  }, []);

  const replaceAllClaims = useCallback((next: Benefits[]) => {
    return saveBenefitsClaims(next);
  }, []);

  return {
    claims,
    allClaims,
    addClaim,
    updateClaim,
    removeClaim,
    restoreClaim,
    replaceAllClaims,
  };
}

/**
 * Reactive hook สำหรับยอดวงเงินคงเหลือกลาง (ใช้ร่วมกันระหว่างฝ่ายการเงินและผู้บริหาร)
 */
export function useBudgetSummary(fiscalYear = "2569") {
  const { allClaims } = useBenefitClaims();
  const { policies } = useBenefitPolicies();

  return useMemo(
    () => getBudgetUsageSummary(allClaims, policies, fiscalYear),
    [allClaims, policies, fiscalYear]
  );
}

/**
 * Reactive hook สำหรับคำขอแก้ไข/เพิ่ม/ลบสวัสดิการที่ HR ส่งให้ผู้บริหารตรวจสอบ
 */
export function usePolicyChangeRequests() {
  const policyRequests = useSyncExternalStore(
    subscribeBenefitStore,
    getLivePolicyChangeRequests,
    getServerPolicyChangeRequestsSnapshot
  );

  const pendingPolicyRequests = useMemo(
    () => policyRequests.filter((r) => r.status === "pending"),
    [policyRequests]
  );

  const pendingPolicyIds = useMemo(
    () => new Set(pendingPolicyRequests.map((r) => r.policyId)),
    [pendingPolicyRequests]
  );

  const submitRequest = useCallback((request: PolicyChangeRequest) => {
    return submitPolicyChangeRequest(request);
  }, []);

  const resolveRequest = useCallback(
    (
      requestId: string,
      decision: "approved" | "rejected",
      reviewerName: string,
      rejectReason?: string
    ) => {
      return resolvePolicyChangeRequest(
        requestId,
        decision,
        reviewerName,
        rejectReason
      );
    },
    []
  );

  const revertRequest = useCallback(
    (
      previousRequest: PolicyChangeRequest,
      previousPoliciesSnapshot?: BenefitPolicyConfig[]
    ) => {
      return revertPolicyChangeRequest(previousRequest, previousPoliciesSnapshot);
    },
    []
  );

  return {
    policyRequests,
    pendingPolicyRequests,
    pendingPolicyIds,
    submitRequest,
    resolveRequest,
    revertRequest,
  };
}
