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
import { reserve, yearBudget } from "@/data/budget";
import { getLiveBenefitsData } from "@/data/benefit";
import { useApprovals } from "./ApprovalProvider";

const fmt = (n: number) => n.toLocaleString("th-TH");

type WelfareItem = {
  id: string;
  label: string;
  limit: number;
};

type WelfareGroup = {
  id: string;
  title: string;
  items: WelfareItem[];
};

const WELFARE_GROUPS: WelfareGroup[] = [
  {
    id: "medical",
    title: "ด้านการรักษาพยาบาลและสุขภาพพนักงาน",
    items: [
      { id: "BEN-02", label: "ค่ารักษาพยาบาล", limit: 100_000 },
      { id: "BEN-10", label: "ค่าทันตกรรม", limit: 100_000 },
      { id: "BEN-09", label: "ค่าตรวจสุขภาพ", limit: 100_000 },
    ],
  },
  {
    id: "family",
    title: "ด้านครอบครัวและเงินช่วยเหลือ",
    items: [
      { id: "BEN-06", label: "ค่าคลอดบุตร", limit: 100_000 },
      { id: "BEN-03", label: "ค่ารักษาพยาบาล (ครอบครัว)", limit: 100_000 },
      { id: "BEN-07", label: "เงินฌาปนกิจ", limit: 100_000 },
    ],
  },
  {
    id: "learning",
    title: "ด้านการเรียนรู้และพัฒนาทักษะ",
    items: [
      { id: "BEN-04", label: "ทุนการศึกษาระดับปริญญา", limit: 100_000 },
      { id: "BEN-05", label: "ทุนสอบ Certifications", limit: 100_000 },
    ],
  },
  {
    id: "lifestyle",
    title: "ด้านไลฟ์สไตล์และเทคโนโลยี",
    items: [
      { id: "BEN-08", label: "ค่ากิจกรรมนันทนาการ", limit: 100_000 },
      { id: "BEN-11", label: "สวัสดิการ AI Subscription", limit: 100_000 },
    ],
  },
];

const HR_BUDGET_LIMIT = 200_000;

function StatRow({
  limit,
  used,
}: {
  limit: number;
  used: number;
}) {
  const remaining = Math.max(0, limit - used);
  const stats = [
    ["วงเงิน", limit],
    ["ใช้ไป", used],
    ["คงเหลือ", remaining],
  ] as const;

  return (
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
  );
}

export default function FundSections() {
  const { calc, getStatus, allRequests } = useApprovals();
  const [activeTab, setActiveTab] = useState<string>("reserve");
  const [isHrDetailOpen, setIsHrDetailOpen] = useState(false);
  const [openGroupId, setOpenGroupId] = useState<string | null>("medical");
  const [selectedBenefitByGroup, setSelectedBenefitByGroup] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(WELFARE_GROUPS.map((g) => [g.id, g.items[0].id]))
  );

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

  // ยอดใช้ไปแยกตามรหัสสวัสดิการ (BEN-xx) จากคำขอที่อนุมัติแล้ว
  const usedByBenefitId = useMemo(() => {
    const map: Record<string, number> = {};
    const liveClaims = getLiveBenefitsData();
    for (const c of liveClaims) {
      if (c.status === "approved" || c.status === "success") {
        map[c.benefitId] = (map[c.benefitId] ?? 0) + (c.approvedAmount || c.amountRequested);
      }
    }
    return map;
  }, [allRequests]);

  const hrApprovedItems = useMemo(() => {
    return allRequests.filter(
      (r) => Boolean(r.claimId) && getStatus(r.id) === "approved"
    );
  }, [allRequests, getStatus]);

  const hrUsed = useMemo(() => {
    return hrApprovedItems.reduce((t, r) => t + r.amount, 0);
  }, [hrApprovedItems]);

  const totalBudget = yearBudget[2569] || 3_000_000;

  const welfare = [
    ["วงเงิน", totalBudget],
    ["ใช้ไป", calc.budgetUsed],
    ["คงเหลือ", Math.max(0, totalBudget - calc.budgetUsed)],
  ] as const;

  const tabTriggerClass =
    "cursor-pointer px-1 pb-3 pt-2 text-base sm:text-lg font-bold text-gray-400 transition-colors hover:text-gray-600 data-[active=true]:text-[#105647] data-[active=true]:border-[#105647] data-[active=true]:border-b-2";

  const rightAside = (
    <div className="flex items-center gap-4 pb-2 text-sm text-gray-500 whitespace-nowrap">
      <span>
        รอพิจารณา {pr.count} รายการ · มูลค่า {fmt(pr.total)} บาท
      </span>
      {activeTab === "hr" && (
        <button
          type="button"
          onClick={() => setIsHrDetailOpen(true)}
          className="inline-flex cursor-pointer items-center gap-0.5 font-semibold text-gray-900 hover:text-[#105647] transition-colors"
        >
          รายละเอียด
          <ChevronRight className="size-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className="space-y-4 font-line-seed-sans-th">
      <Section
        title="งบสวัสดิการ"
        aside={`รอพิจารณา ${pb.count} รายการ · มูลค่า ${fmt(pb.total)} บาท`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl bg-gradient-to-br from-[#10231f] to-[#105647] p-6 text-center text-white shadow-md">
          {welfare.map(([label, v]) => (
            <div key={label} className="py-2">
              <p className="text-sm text-white/70">{label}</p>
              <p className="mt-1 text-3xl font-bold tracking-tight">
                {fmt(v)}{" "}
                <span className="text-sm font-normal text-white/80">บาท</span>
              </p>
            </div>
          ))}
        </div>
      </Section>

      <TabRoot
        defaultValue="reserve"
        variant="minimal"
        onValueChange={setActiveTab}
        className="rounded-2xl border border-gray-200 bg-white px-6 pt-3 shadow-xs font-line-seed-sans-th"
      >
        <TabList
          wrapperClassName="border-b border-gray-100"
          className="gap-6"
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
            {WELFARE_GROUPS.map((group) => {
              const isOpen = openGroupId === group.id;
              const selectedId =
                selectedBenefitByGroup[group.id] ?? group.items[0].id;
              const currentItem =
                group.items.find((item) => item.id === selectedId) ??
                group.items[0];
              const usedAmount = usedByBenefitId[currentItem.id] ?? 0;

              return (
                <div key={group.id} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenGroupId((prev) =>
                          prev === group.id ? null : group.id
                        )
                      }
                      className="flex cursor-pointer items-center gap-2 text-left text-sm font-medium text-gray-800 hover:text-[#105647] transition-colors"
                    >
                      <ChevronDown
                        size={16}
                        className={`text-gray-400 transition-transform ${
                          isOpen ? "" : "-rotate-90"
                        }`}
                      />
                      <span>{group.title}</span>
                    </button>

                    {isOpen && (
                      <div className="flex items-center gap-2.5 text-sm">
                        <label
                          id={`welfare-select-label-${group.id}`}
                          className="text-sm font-medium whitespace-nowrap text-gray-600"
                        >
                          เลือกสวัสดิการ
                        </label>
                        <div className="w-56">
                          <Combobox
                            aria-labelledby={`welfare-select-label-${group.id}`}
                            value={selectedId}
                            inputValue={currentItem.label}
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
                            <ComboboxInputWrapper className="min-h-9.5 cursor-pointer rounded-xl border border-gray-300 bg-white shadow-xs transition outline-none hover:border-anyprimary-green-700 hover:bg-emerald-50/20 focus-within:!border-anyprimary-green-700 focus-within:!ring-4 focus-within:!ring-anyprimary-green-700/15">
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
                                    key={item.id}
                                    id={item.id}
                                    textValue={item.label}
                                    className="rounded-lg py-2 pr-3 pl-8 text-sm font-medium text-gray-800 hover:bg-emerald-50/70 focus:bg-emerald-50/70 focus:text-black"
                                  >
                                    {item.label}
                                  </ComboboxItem>
                                ))}
                              </ComboboxList>
                            </ComboboxContent>
                          </Combobox>
                        </div>
                      </div>
                    )}
                  </div>

                  {isOpen && (
                    <div className="pb-2">
                      <StatRow limit={currentItem.limit} used={usedAmount} />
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
          {hrApprovedItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-400">
              ยังไม่มีรายการเบิกงบประมาณฝ่ายบุคคลที่อนุมัติแล้ว
            </p>
          ) : (
            <ol className="space-y-4">
              {hrApprovedItems.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-4 px-2"
                >
                  <div>
                    <p className="text-base font-bold text-gray-900">
                      {idx + 1}. {item.title.replace(/\s*\([^)]*\)\s*$/, "")}
                    </p>
                    <p className="mt-0.5 pl-5 text-sm text-gray-500">
                      {item.empName || "-"}
                    </p>
                  </div>
                  <p className="shrink-0 text-base font-bold text-gray-900">
                    {fmt(item.amount)} บ.
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </ModalContainer>
    </div>
  );
}
