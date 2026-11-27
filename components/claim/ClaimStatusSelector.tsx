"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, RotateCw, XCircle } from "lucide-react";

export type ClaimStatusSelectorType =
  | "pending_hr"
  | "approved"
  | "rejected"
  | string;

export interface ClaimStatusSelectorProps {
  status: ClaimStatusSelectorType;
  onChange?: (newStatus: "pending_hr" | "approved" | "rejected") => void;
  disabled?: boolean;
  className?: string;
}

const STATUS_CONFIG = {
  pending_hr: {
    label: "รออนุมัติ",
    icon: RotateCw,
    iconClass: "size-3 text-amber-500",
    badgeClass:
      "border-amber-300 text-amber-600 bg-amber-50/50 hover:bg-amber-100/60",
  },
  approved: {
    label: "อนุมัติแล้ว",
    icon: CheckCircle2,
    iconClass: "size-3 text-emerald-600",
    badgeClass:
      "border-emerald-300 text-emerald-700 bg-emerald-50/50 hover:bg-emerald-100/60",
  },
  rejected: {
    label: "ปฏิเสธ",
    icon: XCircle,
    iconClass: "size-3 text-rose-500",
    badgeClass:
      "border-rose-300 text-rose-600 bg-rose-50/50 hover:bg-rose-100/60",
  },
} as const;

export function ClaimStatusSelector({
  status,
  onChange,
  disabled = false,
  className = "",
}: ClaimStatusSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const currentConfig =
    STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ||
    STATUS_CONFIG.pending_hr;
  const CurrentIcon = currentConfig.icon;

  // ปิดเมนูเมื่อคลิกนอกกล่อง หรือกด Esc
  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (newStatus: "pending_hr" | "approved" | "rejected") => {
    if (onChange) {
      onChange(newStatus);
    }
    setIsOpen(false);
  };

  const isInteractive = Boolean(onChange) && !disabled;

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        disabled={!isInteractive}
        onClick={() => isInteractive && setIsOpen((prev) => !prev)}
        title={isInteractive ? "คลิกเพื่อเปลี่ยนสถานะ" : undefined}
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-normal transition-all ${
          currentConfig.badgeClass
        } ${isInteractive ? "group cursor-pointer shadow-2xs hover:shadow-xs" : "cursor-default"} ${className}`}
      >
        <span>{currentConfig.label}</span>
        <CurrentIcon className={currentConfig.iconClass} />
        {isInteractive && (
          <ChevronDown className="ml-0.5 size-2.5 opacity-40 transition-opacity group-hover:opacity-80" />
        )}
      </button>

      {/* Dropdown เมนูสำหรับเปลี่ยนสถานะ */}
      {isOpen && isInteractive && (
        <div className="animate-in fade-in zoom-in-95 absolute top-full left-1/2 z-50 mt-1.5 w-36 -translate-x-1/2 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl duration-100">
          <div className="px-2 py-1 text-[10px] font-medium text-zinc-400">
            เปลี่ยนสถานะเป็น
          </div>

          <button
            type="button"
            onClick={() => handleSelect("pending_hr")}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
              status === "pending_hr"
                ? "bg-amber-50 font-semibold text-amber-700"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <RotateCw className="size-3 text-amber-500" />
              รออนุมัติ
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect("approved")}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
              status === "approved"
                ? "bg-emerald-50 font-semibold text-emerald-700"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="size-3 text-emerald-600" />
              อนุมัติแล้ว
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelect("rejected")}
            className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
              status === "rejected"
                ? "bg-rose-50 font-semibold text-rose-700"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <XCircle className="size-3 text-rose-500" />
              ปฏิเสธ
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default ClaimStatusSelector;
