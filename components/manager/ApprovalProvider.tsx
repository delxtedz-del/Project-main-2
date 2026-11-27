"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  type ReactNode,
} from "react";
import {
  getLiveBudgetRequests,
  reserve,
  type BudgetRequest,
  type ApprovalStatus,
} from "@/data/budget";
import { getEmployeeNameByCode } from "@/data/employees";
import { getCredential } from "@/utils/login";
import {
  useBenefitClaims,
  useBenefitPolicies,
  useBudgetSummary,
  usePolicyChangeRequests,
} from "@/hooks/useBenefitsStore";
import { addAuditLog } from "@/data/it";

export type Status = ApprovalStatus;
export type Notice = { text: string; time: string; read: boolean };

const fmt = (n: number) => n.toLocaleString("th-TH");

type Ctx = {
  getStatus: (id: string | number) => Status;
  getRejectReason: (id: string | number) => string | undefined;
  decide: (
    id: string | number,
    act: "approved" | "rejected",
    rejectReason?: string
  ) => (() => void) | undefined;
  notices: Notice[];
  markAllRead: () => void;
  allRequests: BudgetRequest[];
  calc: {
    pendingTotal: number;
    pendingCount: number;
    budgetUsed: number;
    reserveUsed: number;
    apCount: number;
    apAmount: number;
  };
};

const ApprovalContext = createContext<Ctx | null>(null);

export function useApprovals() {
  const ctx = useContext(ApprovalContext);
  if (!ctx) {
    return {
      getStatus: () => "pending" as Status,
      getRejectReason: () => undefined,
      decide: () => undefined,
      notices: [],
      markAllRead: () => {},
      allRequests: [],
      calc: {
        pendingTotal: 0,
        pendingCount: 0,
        budgetUsed: 0,
        reserveUsed: 0,
        apCount: 0,
        apAmount: 0,
      },
    };
  }
  return ctx;
}

const STORAGE_KEY = "budgetApprovalStatus";
const REJECT_REASONS_KEY = "budgetApprovalRejectReasons";

export default function ApprovalProvider({ children }: { children: ReactNode }) {
  const { allClaims, updateClaim } = useBenefitClaims();
  const { policies } = useBenefitPolicies();
  const {
    policyRequests,
    resolveRequest: resolvePolicyRequest,
    revertRequest: revertPolicyRequest,
  } = usePolicyChangeRequests();
  const budgetSummary = useBudgetSummary("2569");

  const [status, setStatus] = useState<Record<string | number, Status>>({});
  const [rejectReasons, setRejectReasons] = useState<
    Record<string | number, string>
  >({});
  const [actionNotices, setActionNotices] = useState<Notice[]>([]);
  const [allReadOverride, setAllReadOverride] = useState(false);

  // โหลดสถานะการอนุมัติคำขอระดับองค์กรจาก localStorage
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) setStatus(JSON.parse(raw));
      } catch {
        /* ignore */
      }
      try {
        const rawReasons = localStorage.getItem(REJECT_REASONS_KEY);
        if (rawReasons) setRejectReasons(JSON.parse(rawReasons));
      } catch {
        /* ignore */
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // ซิงก์คำขอรออนุมัติแบบเรียลไทม์จาก Store กลาง (คำขอแก้ไขสวัสดิการ HR + คำขอเบิกหัวหน้า HR + คำขอองค์กร)
  const requests = useMemo(
    () => getLiveBudgetRequests(allClaims, policyRequests),
    [allClaims, policyRequests]
  );

  const getStatus = useCallback(
    (id: string | number): Status => {
      const target = requests.find((x) => String(x.id) === String(id));
      if (target && (target.policyRequest || target.claimId) && target.status) {
        return target.status;
      }
      return status[id] ?? "pending";
    },
    [requests, status]
  );

  const getRejectReason = useCallback(
    (id: string | number): string | undefined => {
      const target = requests.find((x) => String(x.id) === String(id));
      if (target?.rejectReason) return target.rejectReason;
      return rejectReasons[id];
    },
    [requests, rejectReasons]
  );

  const notices = useMemo<Notice[]>(() => {
    const requestNotices: Notice[] = requests.map((r) => ({
      text: `มีคำขอใหม่ "${r.title}" ${fmt(r.amount)} บาท${r.urgent ? " (เร่งด่วน)" : ""}`,
      time: `ยื่นเมื่อ ${r.date}`,
      read: allReadOverride || getStatus(r.id) !== "pending",
    }));
    const merged = [...actionNotices, ...requestNotices];
    return allReadOverride ? merged.map((n) => ({ ...n, read: true })) : merged;
  }, [requests, getStatus, actionNotices, allReadOverride]);

  const decide = (
    id: string | number,
    act: "approved" | "rejected",
    rejectReason?: string
  ): (() => void) | undefined => {
    if (getStatus(id) !== "pending") return undefined;

    const r = requests.find((x) => String(x.id) === String(id));
    if (!r) return undefined;

    const cred = getCredential();
    const managerName =
      getEmployeeNameByCode(cred?.empCode) || "ผู้บริหาร (MD/Executive)";
    const reasonTrimmed = rejectReason?.trim();

    let undoFn: (() => void) | undefined;

    // 1. คำขอแก้ไข/เพิ่ม/ลบสวัสดิการจาก HR
    if (r.policyRequest) {
      const previousRequest = r.policyRequest;
      const previousPoliciesSnapshot = [...policies];

      resolvePolicyRequest(
        r.policyRequest.requestId,
        act,
        managerName,
        reasonTrimmed
      );

      undoFn = () => {
        revertPolicyRequest(previousRequest, previousPoliciesSnapshot);
      };
    }
    // 2. คำขอเบิกสวัสดิการของหัวหน้า HR -> อนุมัติแล้วส่งต่อไปการเงิน (approved_hr) + สะสมยอดในงบอนุมัติ HR
    else if (r.claimId) {
      const claimId = r.claimId;
      const previousClaim = allClaims.find((c) => c.claimId === claimId);
      const actionAt = new Date().toISOString();

      updateClaim(claimId, (c) => ({
        ...c,
        status: act === "approved" ? "approved_hr" : "rejected_hr",
        statusNote:
          act === "approved"
            ? "อนุมัติโดยผู้บริหารเรียบร้อย รอฝ่ายการเงินดำเนินการโอนเงิน"
            : reasonTrimmed || "ผู้บริหารปฏิเสธคำขอ",
        approver: managerName,
        approvedAmount: act === "approved" ? c.amountRequested : 0,
        details: {
          ...c.details,
          actionAt,
          approvedByManager: act === "approved",
          rejectedByManager: act === "rejected",
        },
      }));

      if (previousClaim) {
        undoFn = () => {
          updateClaim(claimId, () => previousClaim);
        };
      }
    }
    // 3. คำของบประมาณระดับองค์กร (initialRequests)
    else {
      const prevStatusMap = { ...status };
      const prevReasonsMap = { ...rejectReasons };
      const newStatus = { ...status, [id]: act };
      setStatus(newStatus);

      const newReasons =
        act === "rejected" && reasonTrimmed
          ? { ...rejectReasons, [id]: reasonTrimmed }
          : rejectReasons;
      if (act === "rejected" && reasonTrimmed) {
        setRejectReasons(newReasons);
      }

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(newStatus));
          localStorage.setItem(REJECT_REASONS_KEY, JSON.stringify(newReasons));
        } catch {
          /* ignore */
        }
      }

      undoFn = () => {
        setStatus(prevStatusMap);
        setRejectReasons(prevReasonsMap);
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(prevStatusMap));
            localStorage.setItem(
              REJECT_REASONS_KEY,
              JSON.stringify(prevReasonsMap)
            );
          } catch {
            /* ignore */
          }
        }
      };
    }

    setAllReadOverride(false);

    const fundName = r.fund === "reserve" ? "งบสำรองฉุกเฉิน" : "งบสวัสดิการ";
    const text =
      act === "approved"
        ? r.policyRequest
          ? `อนุมัติ "${r.title}" เรียบร้อยแล้ว`
          : `อนุมัติ "${r.title}" (${fundName}) ${fmt(r.amount)} บาท`
        : `ไม่อนุมัติ "${r.title}"${reasonTrimmed ? ` · เหตุผล: ${reasonTrimmed}` : ""}`;
    const time = `${new Date().toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    })} น.`;
    setActionNotices((prev) => [{ text, time, read: false }, ...prev]);

    // บันทึกเข้า Audit Trail กลางของระบบ
    addAuditLog(
      act === "approved"
        ? "อนุมัติคำขอเบิก/งบประมาณ"
        : "ปฏิเสธคำขอเบิก/งบประมาณ",
      `${r.type}: ${r.title} · ยอดเงิน ${fmt(r.amount)} บาท · แผนก ${r.department || "ทั่วไป"}${reasonTrimmed ? ` · เหตุผล: ${reasonTrimmed}` : ""}`,
      "normal",
      managerName,
      "Executive"
    );

    return undoFn;
  };

  const markAllRead = () => {
    setAllReadOverride(true);
    setActionNotices((n) => n.map((x) => ({ ...x, read: true })));
  };

  const approvedList = requests.filter((r) => getStatus(r.id) === "approved");
  const pendingList = requests.filter((r) => getStatus(r.id) === "pending");

  const approvedReserveAmount = approvedList
    .filter((r) => r.fund === "reserve" && !r.claimId && !r.policyRequest)
    .reduce((t, r) => t + r.amount, 0);

  // ยอดใช้ไปของงบสวัสดิการปี 2569 ใช้สูตรกลางเดียวกับฝ่ายการเงิน (หักยอดจริงเมื่อสถานะเป็น "success")
  const calc = {
    pendingTotal: pendingList.reduce((t, r) => t + r.amount, 0),
    pendingCount: pendingList.length,
    budgetUsed: budgetSummary.paidTotal,
    reserveUsed: reserve.used + approvedReserveAmount,
    apCount: approvedList.length,
    apAmount: approvedList.reduce((t, r) => t + r.amount, 0),
  };

  return (
    <ApprovalContext.Provider
      value={{
        getStatus,
        getRejectReason,
        decide,
        notices,
        markAllRead,
        allRequests: requests,
        calc,
      }}
    >
      {children}
    </ApprovalContext.Provider>
  );
}
