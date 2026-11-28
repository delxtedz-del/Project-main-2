"use client";

import { useCallback, useState } from "react";
import { AlertTriangle, Eye } from "lucide-react";
import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { BenefitPolicyModal } from "@/components/hr/BenefitPolicyModal";
import { type BudgetRequest } from "@/data/budget";
import { type PolicyChangeRequest } from "@/data/benefit";
import { useApprovals, type Status } from "./ApprovalProvider";

const tabs: { key: Status; label: string }[] = [
  { key: "pending", label: "รออนุมัติ" },
  { key: "approved", label: "อนุมัติแล้ว" },
  { key: "rejected", label: "ไม่อนุมัติ" },
];

export default function ApprovalList() {
  const [tab, setTab] = useState<Status>("pending");
  const { getStatus, getRejectReason, decide, allRequests } = useApprovals();

  // Read-only policy modal preview (when Manager clicks a policy edit request)
  const [viewingPolicyReq, setViewingPolicyReq] =
    useState<PolicyChangeRequest | null>(null);

  // Reject confirmation popup (Image 3 style — reason input instead of "ยืนยัน")
  const [rejectTarget, setRejectTarget] = useState<BudgetRequest | null>(null);
  const [rejectReasonInput, setRejectReasonInput] = useState("");

  // Full-screen ClaimActionToast queue
  const [toastQueue, setToastQueue] = useState<ClaimToastItem[]>([]);

  const enqueueToast = useCallback((item: Omit<ClaimToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToastQueue((prev) => [...prev, { ...item, id }]);
  }, []);

  const handleDequeueToast = useCallback((id: string) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const count = (s: Status) =>
    allRequests.filter((r) => getStatus(r.id) === s).length;

  // เรียงลำดับ: รายการเร่งด่วนขึ้นก่อน
  const shown = allRequests
    .filter((r) => getStatus(r.id) === tab)
    .sort((a, b) => Number(b.urgent) - Number(a.urgent));

  const handleApprove = (r: BudgetRequest) => {
    const undoFn = decide(r.id, "approved");
    const message = r.policyRequest
      ? `อนุมัติ "${r.title}" เรียบร้อยแล้ว`
      : r.isHrHeadClaim
        ? `อนุมัติ "${r.title}" และส่งต่อฝ่ายการเงินเรียบร้อยแล้ว`
        : `อนุมัติ "${r.title}" เรียบร้อยแล้ว`;

    enqueueToast({
      message,
      undoLabel: undoFn ? "เลิกทำ" : undefined,
      duration: 5000,
      onUndo: undoFn,
    });
  };

  const handleOpenRejectModal = (r: BudgetRequest) => {
    setRejectTarget(r);
    setRejectReasonInput("");
  };

  const handleConfirmReject = () => {
    if (!rejectTarget || !rejectReasonInput.trim()) return;
    const reason = rejectReasonInput.trim();
    const title = rejectTarget.title;
    decide(rejectTarget.id, "rejected", reason);
    setRejectTarget(null);
    setRejectReasonInput("");

    enqueueToast({
      message: `ปฏิเสธคำขอ "${title}" เรียบร้อยแล้ว`,
      duration: 5000,
    });
  };

  const policyPreviewTitle = viewingPolicyReq
    ? viewingPolicyReq.action === "create"
      ? "รายละเอียดคำขอเพิ่มสวัสดิการใหม่"
      : viewingPolicyReq.action === "delete"
        ? "รายละเอียดคำขอลบสวัสดิการ"
        : "รายละเอียดคำขอแก้ไขสวัสดิการ"
    : "รายละเอียดข้อมูลสวัสดิการ";

  return (
    <div className="font-line-seed-sans-th">
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-lg px-5 py-2 text-sm font-medium transition-colors ${
              tab === t.key
                ? "bg-gray-100 text-gray-900 font-semibold"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
          >
            {t.label}{" "}
            <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-xs text-gray-600 border border-gray-200">
              {count(t.key)}
            </span>
          </button>
        ))}
      </div>

      <ul className="divide-y divide-gray-100">
        {shown.length === 0 && (
          <li className="py-12 text-center text-gray-400">
            <p className="text-base font-medium">ไม่มีรายการในหมวดหมู่นี้</p>
          </li>
        )}
        {shown.map((r) => {
          const isPolicyReq = Boolean(r.policyRequest);
          const rejectReason = getRejectReason(r.id);

          return (
            <li
              key={r.id}
              onClick={() => {
                if (r.policyRequest) {
                  setViewingPolicyReq(r.policyRequest);
                }
              }}
              className={`flex flex-col sm:flex-row justify-between gap-4 sm:gap-6 py-4 sm:py-5 transition-colors ${
                isPolicyReq
                  ? "cursor-pointer rounded-xl px-3 -mx-3 hover:bg-gray-50/80"
                  : ""
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`rounded-full px-3 py-1 font-medium ${
                      isPolicyReq
                        ? "bg-emerald-50 text-[#105647] border border-emerald-200"
                        : r.isHrHeadClaim
                          ? "bg-sky-50 text-sky-700 border border-sky-200"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {r.type}
                  </span>
                  {r.fund === "reserve" && (
                    <span className="rounded-full bg-amber-50 text-amber-700 border border-amber-200 px-2.5 py-0.5 font-medium">
                      งบสำรองฉุกเฉิน
                    </span>
                  )}
                  {r.urgent && (
                    <span className="rounded-full bg-red-50 px-3 py-1 font-bold text-red-600">
                      เร่งด่วน
                    </span>
                  )}
                  {isPolicyReq && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      <Eye className="size-3.5" />
                      คลิกเพื่อดูรายละเอียดสวัสดิการ
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {r.title}
                </h3>
                <p className="mt-0.5 text-xs text-gray-500">
                  {r.empCode ? `รหัสพนักงาน ${r.empCode}` : ""}
                  {r.empName ? ` (${r.empName})` : ""}
                  {r.empCode ? " · " : ""}
                  {isPolicyReq
                    ? `ยื่นคำขอเมื่อ ${r.date}`
                    : `ผู้ได้รับผลกระทบ ${r.affected} คน · ยื่นเมื่อ ${r.date}`}
                </p>
                <p className="mt-2 text-sm text-gray-700 leading-relaxed">
                  {r.detail}
                </p>
                {tab === "rejected" && rejectReason && (
                  <p className="mt-2 inline-block rounded-lg bg-rose-50 border border-rose-200/80 px-3 py-1.5 text-xs font-medium text-rose-700">
                    เหตุผลที่ปฏิเสธ: {rejectReason}
                  </p>
                )}
              </div>

              <div
                className="shrink-0 text-left sm:text-right flex flex-col items-stretch sm:items-end justify-start gap-2.5 sm:gap-0"
                onClick={(e) => e.stopPropagation()}
              >
                <div>
                  <p className="text-xs text-gray-400">
                    {isPolicyReq ? "งบประมาณประจำปีที่เสนอ" : "จำนวนเงิน"}
                  </p>
                  <p className="text-lg sm:text-xl font-bold text-gray-900">
                    {r.amount.toLocaleString("th-TH")}{" "}
                    <span className="text-sm font-normal text-gray-500">
                      บาท
                    </span>
                  </p>
                </div>

                {tab === "pending" ? (
                  <div className="sm:mt-3 flex flex-wrap items-center gap-2">
                    {isPolicyReq && (
                      <button
                        type="button"
                        onClick={() => {
                          if (r.policyRequest) {
                            setViewingPolicyReq(r.policyRequest);
                          }
                        }}
                        className="flex-1 sm:flex-initial justify-center inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 px-3 py-2 text-xs sm:text-sm font-medium text-[#105647] transition-colors"
                      >
                        <Eye className="size-4" />
                        ดูข้อมูล
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleApprove(r)}
                      className="flex-1 sm:flex-initial cursor-pointer rounded-lg bg-[#105647] hover:bg-[#0c4337] px-4 py-2 text-xs sm:text-sm font-medium text-white transition-colors"
                    >
                      อนุมัติ
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenRejectModal(r)}
                      className="flex-1 sm:flex-initial cursor-pointer rounded-lg border border-gray-300 hover:bg-gray-50 px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 transition-colors"
                    >
                      ไม่อนุมัติ
                    </button>
                  </div>
                ) : (
                  <p
                    className={`sm:mt-3 text-sm font-semibold ${
                      tab === "approved" ? "text-[#105647]" : "text-red-600"
                    }`}
                  >
                    {tab === "approved" ? "✓ อนุมัติแล้ว" : "✕ ไม่อนุมัติ"}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {/* Read-only Policy Detail Modal (ไม่มี chevron / ช่องที่คลิกแก้ไขได้) */}
      {viewingPolicyReq && (
        <BenefitPolicyModal
          key={viewingPolicyReq.requestId}
          isOpen={Boolean(viewingPolicyReq)}
          editingPolicy={viewingPolicyReq.proposedPolicy}
          nextSuggestedCode={viewingPolicyReq.proposedPolicy.code}
          readOnly
          titleOverride={policyPreviewTitle}
          onClose={() => setViewingPolicyReq(null)}
        />
      )}

      {/* Reject Reason Popup (รูปแบบเดียวกับหน้ายืนยันลบสวัสดิการ แต่กรอกเหตุผลแทนพิมพ์ "ยืนยัน") */}
      {rejectTarget && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="size-6" />
            </div>
            <h4 className="mb-2 text-center text-lg font-bold text-zinc-900">
              ยืนยันการปฏิเสธคำขอ
            </h4>
            <p className="mb-4 text-center text-xs text-zinc-500">
              กรุณาระบุ{" "}
              <span className="font-semibold text-zinc-900">
                เหตุผลในการปฏิเสธ
              </span>{" "}
              สำหรับ &ldquo;{rejectTarget.title}&rdquo;
            </p>
            <input
              type="text"
              value={rejectReasonInput}
              onChange={(e) => setRejectReasonInput(e.target.value)}
              placeholder="กรุณาระบุเหตุผลในการปฏิเสธ..."
              autoFocus
              className="mb-5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-rose-500"
            />
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReasonInput("");
                }}
                className="cursor-pointer rounded-full border border-zinc-200 px-5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!rejectReasonInput.trim()}
                onClick={handleConfirmReject}
                className="cursor-pointer rounded-full bg-rose-600 px-6 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ยืนยันการปฏิเสธ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-screen Toast Queue */}
      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}
