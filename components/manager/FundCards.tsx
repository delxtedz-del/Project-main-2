"use client";

import { useState, useMemo } from "react";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import Section from "@/components/Section";
import { ModalContainer } from "@/components/tailgrids/core/overlay";
import {
  TabRoot,
  TabList,
  TabTrigger,
  TabContent,
} from "@/components/tailgrids/core/tabs";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxInputWrapper,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/tailgrids/core/combobox";
import { reserve } from "@/data/budget";
import { isApprovedOrPaidStatus } from "@/data/benefit";
import { isHrHeadEmployee } from "@/data/employees";
import { useBenefitClaims, useBudgetSummary } from "@/hooks/useBenefitsStore";
import { useApprovals } from "./ApprovalProvider";

const fmt = (n: number) => n.toLocaleString("th-TH");

const HR_BUDGET_LIMIT = 200_000;

function StatRow({
  limit,
  used,
  pendingAmount,
}: {
  limit: number;
  used: number;
  pendingAmount?: number;
}) {
  const remaining = Math.max(0, limit - used);
  const stats = [
    ["วงเงิน", limit],
    ["ใช้ไป (จ่ายแล้ว)", used],
    ["คงเหลือ", remaining],
  ] as const;

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
        {stats.map(([label, v]) => (
          <div key={label} className="py-2">
            <p className="text-sm text-gray-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {fmt(v)}{" "}
              <span className="text-sm font-normal text-gray-500">บาท</span>
            </p>
          </div>
        ))}
      </div>
      {typeof pendingAmount === "number" && pendingAmount > 0 && (
        <p className="text-center text-xs text-amber-700">
          รอฝ่ายการเงินโอนจ่ายเพิ่มเติม {fmt(pendingAmount)} บาท
        </p>
      )}
    </div>
  );
}

export default function FundSections() {
  const { calc, getStatus, allRequests } = useApprovals();
  const { allClaims } = useBenefitClaims();
  const budgetSummary = useBudgetSummary("2569");

  const [activeTab, setActiveTab] = useState<string>("welfare");
  const [isHrDetailOpen, setIsHrDetailOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>("family");
  const [selectedBenefitByGroup, setSelectedBenefitByGroup] = useState<
    Record<string, string>
  >({});

  const pendingOf = (fund: "budget" | "reserve") => {
    const list = allRequests.filter(
      (r) => r.fund === fund && getStatus(r.id) === "pending"
    );
    return {
      count: list.length,
      total: list.reduce((t, r) => t + r.amount, 0),
    };
  };
  const pb = pendingOf("budget");
  const pr = pendingOf("reserve");

  // รายการคำขอเบิกสวัสดิการของหัวหน้า HR ที่ผู้บริหารอนุมัติแล้ว (สะสมยอดในช่อง "งบอนุมัติ HR")
  const hrApprovedClaims = useMemo(() => {
    return allClaims.filter(
      (c) =>
        (isHrHeadEmployee(c.empCode) ||
          c.details?.approvedByManager === true) &&
        isApprovedOrPaidStatus(c.status)
    );
  }, [allClaims]);

  const hrUsed = useMemo(() => {
    return hrApprovedClaims.reduce(
      (t, c) =>
        t +
        (typeof c.approvedAmount === "number" && c.approvedAmount > 0
          ? c.approvedAmount
          : c.amountRequested || 0),
      0
    );
  }, [hrApprovedClaims]);

  const welfare = [
    ["วงเงิน", budgetSummary.totalBudget],
    ["ใช้ไป (จ่ายแล้ว)", budgetSummary.paidTotal],
    ["คงเหลือ", budgetSummary.remainingTotal],
  ] as const;

  const tabTriggerClass =
    "cursor-pointer px-1 pb-3 pt-2 text-sm sm:text-lg font-bold text-gray-400 whitespace-nowrap transition-colors hover:text-gray-600 data-[active=true]:text-[#105647] data-[active=true]:border-[#105647] data-[active=true]:border-b-2";

  const rightAside = (
    <div className="flex flex-wrap items-center gap-2 sm:gap-4 pb-2 text-xs sm:text-sm text-gray-500">
      {activeTab === "reserve" && (
        <span>
          รอพิจารณา {pr.count} รายการ · มูลค่า {fmt(pr.total)} บาท
        </span>
      )}
      {activeTab === "welfare" && (
        <span>
          รอการเงินโอนจ่าย {fmt(budgetSummary.approvedPendingPayTotal)} บาท
        </span>
      )}
      {activeTab === "hr" && (
        <>
          <span>อนุมัติแล้ว {hrApprovedClaims.length} รายการ</span>
          <button
            type="button"
            onClick={() => setIsHrDetailOpen(true)}
            className="inline-flex cursor-pointer items-center gap-0.5 font-semibold text-gray-900 hover:text-[#105647] transition-colors"
          >
            รายละเอียด
            <ChevronRight className="size-4" />
          </button>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-4 font-line-seed-sans-th">
      <Section
        title="งบสวัสดิการประจำปี 2569"
        aside={`รอการเงินโอนจ่าย ${fmt(budgetSummary.approvedPendingPayTotal)} บาท · รอพิจารณา ${pb.count} รายการ (${fmt(pb.total)} บาท)`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-linear-to-br from-brand-900 to-[#105647] p-4 sm:p-6 text-center text-white shadow-md">
          {welfare.map(([label, v]) => (
            <div key={label} className="py-1.5 sm:py-2">
              <p className="text-xs sm:text-sm text-white/70">{label}</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
                {fmt(v)}{" "}
                <span className="text-sm font-normal text-white/80">บาท</span>
              </p>
            </div>
          ))}
        </div>
      </Section>

      <TabRoot
        defaultValue="welfare"
        variant="minimal"
        onValueChange={setActiveTab}
        className="rounded-2xl border border-gray-200 bg-white px-4 sm:px-6 pt-3 shadow-xs font-line-seed-sans-th"
      >
        <TabList
          wrapperClassName="border-b border-gray-100 flex-wrap gap-y-1"
          className="gap-4 sm:gap-6 overflow-x-auto max-w-full"
          rightContent={rightAside}
        >
          <TabTrigger value="reserve" className={tabTriggerClass}>
            งบสำรองฉุกเฉิน
          </TabTrigger>
          <TabTrigger value="welfare" className={tabTriggerClass}>
            งบสวัสดิการ
          </TabTrigger>
          <TabTrigger value="hr" className={tabTriggerClass}>
            งบอนุมัติ HR
          </TabTrigger>
        </TabList>

        <TabContent value="reserve" className="py-6">
          <StatRow limit={reserve.limit} used={calc.reserveUsed} />
        </TabContent>

        <TabContent value="welfare" className="py-5">
          <div className="space-y-3">
            {budgetSummary.groups.map((group) => {
              const isOpen = openGroupId === group.id;
              const fallbackItem = group.items[0];
              const selectedId =
                selectedBenefitByGroup[group.id] ?? fallbackItem?.benefitId;
              const currentItem =
                group.items.find((item) => item.benefitId === selectedId) ??
                fallbackItem;

              return (
                <div
                  key={group.id}
                  className="rounded-xl border border-gray-100 bg-gray-50/30 px-4 py-3 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenGroupId((prev) =>
                          prev === group.id ? null : group.id
                        )
                      }
                      className="flex cursor-pointer items-center gap-2 text-left text-sm font-semibold text-gray-800 hover:text-[#105647] transition-colors"
                    >
                      <ChevronDown
                        size={16}
                        className={`text-gray-400 transition-transform ${
                          isOpen ? "" : "-rotate-90"
                        }`}
                      />
                      <span>{group.title}</span>
                      <span className="text-xs font-normal text-gray-400">
                        ({group.items.length} สวัสดิการ)
                      </span>
                    </button>

                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="rounded-full bg-white border border-gray-200 px-2.5 py-1 text-gray-600">
                        จ่ายแล้ว{" "}
                        <strong className="text-[#105647]">
                          {fmt(group.paidAmount)}
                        </strong>{" "}
                        / {fmt(group.budgetLimit)} บ.
                      </span>
                      <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-emerald-800 font-semibold">
                        คงเหลือหมวด {fmt(group.remainingAmount)} บ.
                      </span>
                    </div>
                  </div>

                  {isOpen && currentItem && (
                    <div className="space-y-4 border-t border-gray-100 pt-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-gray-500">
                          ยอดหมวดหมู่: วงเงิน {fmt(group.budgetLimit)} บ. · จ่ายแล้ว{" "}
                          <span className="font-semibold text-[#105647]">
                            {fmt(group.paidAmount)} บ.
                          </span>
                          {group.approvedPendingPayAmount > 0 && (
                            <>
                              {" "}
                              · รอโอนจ่าย{" "}
                              <span className="font-semibold text-amber-700">
                                {fmt(group.approvedPendingPayAmount)} บ.
                              </span>
                            </>
                          )}{" "}
                          · คงเหลือ{" "}
                          <span className="font-semibold text-gray-900">
                            {fmt(group.remainingAmount)} บ.
                          </span>
                        </div>

                        <div className="flex w-full sm:w-auto flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 text-sm">
                          <label
                            id={`welfare-select-label-${group.id}`}
                            className="text-xs sm:text-sm font-medium whitespace-nowrap text-gray-600"
                          >
                            เลือกสวัสดิการ
                          </label>
                          <div className="w-full sm:w-60">
                            <Combobox
                              aria-labelledby={`welfare-select-label-${group.id}`}
                              value={currentItem.benefitId}
                              inputValue={`${currentItem.benefitId} · ${currentItem.name}`}
                              onChange={(key) => {
                                if (key) {
                                  setSelectedBenefitByGroup((prev) => ({
                                    ...prev,
                                    [group.id]: String(key),
                                  }));
                                }
                                if (document.activeElement instanceof HTMLElement) {
                                  document.activeElement.blur();
                                }
                              }}
                              defaultFilter={() => true}
                              className="gap-0"
                            >
                              <ComboboxInputWrapper className="min-h-9.5 cursor-pointer rounded-xl border border-gray-300 bg-white shadow-xs transition outline-none hover:border-anyprimary-green-700 hover:bg-emerald-50/20 focus-within:border-anyprimary-green-700! focus-within:ring-4! focus-within:ring-anyprimary-green-700/15!">
                                <ComboboxInput
                                  readOnly
                                  style={{ outline: "none", boxShadow: "none" }}
                                  className="min-h-9.5 cursor-pointer rounded-xl pr-10 pl-3.5 text-sm font-medium text-gray-700 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0"
                                />
                                <ComboboxTrigger className="z-10 cursor-pointer text-gray-500 outline-none hover:text-black focus:outline-none focus-visible:outline-none data-focused:text-black" />
                              </ComboboxInputWrapper>

                              <ComboboxContent
                                offset={6}
                                className="z-50 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
                              >
                                <ComboboxList className="p-1.5">
                                  {group.items.map((item) => (
                                    <ComboboxItem
                                      key={item.benefitId}
                                      id={item.benefitId}
                                      textValue={`${item.benefitId} · ${item.name}`}
                                      className="rounded-lg py-2 pr-3 pl-8 text-sm font-medium text-gray-800 hover:bg-emerald-50/70 focus:bg-emerald-50/70 focus:text-black"
                                    >
                                      {item.benefitId} · {item.name}
                                    </ComboboxItem>
                                  ))}
                                </ComboboxList>
                              </ComboboxContent>
                            </Combobox>
                          </div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-white border border-gray-100 p-3">
                        <StatRow
                          limit={currentItem.budgetLimit}
                          used={currentItem.paidAmount}
                          pendingAmount={currentItem.approvedPendingPayAmount}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </TabContent>

        <TabContent value="hr" className="py-6">
          <StatRow limit={HR_BUDGET_LIMIT} used={hrUsed} />
        </TabContent>
      </TabRoot>

      <ModalContainer
        isOpen={isHrDetailOpen}
        onOpenChange={setIsHrDetailOpen}
        dialogClassName="font-line-seed-sans-th"
      >
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <h3 className="text-lg font-bold text-gray-900">
            รายละเอียดการเบิกงบประมาณฝ่ายบุคคล
          </h3>
          <button
            type="button"
            onClick={() => setIsHrDetailOpen(false)}
            aria-label="ปิดหน้าต่าง"
            className="cursor-pointer rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5 max-h-[60vh] overflow-y-auto">
          {hrApprovedClaims.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">
              ยังไม่มีรายการเบิกงบประมาณฝ่ายบุคคลที่อนุมัติแล้ว
            </p>
          ) : (
            <ol className="space-y-4">
              {hrApprovedClaims.map((claim, idx) => {
                const amount =
                  typeof claim.approvedAmount === "number" &&
                  claim.approvedAmount > 0
                    ? claim.approvedAmount
                    : claim.amountRequested;
                const isPaid = claim.status === "success";
                return (
                  <li
                    key={claim.claimId}
                    className="flex items-start justify-between gap-4 px-2"
                  >
                    <div>
                      <p className="text-base font-bold text-gray-900">
                        {idx + 1}. {claim.benefitCategory}
                      </p>
                      <p className="mt-0.5 pl-5 text-sm text-gray-500">
                        {claim.empName} ({claim.empCode}) ·{" "}
                        <span
                          className={
                            isPaid
                              ? "font-medium text-emerald-700"
                              : "font-medium text-amber-600"
                          }
                        >
                          {isPaid ? "จ่ายเงินแล้ว" : "รอฝ่ายการเงินโอนจ่าย"}
                        </span>
                      </p>
                    </div>
                    <p className="shrink-0 text-base font-bold text-gray-900">
                      {fmt(amount)} บ.
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </ModalContainer>
    </div>
  );
}
