"use client";

import React, { useState } from "react";
import { useBudgetSummary } from "@/hooks/useBenefitsStore";
import { ChevronDown, Wallet, Clock, CheckCircle2, PiggyBank } from "lucide-react";

const fmt = (n: number) => n.toLocaleString("th-TH");

export interface FinanceBudgetOverviewProps {
  fiscalYear?: string;
  defaultExpanded?: boolean;
}

export function FinanceBudgetOverview({
  fiscalYear = "2569",
  defaultExpanded = false,
}: FinanceBudgetOverviewProps) {
  const budget = useBudgetSummary(fiscalYear);
  const [expanded, setExpanded] = useState(defaultExpanded);

  const paidPercent =
    budget.totalBudget > 0
      ? Math.min(100, (budget.paidTotal / budget.totalBudget) * 100)
      : 0;
  const pendingPercent =
    budget.totalBudget > 0
      ? Math.min(
          100 - paidPercent,
          (budget.approvedPendingPayTotal / budget.totalBudget) * 100
        )
      : 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
      {/* Top Overview Row */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-gray-900">
                งบประมาณสวัสดิการประจำปี {budget.fiscalYear}
              </h3>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                ซิงก์ร่วมกับฝ่ายบริหาร
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              หักยอดงบประมาณจริงทันทีเมื่อเปลี่ยนสถานะคำขอสวัสดิการเป็น &quot;จ่ายแล้ว&quot;
            </p>
          </div>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-emerald-50/60 hover:border-emerald-300 text-xs font-medium text-gray-700 hover:text-[#105647] transition cursor-pointer"
          >
            <span>
              {expanded
                ? "ซ่อนรายละเอียด 4 หมวด"
                : "ดูวงเงิน 4 หมวด / รายสวัสดิการ"}
            </span>
            <ChevronDown
              className={`size-3.5 transition-transform duration-200 ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* 4 Summary Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 sm:p-3.5">
            <div className="flex items-center justify-between text-[11px] text-gray-500">
              <span className="truncate">วงเงินงบทั้งปี</span>
              <Wallet className="size-3.5 shrink-0 text-gray-400" />
            </div>
            <p className="mt-1.5 text-sm sm:text-base font-bold text-gray-900 truncate">
              ฿{fmt(budget.totalBudget)}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-3 sm:p-3.5">
            <div className="flex items-center justify-between text-[11px] text-emerald-700">
              <span className="truncate">จ่ายแล้ว (หักงบจริง)</span>
              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
            </div>
            <p className="mt-1.5 text-sm sm:text-base font-bold text-[#105647] truncate">
              ฿{fmt(budget.paidTotal)}
            </p>
          </div>

          <div className="rounded-xl border border-amber-100 bg-amber-50/40 p-3 sm:p-3.5">
            <div className="flex items-center justify-between text-[11px] text-amber-700">
              <span className="truncate">รอการเงินโอนจ่าย</span>
              <Clock className="size-3.5 shrink-0 text-amber-600" />
            </div>
            <p className="mt-1.5 text-sm sm:text-base font-bold text-amber-700 truncate">
              ฿{fmt(budget.approvedPendingPayTotal)}
            </p>
          </div>

          <div className="rounded-xl border border-teal-100 bg-teal-50/40 p-3 sm:p-3.5">
            <div className="flex items-center justify-between text-[11px] text-teal-800">
              <span className="truncate">คงเหลือสุทธิ</span>
              <PiggyBank className="size-3.5 shrink-0 text-teal-700" />
            </div>
            <p className="mt-1.5 text-sm sm:text-base font-bold text-teal-900 truncate">
              ฿{fmt(budget.remainingTotal)}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="h-2 w-full rounded-full bg-gray-100 overflow-hidden flex">
            <div
              className="h-full bg-[#105647] transition-all duration-300"
              style={{ width: `${paidPercent}%` }}
              title={`จ่ายแล้ว ${paidPercent.toFixed(2)}%`}
            />
            {pendingPercent > 0 && (
              <div
                className="h-full bg-amber-400 transition-all duration-300"
                style={{ width: `${pendingPercent}%` }}
                title={`รอโอนจ่าย ${pendingPercent.toFixed(2)}%`}
              />
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] text-gray-400">
            <span>
              ใช้จริงแล้ว {paidPercent.toFixed(2)}% ของงบประจำปี
            </span>
            <span>
              คงเหลือ {fmt(budget.remainingTotal)} / {fmt(budget.totalBudget)} บาท
            </span>
          </div>
        </div>
      </div>

      {/* Expandable 4-Group & Per-Benefit Breakdown */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/50 p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
          {budget.groups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-gray-200/80 bg-white p-3.5 sm:p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2 border-b border-gray-100 pb-2.5">
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-gray-900">
                    {group.title}
                  </h4>
                  <p className="text-[11px] text-gray-400 mt-0.5">
                    วงเงินหมวด ฿{fmt(group.budgetLimit)} • จ่ายแล้ว{" "}
                    <span className="font-semibold text-[#105647]">
                      ฿{fmt(group.paidAmount)}
                    </span>
                    {group.approvedPendingPayAmount > 0 && (
                      <>
                        {" "}
                        • รอจ่าย{" "}
                        <span className="font-semibold text-amber-700">
                          ฿{fmt(group.approvedPendingPayAmount)}
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-gray-400">คงเหลือหมวด</p>
                  <p className="text-xs font-bold text-teal-900">
                    ฿{fmt(group.remainingAmount)}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {group.items.map((item) => (
                  <div
                    key={item.benefitId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 text-xs py-1"
                  >
                    <div className="min-w-0">
                      <span className="font-mono text-[10px] text-gray-400 mr-1.5">
                        {item.benefitId}
                      </span>
                      <span className="font-medium text-gray-800 wrap-break-word">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-left sm:text-right shrink-0 whitespace-nowrap">
                      <span className="text-[11px] text-gray-500 mr-2">
                        จ่าย ฿{fmt(item.paidAmount)}
                        {item.approvedPendingPayAmount > 0 && (
                          <span className="text-amber-600 ml-1">
                            (รอ ฿{fmt(item.approvedPendingPayAmount)})
                          </span>
                        )}
                      </span>
                      <span className="font-semibold text-gray-900">
                        เหลือ ฿{fmt(item.remainingAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FinanceBudgetOverview;
