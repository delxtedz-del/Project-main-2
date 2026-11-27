"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  RotateCw,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  Popover,
} from "react-aria-components";
import { cn } from "@/utils/cn";

export type HrSelectorStatus = "pending_hr" | "approved_hr" | "rejected_hr";
export type FinanceSelectorStatus =
  | "pending_fin"
  | "success"
  | "approved_fin"
  | "rejected_fin";

export type ClaimStatusSelectorType =
  | HrSelectorStatus
  | FinanceSelectorStatus
  | string;

interface StatusConfigItem {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  badgeClass: string;
  activeMenuClass: string;
}

const STATUS_CONFIG: Record<string, StatusConfigItem> = {
  // HR Mode
  pending_hr: {
    label: "รออนุมัติ",
    icon: RotateCw,
    iconClass: "size-3 text-amber-500",
    badgeClass:
      "border-amber-300 text-amber-600 bg-amber-50/50 hover:bg-amber-100/60",
    activeMenuClass: "bg-amber-50 font-semibold text-amber-700",
  },
  approved_hr: {
    label: "อนุมัติแล้ว",
    icon: CheckCircle2,
    iconClass: "size-3 text-emerald-600",
    badgeClass:
      "border-emerald-300 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100/60",
    activeMenuClass: "bg-emerald-50 font-semibold text-emerald-700",
  },
  rejected_hr: {
    label: "ปฏิเสธ",
    icon: XCircle,
    iconClass: "size-3 text-rose-500",
    badgeClass:
      "border-rose-300 text-rose-600 bg-rose-50/50 hover:bg-rose-100/60",
    activeMenuClass: "bg-rose-50 font-semibold text-rose-700",
  },

  // Finance Mode (4 รายการ)
  pending_fin: {
    label: "รอตรวจสอบ",
    icon: RotateCw,
    iconClass: "size-3 text-amber-500",
    badgeClass:
      "border-amber-400 text-amber-600 bg-amber-50/60 hover:bg-amber-100/70",
    activeMenuClass: "bg-amber-50 font-semibold text-amber-700",
  },
  success: {
    label: "จ่ายแล้ว",
    icon: CheckCircle2,
    iconClass: "size-3 text-emerald-600",
    badgeClass:
      "border-emerald-400 text-emerald-700 bg-emerald-50/60 hover:bg-emerald-100/70",
    activeMenuClass: "bg-emerald-50 font-semibold text-emerald-700",
  },
  approved_fin: {
    label: "อนุมัติแล้ว (รอโอน)",
    icon: Clock,
    iconClass: "size-3 text-sky-500",
    badgeClass:
      "border-sky-400 text-sky-600 bg-sky-50/60 hover:bg-sky-100/70",
    activeMenuClass: "bg-sky-50 font-semibold text-sky-700",
  },
  rejected_fin: {
    label: "ปฏิเสธ",
    icon: XCircle,
    iconClass: "size-3 text-rose-500",
    badgeClass:
      "border-rose-400 text-rose-600 bg-rose-50/60 hover:bg-rose-100/70",
    activeMenuClass: "bg-rose-50 font-semibold text-rose-700",
  },
};

const HR_OPTIONS: HrSelectorStatus[] = [
  "pending_hr",
  "approved_hr",
  "rejected_hr",
];

const FINANCE_OPTIONS: FinanceSelectorStatus[] = [
  "approved_fin",
  "success",
];

export interface ClaimStatusSelectorProps<
  T extends ClaimStatusSelectorType = ClaimStatusSelectorType,
> {
  status: T;
  mode?: "hr" | "finance";
  onChange?: (newStatus: T) => void;
  disabled?: boolean;
  className?: string;
}

export function ClaimStatusSelector<
  T extends ClaimStatusSelectorType = ClaimStatusSelectorType,
>({
  status,
  mode = "hr",
  onChange,
  disabled = false,
  className = "",
}: ClaimStatusSelectorProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  const optionKeys = mode === "finance" ? FINANCE_OPTIONS : HR_OPTIONS;
  const fallbackKey = mode === "finance" ? "pending_fin" : "pending_hr";
  const currentConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG[fallbackKey];
  const CurrentIcon = currentConfig.icon;
  const isInteractive = Boolean(onChange) && !disabled;

  const handleSelect = (newStatus: string) => {
    if (onChange) {
      onChange(newStatus as T);
    }
    setIsOpen(false);
  };

  if (!isInteractive) {
    return (
      <span
        className={cn(
          "inline-flex cursor-default items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-normal whitespace-nowrap",
          currentConfig.badgeClass,
          className
        )}
      >
        <span>{currentConfig.label}</span>
        <CurrentIcon className={currentConfig.iconClass} />
      </span>
    );
  }

  return (
    <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
      <DialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
        <AriaButton
          aria-label={`เปลี่ยนสถานะ (ปัจจุบัน: ${currentConfig.label})`}
          className={cn(
            "group inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-normal whitespace-nowrap shadow-2xs transition-all outline-none hover:shadow-xs",
            currentConfig.badgeClass,
            className
          )}
        >
          <span>{currentConfig.label}</span>
          <CurrentIcon className={currentConfig.iconClass} />
          <ChevronDown className="ml-0.5 size-2.5 opacity-50 transition-transform group-hover:opacity-90 group-data-[state=open]:rotate-180" />
        </AriaButton>

        <Popover placement="bottom" offset={6} className="z-50 outline-none">
          <Dialog className="w-44 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl outline-none">
            <div className="px-2.5 py-1 text-[10px] font-medium text-zinc-400">
              เปลี่ยนสถานะเป็น
            </div>

            <div className="flex flex-col gap-0.5">
              {optionKeys.map((optKey) => {
                const cfg = STATUS_CONFIG[optKey];
                const OptIcon = cfg.icon;
                const isSelected = status === optKey;
                return (
                  <button
                    key={optKey}
                    type="button"
                    onClick={() => handleSelect(optKey)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-left text-xs transition-colors",
                      isSelected
                        ? cfg.activeMenuClass
                        : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                    )}
                  >
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <OptIcon className={cfg.iconClass} />
                      {cfg.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Dialog>
        </Popover>
      </DialogTrigger>
    </span>
  );
}

export default ClaimStatusSelector;
