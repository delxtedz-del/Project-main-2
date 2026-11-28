"use client";

import {
  FilterOption,
  SearchableCheckboxFilter,
} from "@/components/claim/SearchableCheckboxFilter";
import { Benefits, isRejectedClaimStatus } from "@/data/benefit";
import { AlertTriangle, Check, FileText, X } from "lucide-react";
import { useState } from "react";

const REJECT_REASON_OPTIONS: FilterOption<string>[] = [
  {
    value: "เอกสารประกอบไม่ครบถ้วนหรืออ่านไม่ชัดเจน",
    label: "เอกสารประกอบไม่ครบถ้วนหรืออ่านไม่ชัดเจน",
  },
  {
    value: "ยอดเงินที่เบิกเกินสิทธิ์คงเหลือหรือเกินวงเงินกำหนด",
    label: "ยอดเงินที่เบิกเกินสิทธิ์คงเหลือหรือเกินวงเงินกำหนด",
  },
  {
    value: "รายการไม่เข้าเงื่อนไขตามนโยบายสวัสดิการบริษัท",
    label: "รายการไม่เข้าเงื่อนไขตามนโยบายสวัสดิการบริษัท",
  },
  {
    value: "ใบเสร็จหมดอายุหรือไม่อยู่ในรอบเบิกที่กำหนด",
    label: "ใบเสร็จหมดอายุหรือไม่อยู่ในรอบเบิกที่กำหนด",
  },
  { value: "อื่นๆ", label: "อื่นๆ" },
];

function formatThaiDateTime(isoOrFallback?: string | null): string {
  if (isoOrFallback) {
    const parsed = new Date(isoOrFallback);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = new Intl.DateTimeFormat("th-TH", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(parsed);
      return `${formatted} น.`;
    }
  }
  return "-";
}

function formatFallbackThaiSlashDateTime(thaiSlash?: string | null): string {
  if (!thaiSlash) return "-";
  const parts = thaiSlash.split("/");
  if (parts.length !== 3) return `${thaiSlash} 09:00:00 น.`;
  const [d, m, y] = parts;
  const ceYear = Number(y) - 543;
  const date = new Date(ceYear, Number(m) - 1, Number(d), 9, 0, 0);
  if (Number.isNaN(date.getTime())) return `${thaiSlash} 09:00:00 น.`;
  return formatThaiDateTime(date.toISOString());
}

export interface ClaimDetailDrawerProps {
  claim: Benefits;
  mode: "employee" | "hr" | "finance";
  bankName?: string;
  bankAccount?: string;
  actionDisabledReason?: string | null;
  onClose: () => void;
  onApprove?: (claimId: string) => void;
  onConfirmDocumentReceived?: (claimId: string) => void;
  onReject?: (claimId: string, reasonNote: string) => void;
  onCancelClaim?: (claimId: string) => void;
}

export function ClaimDetailDrawer({
  claim,
  mode,
  bankName,
  bankAccount,
  actionDisabledReason,
  onClose,
  onApprove,
  onConfirmDocumentReceived,
  onReject,
  onCancelClaim,
}: ClaimDetailDrawerProps) {
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState<string[]>([]);
  const [rejectNote, setRejectNote] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const selectedRejectReason = rejectReason[0] ?? "";
  const isOtherRejectReason = selectedRejectReason === "อื่นๆ";

  const resetRejectForm = () => {
    setIsRejecting(false);
    setRejectReason([]);
    setRejectNote("");
    setRejectError(null);
  };

  const handleConfirmReject = () => {
    if (!selectedRejectReason) {
      setRejectError("กรุณาเลือกเหตุผลในการปฏิเสธ");
      return;
    }
    if (isOtherRejectReason && !rejectNote.trim()) {
      setRejectError("กรุณาระบุเหตุผลเพิ่มเติม");
      return;
    }

    const finalReasonNote = isOtherRejectReason
      ? rejectNote.trim()
      : rejectNote.trim()
        ? `${selectedRejectReason} (${rejectNote.trim()})`
        : selectedRejectReason;

    onReject?.(claim.claimId, finalReasonNote);
  };

  const actionAtRaw =
    typeof claim.details?.actionAt === "string"
      ? claim.details.actionAt
      : null;

  const actionTimestampLabel = actionAtRaw
    ? formatThaiDateTime(actionAtRaw)
    : formatFallbackThaiSlashDateTime(claim.disbursement || claim.requestDate);

  return (
    <div className="relative w-full rounded-t-3xl sm:rounded-2xl border border-zinc-200/80 bg-white p-5 sm:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
      {/* Close Button */}
      <button
        type="button"
        aria-label="ปิดรายละเอียด"
        onClick={onClose}
        className="absolute top-4 right-4 sm:top-5 sm:right-5 cursor-pointer p-1.5 rounded-full hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-colors"
      >
        <X className="size-4" />
      </button>

      <h3 className="mb-4 sm:mb-5 text-base font-bold text-zinc-900">ข้อมูลผู้เบิก</h3>

      {/* Details Grid */}
      {mode === "finance" ? (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs text-zinc-700">
          <div>
            <span className="font-medium text-zinc-900">1. ชื่อ :</span>{" "}
            {claim.empName}
          </div>
          <div>
            <span className="font-medium text-zinc-900">2. แผนก :</span>{" "}
            {claim.details?.departmentName ||
              claim.department ||
              "People Operations"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">3. ชื่อธนาคาร :</span>{" "}
            {bankName || (claim.details?.bankName as string) || "-"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">4. เลขบัญชี :</span>{" "}
            {bankAccount || (claim.details?.bankAccount as string) || "-"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">5. ประเภท :</span>{" "}
            {claim.details?.benefitType || claim.benefitCategory}
          </div>
          <div>
            <span className="font-medium text-zinc-900">6. ยอดเงิน :</span>{" "}
            {(claim.approvedAmount > 0
              ? claim.approvedAmount
              : claim.amountRequested
            ).toLocaleString()}
          </div>
          <div>
            <span className="font-medium text-zinc-900">7. ยื่นในฐานะ :</span>{" "}
            {claim.claimType || "ตนเอง"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">
              8. วันที่ตามใบเสร็จ :
            </span>{" "}
            {claim.details?.receiptDate || claim.requestDate}
          </div>
          <div className="sm:col-span-2">
            <span className="font-medium text-zinc-900">
              9. เอกสารประกอบ :
            </span>
            <div className="mt-3 flex flex-wrap gap-4">
              {(
                claim.attachments && claim.attachments.length > 0
                  ? claim.attachments
                  : ["ใบเสร็จ_cs001.jpg", "ใบเสร็จ_cs002.jpg"]
              ).map((file, idx) => (
                <div
                  key={idx}
                  className="group flex cursor-pointer flex-col items-center gap-1"
                >
                  <div className="flex size-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 shadow-2xs transition-colors group-hover:border-zinc-400">
                    <FileText className="size-5" />
                  </div>
                  <span className="max-w-17.5 truncate text-center text-[10px] text-zinc-400">
                    {file}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 text-xs text-zinc-700">
          <div>
            <span className="font-medium text-zinc-900">1. ชื่อ :</span>{" "}
            {claim.empName}
          </div>
          <div>
            <span className="font-medium text-zinc-900">2. ตำแหน่ง :</span>{" "}
            {claim.details?.position || "Staff Member"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">3. แผนก :</span>{" "}
            {claim.details?.departmentName ||
              claim.department ||
              "People Operations"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">4. เบอร์โทร :</span>{" "}
            {claim.details?.phone || "081-234-5678"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">5. ประเภท :</span>{" "}
            {claim.details?.benefitType || claim.benefitCategory}
          </div>
          <div>
            <span className="font-medium text-zinc-900">6. ยอดเงิน :</span>{" "}
            {claim.amountRequested.toLocaleString()}
          </div>
          <div>
            <span className="font-medium text-zinc-900">7. ยื่นในฐานะ :</span>{" "}
            {claim.claimType || "ตนเอง"}
          </div>
          <div>
            <span className="font-medium text-zinc-900">
              8. วันที่ตามใบเสร็จ :
            </span>{" "}
            {claim.details?.receiptDate || claim.requestDate}
          </div>
          <div className="sm:col-span-2">
            <span className="font-medium text-zinc-900">9. คำอธิบาย :</span>{" "}
            {claim.details?.reason || "-"}
          </div>
          <div className="sm:col-span-2">
            <span className="font-medium text-zinc-900">
              10. เอกสารประกอบ :
            </span>
            <div className="mt-3 flex flex-wrap gap-4">
              {(
                claim.attachments || ["ใบเสร็จ_cs001.jpg", "ใบเสร็จ_cs002.jpg"]
              ).map((file, idx) => (
                <div
                  key={idx}
                  className="group flex cursor-pointer flex-col items-center gap-1"
                >
                  <div className="flex size-12 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-500 shadow-2xs transition-colors group-hover:border-zinc-400">
                    <FileText className="size-5" />
                  </div>
                  <span className="max-w-17.5 truncate text-center text-[10px] text-zinc-400">
                    {file}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mode 1: Employee */}
      {mode === "employee" && claim.status === "pending_document" && (
        <div className="border-t border-zinc-100 pt-3">
          <button
            type="button"
            onClick={() => onCancelClaim?.(claim.claimId)}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
          >
            ยกเลิก
          </button>
        </div>
      )}

      {/* Mode 2a-blocked: HR self-approval or HR Head escalation notice */}
      {mode === "hr" &&
        (claim.status === "pending_hr" ||
          claim.status === "pending_document") &&
        actionDisabledReason && (
          <div className="border-t border-zinc-100 pt-3">
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-amber-950">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
              <p className="text-xs leading-relaxed font-medium">
                {actionDisabledReason}
              </p>
            </div>
          </div>
        )}

      {/* Mode 2a: HR or Finance - actionable claims (Approve / Confirm Document / Reject with animated form) */}
      {((mode === "hr" &&
        !actionDisabledReason &&
        (claim.status === "pending_hr" ||
          claim.status === "pending_document")) ||
        (mode === "finance" &&
          (claim.status === "pending_fin" ||
            claim.status === "approved_hr"))) && (
        <>
          {mode === "hr" && claim.status === "pending_document" && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-amber-100/90 px-4 py-3 text-amber-950">
              <AlertTriangle className="size-5 shrink-0 text-amber-800" />
              <div className="flex-1 text-center text-xs leading-relaxed font-medium">
                <p>รายการนี้ต้องใช้เอกสารตัวจริง</p>
                <p>กรุณายืนยันว่าได้รับและตรวจสอบเอกสารครบถ้วนแล้ว</p>
              </div>
            </div>
          )}

          <div
            style={{
              transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
            }}
            className={`grid transition-[grid-template-rows] duration-420 ${
              isRejecting ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden">
              <div
                className={`space-y-4 pt-2 pb-5 transition-opacity ${
                  isRejecting
                    ? "opacity-100 delay-150 duration-300 ease-out"
                    : "pointer-events-none opacity-0 delay-0 duration-150 ease-in"
                }`}
              >
                {/* เหตุผลในการปฏิเสธ * */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-900">
                    เหตุผลในการปฏิเสธ <span className="text-rose-500">*</span>
                  </label>
                  <div className="w-full sm:w-[55%]">
                    <SearchableCheckboxFilter
                      options={REJECT_REASON_OPTIONS}
                      selectedValues={rejectReason}
                      onChange={(next) => {
                        setRejectReason(next);
                        setRejectError(null);
                      }}
                      selectionMode="single"
                      placeholder="เลือกเหตุผลในการปฏิเสธ"
                      sectionTitle="เหตุผลในการปฏิเสธ"
                      searchPlaceholder="ค้นหาเหตุผล..."
                      ariaLabel="เลือกเหตุผลในการปฏิเสธ"
                      className="rounded-2xl border-zinc-300 shadow-[0_2px_0_rgba(0,0,0,0.06)]"
                    />
                  </div>
                </div>

                {/* ระบุเหตุผลเพิ่มเติม */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-zinc-900">
                    ระบุเหตุผลเพิ่มเติม
                    {isOtherRejectReason && (
                      <span className="text-rose-500"> *</span>
                    )}
                  </label>
                  <input
                    type="text"
                    value={rejectNote}
                    onChange={(e) => {
                      setRejectNote(e.target.value);
                      setRejectError(null);
                    }}
                    placeholder="เช่น ข้อมูลไม่ครบถ้วน..."
                    className="h-11 w-full rounded-2xl border border-zinc-300 bg-white px-4 text-xs text-zinc-800 shadow-[0_2px_0_rgba(0,0,0,0.06)] outline-none transition-colors placeholder:text-zinc-400 focus:border-anyprimary-green-700 focus:ring-4 focus:ring-anyprimary-green-700/10"
                  />
                </div>

                {rejectError && (
                  <p className="text-xs font-medium text-rose-600">
                    {rejectError}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 border-t border-zinc-100 pt-3">
            <button
              type="button"
              style={{
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              onClick={() => {
                if (isRejecting) {
                  resetRejectForm();
                } else {
                  setIsRejecting(true);
                  setRejectError(null);
                }
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-all duration-420 ${
                isRejecting
                  ? "w-full sm:w-[35%] border-zinc-400 bg-zinc-100 text-zinc-600 shadow-[0_2px_0_rgba(0,0,0,0.08)] hover:bg-zinc-200/80"
                  : "w-full sm:w-1/2 border-rose-300 bg-white text-rose-600 hover:bg-rose-50"
              }`}
            >
              {isRejecting ? (
                "ยกเลิก"
              ) : (
                <>
                  <X className="size-3.5" />{" "}
                  {mode === "hr" && claim.status === "pending_document"
                    ? "ปฏิเสธคำขอ"
                    : "ไม่อนุมัติ"}
                </>
              )}
            </button>
            <button
              type="button"
              style={{
                transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
              }}
              onClick={() => {
                if (isRejecting) {
                  handleConfirmReject();
                } else if (mode === "hr" && claim.status === "pending_document") {
                  onConfirmDocumentReceived?.(claim.claimId);
                } else {
                  onApprove?.(claim.claimId);
                }
              }}
              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-all duration-420 ${
                isRejecting
                  ? "w-full sm:w-[65%] border-rose-400 bg-rose-50/90 text-rose-600 shadow-[0_2px_0_rgba(244,63,94,0.14)] hover:bg-rose-100"
                  : "w-full sm:w-1/2 border-emerald-400 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
              }`}
            >
              {isRejecting ? (
                "ยืนยันการปฏิเสธ"
              ) : (
                <>
                  <Check className="size-3.5" />{" "}
                  {mode === "hr" && claim.status === "pending_document"
                    ? "ได้รับเอกสารแล้ว"
                    : "อนุมัติ"}
                </>
              )}
            </button>
          </div>
        </>
      )}

      {/* Mode 2b: HR / Finance - finalized claims (Divider + Approval/Action Timestamp) */}
      {((mode === "hr" &&
        claim.status !== "pending_hr" &&
        claim.status !== "pending_document") ||
        (mode === "finance" &&
          (claim.status === "approved_fin" ||
            claim.status === "success" ||
            claim.status === "rejected_fin" ||
            claim.status === "rejected_hr"))) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
          <span>
            {isRejectedClaimStatus(claim.status)
              ? "ปฏิเสธเมื่อ"
              : claim.status === "success"
                ? "จ่ายเงินเมื่อ"
                : "อนุมัติเมื่อ"}
          </span>
          <span className="font-medium text-zinc-800">
            {actionTimestampLabel}
          </span>
        </div>
      )}
    </div>
  );
}
