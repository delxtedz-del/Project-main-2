"use client";

import { Fragment, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { checkLogin } from "@/utils/login";
import Section from "@/components/Section";
import { useApprovals } from "@/components/manager/ApprovalProvider";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxInputWrapper,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/tailgrids/core/combobox";
import {
  reserve,
  monthNames,
  years,
  yearBudget,
  getLiveBudgetExpenses,
  type Expense,
} from "@/data/budget";
import { useBenefitClaims, useBudgetSummary } from "@/hooks/useBenefitsStore";

const fmt = (n: number) => n.toLocaleString("th-TH");
const sum = (l: Expense[]) => l.reduce((t, x) => t + x.amount, 0);
const fundName = (f: Expense["fund"]) =>
  f === "reserve" ? "งบสำรองฉุกเฉิน" : "งบสวัสดิการ";

export default function BenefitsBudgetPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { calc, getStatus, allRequests } = useApprovals();
  const { allClaims } = useBenefitClaims();

  useEffect(() => checkLogin(router, pathname || "/benefitsit"), [router, pathname]);
  const [year, setYear] = useState(2569);
  const [open, setOpen] = useState<number[]>([]); // เดือนที่กางดูรายละเอียด
  const budgetSummary = useBudgetSummary(String(year));

  // คำขอองค์กรที่อนุมัติแล้ว (ไม่รวม live claims ที่ถูกนับใน getLiveBudgetExpenses แล้ว)
  const approvedOrgExpenses: Expense[] =
    year !== 2569
      ? []
      : allRequests
          .filter((r) => getStatus(r.id) === "approved" && !r.claimId)
          .map((r) => ({
            year: 2569,
            month: 10,
            title: r.title,
            amount: r.amount,
            fund: r.fund,
          }));

  const liveExpenses = getLiveBudgetExpenses(year, allClaims);
  const items = [...liveExpenses, ...approvedOrgExpenses];

  const total = yearBudget[year] || 3_000_000;
  const budgetUsed = sum(items.filter((x) => x.fund === "budget"));
  const reserveUsed = reserve.used + sum(items.filter((x) => x.fund === "reserve"));
  const left = Math.max(0, total - budgetUsed);

  const stats = [
    {
      label: "ใช้ไปทั้งปี",
      value: fmt(budgetUsed),
      dark: true,
      note: `จ่ายผ่านคำขอออนไลน์ ${fmt(budgetSummary.paidTotal)} บ.`,
    },
    { label: "งบสวัสดิการเฉพาะปี", value: fmt(total) },
    {
      label: "ยอดคงเหลือ",
      value: fmt(left),
      note:
        budgetSummary.approvedPendingPayTotal > 0
          ? `รอการเงินโอน ${fmt(budgetSummary.approvedPendingPayTotal)} บ.`
          : "ใช้ได้ถึงสิ้นปี",
    },
    { label: "รออนุมัติ", value: String(calc.pendingCount), unit: "รายการ" },
  ];

  const rows = monthNames.map((_, i) => {
    const list = items.filter((x) => x.month === i);
    return { i, list, used: sum(list) };
  });

  const toggle = (i: number) =>
    setOpen(open.includes(i) ? open.filter((x) => x !== i) : [...open, i]);

  return (
    <div className="w-full space-y-6 font-line-seed-sans-th">
      {/* ส่วนหัวหน้า */}
      <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
            งบประมาณสวัสดิการ ปี {year}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-gray-500">
            ภาพรวมการเบิกจ่ายสวัสดิการและงบประมาณสำรองประจำปีงบประมาณ
          </p>
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2.5">
          <label
            id="year-select-label"
            className="text-xs sm:text-sm font-medium whitespace-nowrap text-gray-600"
          >
            เลือกปีงบประมาณ:
          </label>
          <div className="flex-1 sm:flex-initial sm:w-44">
            <Combobox
              aria-labelledby="year-select-label"
              value={String(year)}
              inputValue={`ปี พ.ศ. ${year}`}
              onChange={(key) => {
                if (key) {
                  setYear(Number(key));
                  setOpen([]);
                }
                if (document.activeElement instanceof HTMLElement) {
                  document.activeElement.blur();
                }
              }}
              defaultFilter={() => true}
              className="gap-0"
            >
              <ComboboxInputWrapper className="min-h-10.5 cursor-pointer rounded-xl border border-gray-300 bg-white shadow-xs transition outline-none hover:border-anyprimary-green-700 hover:bg-emerald-50/20 focus-within:border-anyprimary-green-700! focus-within:ring-4! focus-within:ring-anyprimary-green-700/15!">
                <ComboboxInput
                  readOnly
                  style={{ outline: "none", boxShadow: "none" }}
                  className="min-h-10.5 cursor-pointer rounded-xl pr-10 pl-4 text-sm font-medium text-gray-700 outline-none focus:outline-none focus-visible:outline-none focus-visible:ring-0"
                />
                <ComboboxTrigger className="z-10 cursor-pointer text-gray-500 outline-none hover:text-black focus:outline-none focus-visible:outline-none data-focused:text-black" />
              </ComboboxInputWrapper>

              <ComboboxContent
                offset={6}
                className="z-50 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl"
              >
                <ComboboxList className="p-1.5">
                  {[...years]
                    .sort((a, b) => b - a)
                    .map((y) => {
                      const label = `ปี พ.ศ. ${y}`;
                      return (
                        <ComboboxItem
                          key={y}
                          id={String(y)}
                          textValue={label}
                          className="rounded-lg py-2 pr-3 pl-8 text-sm font-medium text-gray-800 hover:bg-emerald-50/70 focus:bg-emerald-50/70 focus:text-black"
                        >
                          {label}
                        </ComboboxItem>
                      );
                    })}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
        </div>
      </div>

      {/* สรุปงบประมาณ */}
      <Section
        title="สรุปงบประมาณ"
        aside={`${year === 2569 ? "ม.ค. - พ.ย." : "ม.ค. - ธ.ค."} ${year} · พนักงานในระบบ 35 คน`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-xl p-5 transition-all ${
                s.dark
                  ? "bg-linear-to-br from-brand-900 to-[#105647] text-white shadow-md"
                  : "border border-gray-200 bg-white shadow-xs"
              }`}
            >
              <p className={`text-sm ${s.dark ? "text-white/80" : "text-gray-500"}`}>
                {s.label}
              </p>
              <p className="mt-3 text-2xl font-bold tracking-tight">
                {s.value}{" "}
                <span className={`text-sm font-normal ${s.dark ? "text-white/80" : "text-gray-500"}`}>
                  {s.unit ?? "บาท"}
                </span>
              </p>
              {s.note && (
                <p className={`mt-1 text-xs ${s.dark ? "text-white/60" : "text-gray-400"}`}>
                  {s.note}
                </p>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* งบสำรองฉุกเฉิน */}
      <Section title="งบสำรองฉุกเฉิน" aside="สำหรับภัยพิบัติและการช่วยเหลือเร่งด่วน">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          <div className="py-2">
            <p className="text-sm text-gray-500">วงเงิน</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {fmt(reserve.limit)} <span className="text-sm font-normal text-gray-500">บาท</span>
            </p>
          </div>
          <div className="py-2">
            <p className="text-sm text-gray-500">ใช้ไป</p>
            <p className="mt-1 text-2xl font-bold text-[#105647]">
              {fmt(reserveUsed)} <span className="text-sm font-normal text-gray-500">บาท</span>
            </p>
          </div>
          <div className="py-2">
            <p className="text-sm text-gray-500">คงเหลือ</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {fmt(Math.max(0, reserve.limit - reserveUsed))}{" "}
              <span className="text-sm font-normal text-gray-500">บาท</span>
            </p>
          </div>
        </div>
      </Section>

      {/* ภาพรวมรายเดือน */}
      <Section title="ภาพรวมรายเดือน" aside="คลิกที่แถวของเดือนเพื่อดูรายการเบิกจ่ายย่อย">
        {/* Mobile Accordion List (< sm) */}
        <div className="divide-y divide-gray-100 sm:hidden">
          {rows.map((m) => {
            const isOpen = open.includes(m.i);
            return (
              <div key={m.i} className="py-2.5">
                <button
                  type="button"
                  onClick={() => toggle(m.i)}
                  className="flex w-full items-center justify-between gap-2 text-left py-1 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-sm font-medium text-gray-900">
                    <ChevronDown
                      size={16}
                      className={`text-gray-400 transition-transform ${
                        isOpen ? "" : "-rotate-90"
                      }`}
                    />
                    {monthNames[m.i]} {year}
                  </span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {fmt(m.used)} บ.
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {m.list.length} รายการ
                    </p>
                  </div>
                </button>
                {isOpen && (
                  <div className="mt-2 rounded-xl bg-gray-50/80 px-3 py-2.5">
                    {m.list.length === 0 ? (
                      <p className="py-2 text-center text-xs text-gray-400">
                        ไม่มีรายการเบิกจ่ายในเดือนนี้
                      </p>
                    ) : (
                      <ul className="divide-y divide-gray-200/60">
                        {m.list.map((x, k) => (
                          <li
                            key={k}
                            className="flex flex-col gap-1 py-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-medium text-gray-800">{x.title}</span>
                              <span className="font-semibold text-gray-900 shrink-0">
                                {fmt(x.amount)} บ.
                              </span>
                            </div>
                            <span className="self-start rounded-full border border-gray-200 bg-white px-2 py-0.5 text-[10px] text-gray-600">
                              {fundName(x.fund)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop / Tablet Table (>= sm) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs font-semibold text-gray-500">
                <th className="py-3 px-2">เดือน</th>
                <th className="py-3 px-2 text-right">จำนวนรายการ</th>
                <th className="py-3 px-2 text-right">วงเงินที่ใช้ (บาท)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((m) => {
                const isOpen = open.includes(m.i);
                return (
                  <Fragment key={m.i}>
                    <tr
                      onClick={() => toggle(m.i)}
                      className="cursor-pointer transition hover:bg-gray-50 select-none"
                    >
                      <td className="py-3.5 px-2 font-medium text-gray-900">
                        <span className="flex items-center gap-2">
                          <ChevronDown
                            size={16}
                            className={`text-gray-400 transition-transform ${
                              isOpen ? "" : "-rotate-90"
                            }`}
                          />
                          {monthNames[m.i]} {year}
                        </span>
                      </td>
                      <td className="py-3.5 px-2 text-right text-gray-600">
                        {m.list.length} รายการ
                      </td>
                      <td className="py-3.5 px-2 text-right font-semibold text-gray-900">
                        {fmt(m.used)}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={3} className="bg-gray-50/80 px-4 py-3 rounded-lg">
                          {m.list.length === 0 ? (
                            <p className="py-3 text-center text-gray-400">
                              ไม่มีรายการเบิกจ่ายในเดือนนี้
                            </p>
                          ) : (
                            <ul className="divide-y divide-gray-200/60">
                              {m.list.map((x, k) => (
                                <li
                                  key={k}
                                  className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs sm:text-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="font-medium text-gray-800">{x.title}</span>
                                    <span className="rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs text-gray-600 shadow-2xs">
                                      {fundName(x.fund)}
                                    </span>
                                  </div>
                                  <span className="font-semibold text-gray-900">
                                    {fmt(x.amount)} บาท
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
