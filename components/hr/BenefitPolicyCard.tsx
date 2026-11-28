"use client";

import { BenefitPolicyConfig, PolicyChangeAction } from "@/data/benefit";
import { cn } from "@/utils/cn";
import { Clock, Pencil } from "lucide-react";

export interface BenefitPolicyCardProps {
  policy: BenefitPolicyConfig;
  isPendingApproval?: boolean;
  pendingAction?: PolicyChangeAction;
  onToggleActive: (policyId: string) => void;
  onEdit: (policy: BenefitPolicyConfig) => void;
}

export function BenefitPolicyCard({
  policy,
  isPendingApproval = false,
  pendingAction,
  onToggleActive,
  onEdit,
}: BenefitPolicyCardProps) {
  const isActive = policy.active;
  const isPendingCreate = isPendingApproval && pendingAction === "create";

  return (
    <div
      className={cn(
        "flex flex-col justify-between rounded-3xl border p-4 sm:p-6 transition-all",
        isActive
          ? "border-zinc-200/90 bg-white shadow-[0_2px_12px_rgba(0,0,0,0.02)]"
          : "border-zinc-200/70 bg-white/70 opacity-85 shadow-2xs"
      )}
    >
      <div>
        {/* Top Row: Code & Limit Text */}
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-zinc-400">
          <div className="flex items-center gap-2">
            <span>{policy.code}</span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-normal text-zinc-500">
              {policy.category}
            </span>
          </div>
          <span className="shrink-0">{policy.maxPerTimeText}</span>
        </div>

        {/* Benefit Name & Subtitle */}
        <h3
          className={cn(
            "text-base font-bold leading-snug",
            isActive ? "text-zinc-900" : "text-zinc-700"
          )}
        >
          {policy.name}
        </h3>
        <p className="mt-1 mb-5 text-xs text-zinc-400">
          {policy.subtitle || policy.description || "-"}
        </p>

        {/* Info rows */}
        <div className="mb-6 space-y-2 border-t border-zinc-100 pt-4 text-xs">
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-zinc-400">วงเงิน / เงื่อนไข :</span>
            <span
              className={cn(
                "text-right font-medium",
                isActive ? "text-zinc-700" : "text-zinc-600"
              )}
            >
              {policy.limitPerTime || "ตามเงื่อนไข"}
              {policy.maxTimesPerYear && policy.maxTimesPerYear !== "ไม่จำกัด"
                ? ` (${policy.maxTimesPerYear})`
                : ""}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-zinc-400">เบิกในฐานะ :</span>
            <span
              className={cn(
                "text-right",
                isActive ? "text-zinc-700" : "text-zinc-600"
              )}
            >
              {policy.claimAs || "ตนเอง"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-zinc-400">กลุ่มผู้ใช้สิทธิ์ :</span>
            <span
              className={cn(
                "text-right",
                isActive ? "text-zinc-700" : "text-zinc-600"
              )}
            >
              {policy.eligibleGroup || "พนักงานทุกคน"}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="shrink-0 text-zinc-400">เอกสารจำเป็น :</span>
            <span
              className={cn(
                "line-clamp-1 text-right",
                isActive ? "text-zinc-700" : "text-zinc-600"
              )}
              title={policy.requiredDocs}
            >
              {policy.requiredDocs || "ใบเสร็จรับเงิน"}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer: Toggle Switch & Edit button / Pending Approval Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-4">
        {isPendingCreate ? (
          <span className="text-xs font-medium text-amber-700">
            คำขอเพิ่มสวัสดิการใหม่
          </span>
        ) : (
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "text-xs font-medium",
                isActive ? "text-zinc-700" : "text-zinc-400"
              )}
            >
              {isActive ? "เปิดใช้งาน" : "ปิดใช้งาน"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={`${isActive ? "ปิด" : "เปิด"}ใช้งาน ${policy.name}`}
              onClick={() => onToggleActive(policy.id)}
              className={cn(
                "relative h-5 w-10 cursor-pointer rounded-full p-0.5 transition-colors",
                isActive ? "bg-emerald-500" : "bg-zinc-300"
              )}
            >
              <div
                className={cn(
                  "size-4 transform rounded-full bg-white shadow-sm transition-transform",
                  isActive ? "translate-x-5" : "translate-x-0"
                )}
              />
            </button>
          </div>
        )}

        {isPendingApproval ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 select-none">
            <Clock className="size-3.5 text-amber-600" />
            รอผู้บริหารตรวจสอบ
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onEdit(policy)}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs transition-colors hover:bg-zinc-50",
              isActive ? "text-zinc-700" : "text-zinc-600"
            )}
          >
            <Pencil
              className={cn(
                "size-3",
                isActive ? "text-zinc-500" : "text-zinc-400"
              )}
            />
            แก้ไข
          </button>
        )}
      </div>
    </div>
  );
}
