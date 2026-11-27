"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  getLiveBudgetRequests,
  reserve,
  type BudgetRequest,
  type ApprovalStatus,
} from "@/data/budget";
import { useBenefitClaims, useBudgetSummary } from "@/hooks/useBenefitsStore";
import { addAuditLog } from "@/data/it";

export type Status = ApprovalStatus;
export type Notice = { text: string; time: string; read: boolean };

const fmt = (n: number) => n.toLocaleString("th-TH");

type Ctx = {
  getStatus: (id: string | number) => Status;
  decide: (id: string | number, act: "approved" | "rejected") => void;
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
    // Safe fallback if used outside Provider
    return {
      getStatus: () => "pending" as Status,
      decide: () => {},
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

export default function ApprovalProvider({ children }: { children: ReactNode }) {
  const { allClaims, updateClaim } = useBenefitClaims();
  const budgetSummary = useBudgetSummary("2569");

  const [status, setStatus] = useState<Record<string | number, Status>>({});
  const [actionNotices, setActionNotices] = useState<Notice[]>([]);
  const [allReadOverride, setAllReadOverride] = useState(false);

  // โหลดสถานะการอนุมัติคำขอระดับองค์กรจาก localStorage
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          setStatus(JSON.parse(raw));
        }
      } catch {
        /* ignore */
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // ซิงก์คำขอรออนุมัติแบบเรียลไทม์จาก Store กลาง (คำขอองค์กร + คำขอสวัสดิการที่รอตรวจ)
  const requests = useMemo(
    () => getLiveBudgetRequests(allClaims),
    [allClaims]
  );

  const notices = useMemo<Notice[]>(() => {
    const requestNotices: Notice[] = requests.map((r) => ({
      text: `มีคำขอใหม่ "${r.title}" ${fmt(r.amount)} บาท${r.urgent ? " (เร่งด่วน)" : ""}`,
      time: `ยื่นเมื่อ ${r.date}`,
      read: allReadOverride || status[r.id] !== undefined,
    }));
    const merged = [...actionNotices, ...requestNotices];
    return allReadOverride ? merged.map((n) => ({ ...n, read: true })) : merged;
  }, [requests, status, actionNotices, allReadOverride]);

  const getStatus = (id: string | number): Status => status[id] ?? "pending";

  const decide = (id: string | number, act: "approved" | "rejected") => {
    if (status[id]) return; // ตัดสินแล้วไม่ทำซ้ำ

    const r = requests.find((x) => String(x.id) === String(id));
    if (!r) return;

    const newStatus = { ...status, [id]: act };
    setStatus(newStatus);
    setAllReadOverride(false);

    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newStatus));
      } catch {
        /* ignore */
      }
    }

    // หากเป็นคำขอเบิกสวัสดิการของพนักงาน ให้ซิงก์สถานะผ่าน Store กลางทันที
    if (r.claimId) {
      const actionAt = new Date().toISOString();
      updateClaim(r.claimId, (c) => ({
        ...c,
        status: act === "approved" ? "approved_hr" : "rejected_hr",
        statusNote:
          act === "approved"
            ? "ผู้บริหารอนุมัติคำขอแล้ว ส่งต่อฝ่ายการเงินดำเนินการโอนเงิน"
            : "ผู้บริหารปฏิเสธคำขอ",
        approver: "ผู้บริหาร (IT/CEO)",
        approvedAmount: act === "approved" ? c.amountRequested : 0,
        details: { ...c.details, actionAt },
      }));
    }

    const fundName = r.fund === "reserve" ? "งบสำรองฉุกเฉิน" : "งบสวัสดิการ";
    const text =
      act === "approved"
        ? `อนุมัติ "${r.title}" หัก${fundName} ${fmt(r.amount)} บาท`
        : `ไม่อนุมัติ "${r.title}" (ไม่มีการหักงบ)`;
    const time = `${new Date().toLocaleTimeString("th-TH", {
      hour: "2-digit",
      minute: "2-digit",
    })} น.`;
    setActionNotices((prev) => [{ text, time, read: false }, ...prev]);

    // บันทึกเข้า Audit Trail กลางของระบบ
    addAuditLog(
      act === "approved" ? "อนุมัติคำขอเบิก/งบประมาณ" : "ปฏิเสธคำขอเบิก/งบประมาณ",
      `${r.type}: ${r.title} · ยอดเงิน ${fmt(r.amount)} บาท · แผนก ${r.department || "ทั่วไป"}`,
      "normal",
      "ผู้บริหาร (IT/CEO)",
      "Executive"
    );
  };

  const markAllRead = () => {
    setAllReadOverride(true);
    setActionNotices((n) => n.map((x) => ({ ...x, read: true })));
  };

  const approvedList = requests.filter((r) => (status[r.id] ?? "pending") === "approved");
  const pendingList = requests.filter((r) => (status[r.id] ?? "pending") === "pending");

  const approvedReserveAmount = approvedList
    .filter((r) => r.fund === "reserve" && !r.claimId)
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
