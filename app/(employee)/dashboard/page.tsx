"use client";

import { Button } from "@/components/tailgrids/core/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/tailgrids/core/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuHeader,
  DropdownMenuItem,
  DropdownMenuSection,
  DropdownMenuTrigger,
} from "@/components/tailgrids/core/dropdown";
import {
  TableBody,
  TableCell,
  TableRoot,
  TableRow,
} from "@/components/tailgrids/core/table";
import Clock from "@/components/Clock";
import {
  BENEFIT_DASHBOARD_GROUPS,
  BenefitPolicy,
  BenefitPolicyConfig,
  Benefits,
} from "@/data/benefit";
import { syncEmployeeYearlyQuota } from "@/data/benefitQuota";
import { User } from "@/data/Login";
import { useBenefitClaims, useBenefitPolicies } from "@/hooks/useBenefitsStore";
import { checkLogin, getCredential } from "@/utils/login";
import { Bell, ChevronDown, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const FISCAL_YEARS = ["2569", "2568", "2567", "2566"];

const DEFAULT_USER: User = {
  empCode: "CS-001",
  email: "cs1@thaibmamail.com",
  password: "",
  role: "EMP",
  level: 1,
};

const UNIT_SUFFIX: Record<BenefitPolicy["amountUnit"], string> = {
  per_time: "บ./ครั้ง",
  per_year: "บ./ปี",
  lifetime: "บ.",
};

function getStatusText(item: Benefits): string {
  switch (item.status) {
    case "pending_document":
      return "รอส่งเอกสารฉบับจริง";
    case "pending_hr":
      return "รอฝ่ายบุคคลอนุมัติ";
    case "approved_hr":
    case "pending_fin":
    case "approved_fin":
      return `จะได้รับเงิน ${item.disbursement ?? item.cutoffdate}`;
    default:
      return "";
  }
}

function getPolicyDescription(policy: BenefitPolicyConfig): string[] {
  const lines: string[] = [];
  if (Array.isArray(policy.maxAmount) && policy.maxAmount.length > 0) {
    lines.push(
      `เบิกได้ ${policy.maxAmount.map((a) => a.toLocaleString("en-US")).join(" / ")} ${UNIT_SUFFIX[policy.amountUnit]}`
    );
  } else if (typeof policy.maxAmount === "number") {
    const suffix = policy.subLimits
      ? "บ. โดยแบ่งเป็น"
      : UNIT_SUFFIX[policy.amountUnit];
    lines.push(
      `เบิกได้ไม่เกิน ${policy.maxAmount.toLocaleString("en-US")} ${suffix}`
    );
  } else if (policy.maxCount && policy.countUnit === "per_year") {
    lines.push(`เบิกได้ไม่เกิน ${policy.maxCount} ครั้ง/ปี`);
  }

  if (policy.subLimits) {
    policy.subLimits.forEach((sub) => {
      lines.push(
        `• ${sub.label} ไม่เกิน ${sub.maxAmount.toLocaleString("en-US")} บ.`
      );
    });
  }

  if (policy.amountUnit === "lifetime" && policy.maxCount) {
    lines.push(`เบิกได้เพียง ${policy.maxCount} ครั้งตลอดอายุงาน`);
  }

  if (lines.length === 0 && policy.description) {
    lines.push(policy.description);
  }

  return lines;
}

export default function Page() {
  const router = useRouter();

  useEffect(() => checkLogin(router, "/dashboard"), [router]);
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [selectedYear, setSelectedYear] = useState<string>("2569");

  useEffect(() => {
    let parsedUser: User = DEFAULT_USER;
    try {
      const credential = getCredential();
      if (credential?.empCode) {
        parsedUser = {
          ...DEFAULT_USER,
          empCode: credential.empCode,
          email: credential.email,
          role: credential.role,
        };
      } else {
        const rawUser = localStorage.getItem("currentUser");
        if (rawUser) parsedUser = JSON.parse(rawUser) as User;
      }
    } catch {
      parsedUser = DEFAULT_USER;
    }
    window.requestAnimationFrame(() => {
      setCurrentUser(parsedUser);
    });
  }, []);

  // ดึงข้อมูลสดจาก Store กลาง (เฉพาะสวัสดิการที่ HR เปิดใช้งาน active: true)
  const { currentlyAvailablePolicies: activePolicies } = useBenefitPolicies();
  const { claims: benefit } = useBenefitClaims(currentUser.empCode);

  // ซิงก์ cache โควต้ารายปีทุกครั้งที่ข้อมูลคำขอหรือนโยบายเปลี่ยนแปลง
  useEffect(() => {
    syncEmployeeYearlyQuota(
      currentUser.empCode,
      "2569",
      activePolicies,
      benefit
    );
  }, [currentUser.empCode, activePolicies, benefit]);

  const pendingClaims = useMemo(
    () =>
      (benefit ?? []).filter(
        (b) =>
          b.status === "pending_document" ||
          b.status === "pending_hr" ||
          b.status === "approved_hr" ||
          b.status === "pending_fin" ||
          b.status === "approved_fin"
      ),
    [benefit]
  );

  // จัดกลุ่มสวัสดิการที่เปิดใช้งานตาม 4 หมวดหมู่หลัก (รวม BEN-01 ในหมวดครอบครัวฯ และรองรับรายการที่ HR เพิ่มใหม่)
  const visibleGroups = useMemo(() => {
    return BENEFIT_DASHBOARD_GROUPS.map((group) => ({
      ...group,
      policies: activePolicies.filter((p) => p.dashboardGroup === group.id),
    })).filter((group) => group.policies.length > 0);
  }, [activePolicies]);

  const getQuotaDisplay = (policy: BenefitPolicyConfig) => {
    const isLifetime =
      policy.amountUnit === "lifetime" || policy.countUnit === "lifetime";

    const matchingClaims = benefit.filter((c) => {
      if (
        c.benefitId !== policy.id ||
        c.status === "rejected_hr" ||
        c.status === "rejected_fin"
      ) {
        return false;
      }
      if (isLifetime) return true;
      return c.requestDate?.split("/")[2] === selectedYear;
    });

    const usedCount = matchingClaims.length;
    const usedAmount = matchingClaims.reduce((sum, c) => {
      const amt =
        c.status === "approved_hr" ||
        c.status === "pending_fin" ||
        c.status === "approved_fin" ||
        c.status === "success"
          ? c.approvedAmount || c.amountRequested
          : c.amountRequested;
      return sum + (amt || 0);
    }, 0);

    // เงื่อนไขรายครั้งแบบไม่จำกัดจำนวนครั้ง (เช่น คลอดบุตร, ฌาปนกิจ)
    if (policy.amountUnit === "per_time" && policy.countUnit === "unlimited") {
      const limit = typeof policy.maxAmount === "number" ? policy.maxAmount : 0;
      return {
        labelLeft: "เงื่อนไข",
        currentText: limit > 0 ? limit.toLocaleString("en-US") : "ตามเงื่อนไข",
        totalText: limit > 0 ? "/ ครั้ง" : "",
        percent: 0,
        showBar: false,
      };
    }

    // สิทธิตลอดอายุงาน (เช่น ทุนปริญญา)
    if (isLifetime && policy.maxCount !== null) {
      const remaining = Math.max(0, policy.maxCount - usedCount);
      return {
        labelLeft: "คงเหลือ",
        currentText: remaining > 0 ? "ตามเกณฑ์เงื่อนไข" : "ใช้สิทธิ์แล้ว",
        totalText: "",
        percent: remaining > 0 ? 100 : 0,
        showBar: true,
      };
    }

    // จำกัดทั้งจำนวนครั้งต่อปีและวงเงินต่อปีพร้อมกัน (อย่างใดหมดก่อน = หมดสิทธิ์ทันที)
    if (
      policy.maxCount !== null &&
      policy.countUnit === "per_year" &&
      typeof policy.maxAmount === "number" &&
      policy.amountUnit === "per_year"
    ) {
      const remainingCount = Math.max(0, policy.maxCount - usedCount);
      const remainingAmount = Math.max(0, policy.maxAmount - usedAmount);
      const countPct =
        policy.maxCount > 0 ? (remainingCount / policy.maxCount) * 100 : 0;
      const amtPct =
        policy.maxAmount > 0 ? (remainingAmount / policy.maxAmount) * 100 : 0;
      const isExhausted = remainingCount <= 0 || remainingAmount <= 0;
      return {
        labelLeft: "คงเหลือ",
        currentText: isExhausted
          ? "0"
          : remainingAmount.toLocaleString("en-US"),
        totalText: isExhausted
          ? `/ ${policy.maxAmount.toLocaleString("en-US")} บาท (หมดสิทธิ์)`
          : `/ ${policy.maxAmount.toLocaleString("en-US")} บาท (${remainingCount}/${policy.maxCount} ครั้ง)`,
        percent: isExhausted ? 0 : Math.min(countPct, amtPct),
        showBar: true,
      };
    }

    // จำกัดจำนวนครั้งต่อปี (เช่น ค่ารักษาพยาบาลพนักงาน 30 ครั้ง, ตรวจสุขภาพ 1 ครั้ง, น้ำท่วม 1 ครั้ง)
    if (policy.maxCount !== null && policy.countUnit === "per_year") {
      const remaining = Math.max(0, policy.maxCount - usedCount);
      return {
        labelLeft: "คงเหลือ",
        currentText: remaining.toLocaleString("en-US"),
        totalText: `/ ${policy.maxCount.toLocaleString("en-US")} ครั้ง`,
        percent: policy.maxCount > 0 ? (remaining / policy.maxCount) * 100 : 0,
        showBar: true,
      };
    }

    // จำกัดวงเงินต่อปี (เช่น ทันตกรรม, รักษาพยาบาลครอบครัว, Certifications, นันทนาการ, AI)
    const maxAmount =
      typeof policy.maxAmount === "number" ? policy.maxAmount : 0;
    const remaining = Math.max(0, maxAmount - usedAmount);
    return {
      labelLeft: "คงเหลือ",
      currentText: remaining.toLocaleString("en-US"),
      totalText: `/ ${maxAmount.toLocaleString("en-US")} บาท`,
      percent: maxAmount > 0 ? (remaining / maxAmount) * 100 : 0,
      showBar: true,
    };
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-5 text-black sm:px-6 sm:py-7 md:px-12">
      {/* Top Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            ภาพรวม
          </h1>
          <p className="mt-1 text-xs text-black/50 sm:text-sm">
            แสดงข้อมูลสวัสดิการและสวัสดิการที่รอเบิก
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm text-black/80">
          <Clock className="font-medium" />
          <button
            type="button"
            aria-label="การแจ้งเตือน"
            className="rounded-full p-1.5 text-black/70 transition hover:bg-black/5 hover:text-black"
          >
            <Bell className="size-5" />
          </button>
        </div>
      </div>

      {/* Top Row: Billing Cycle + Pending Claims */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-7 sm:gap-6 lg:grid-cols-12">
        <Card className="justify-between rounded-2xl border border-gray-200 bg-white shadow-sm md:min-w-0 lg:col-span-4">
          <CardHeader className="px-4 pt-5 pb-0 sm:px-6 sm:pt-6">
            <CardTitle className="text-lg font-semibold text-black">
              รอบบิลปัจจุบัน
            </CardTitle>
          </CardHeader>

          <CardContent className="px-4 pt-4 pb-2 text-black sm:px-6">
            <p className="text-base font-medium">1 พ.ย. - 30 พ.ย.</p>
            <p className="mt-1 text-xs text-black/60">
              (กรุณายื่นเบิกภายในวันที่ 3 ธ.ค. เพื่อรับเงินรอบเดือนนี้)
            </p>
          </CardContent>

          <CardFooter className="px-4 pt-3 pb-5 sm:px-6 sm:pb-6">
            <Button
              type="button"
              onClick={() => router.push("/claim")}
              className="w-full rounded-lg bg-anyprimary-green-700 py-2.5 text-sm font-medium text-white hover:bg-[#0c4337]"
            >
              <Plus className="size-4" />
              เบิกสวัสดิการ
            </Button>
          </CardFooter>
        </Card>

        <Card className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm md:min-w-0 lg:col-span-8">
          <div className="flex items-center justify-between bg-anyprimary-green-700 px-4 py-3 text-white sm:px-6 sm:py-3.5">
            <h2 className="text-base font-medium">รายการรอเบิก</h2>
            <div className="flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1 text-xs sm:text-sm">
              <span className="font-semibold text-foreground-sandybrown">
                {pendingClaims.length}
              </span>
              <span>รายการ</span>
            </div>
          </div>

          {/* Mobile Stacked List (< sm) */}
          <div className="divide-y divide-gray-100 sm:hidden">
            {pendingClaims.length === 0 ? (
              <div className="py-8 text-center text-sm text-black/45">
                ไม่มีรายการรอเบิก
              </div>
            ) : (
              <>
                {pendingClaims.slice(0, 2).map((item) => (
                  <div key={item.claimId} className="px-4 py-3.5">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-gray-300" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-black">
                          {item.benefitCategory}
                        </p>
                        {item.details?.reason && (
                          <p className="mt-0.5 line-clamp-1 text-xs text-black/45">
                            {item.details.reason}
                          </p>
                        )}
                        <p className="mt-1.5 text-xs font-medium text-anyprimary-green-700">
                          {getStatusText(item)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() =>
                    router.push(
                      "/historyclaim?status=approved,pending_document,pending_hr"
                    )
                  }
                  className="w-full px-4 py-3 text-center text-xs text-gray-400 transition hover:bg-gray-50"
                >
                  ...คลิกเพื่อดูข้อมูลเต็ม
                </button>
              </>
            )}
          </div>

          {/* Desktop / Tablet Table (>= sm) */}
          <div className="hidden sm:block">
            <TableRoot fullBleed className="border-0">
              <TableBody>
                {pendingClaims.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={2}
                      className="py-8 text-center text-sm font-normal text-black/45"
                    >
                      ไม่มีรายการรอเบิก
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {pendingClaims.slice(0, 2).map((item) => (
                      <TableRow
                        key={item.claimId}
                        className="border-b border-gray-100 [&>td]:border-gray-100"
                      >
                        <TableCell className="px-6 py-3.5">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <span className="size-2.5 shrink-0 rounded-full bg-gray-300" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-black">
                                {item.benefitCategory}
                              </p>
                              <p className="truncate text-xs font-normal text-black/45">
                                {item.details?.reason}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="px-6 py-3.5 text-right text-xs font-medium whitespace-nowrap text-black/70">
                          {getStatusText(item)}
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow
                      onClick={() =>
                        router.push(
                          "/historyclaim?status=approved,pending_document,pending_hr"
                        )
                      }
                      className="cursor-pointer transition hover:bg-gray-50"
                    >
                      <TableCell
                        colSpan={2}
                        className="px-6 py-3 text-center text-xs font-normal text-gray-400"
                      >
                        ...คลิกเพื่อดูข้อมูลเต็ม
                      </TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </TableRoot>
          </div>
        </Card>
      </div>

      {/* Fiscal Year Filter Header */}
      <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-10">
        <h2 className="text-base font-semibold text-black sm:text-lg">
          วงเงินสวัสดิการคงเหลือ
        </h2>

        <DropdownMenu>
          <DropdownMenuTrigger className="group flex items-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-1.5 text-sm font-medium text-black shadow-xs transition hover:bg-gray-50">
            <span>ปีงบประมาณ {selectedYear}</span>
            <ChevronDown className="size-4 text-gray-500 transition-transform group-data-[state=open]:rotate-180" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-44 rounded-xl border border-gray-200 bg-white p-1.5 shadow-lg">
            <DropdownMenuSection>
              <DropdownMenuHeader className="px-3 py-1.5 text-xs font-medium text-gray-400">
                ปีงบประมาณ
              </DropdownMenuHeader>
              {FISCAL_YEARS.map((year) => (
                <DropdownMenuItem
                  key={year}
                  id={year}
                  onAction={() => setSelectedYear(year)}
                  className={`cursor-pointer rounded-lg px-3 py-2 text-sm transition ${
                    selectedYear === year
                      ? "bg-anyprimary-green-700/10 font-medium text-anyprimary-green-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span>ปีงบประมาณ {year}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuSection>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Benefit Quota Groups (Driven live by HR active policies) */}
      <div className="mt-4 flex flex-col gap-4 sm:mt-5 sm:gap-5">
        {visibleGroups.length === 0 ? (
          <section className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-black/50 shadow-sm">
            ยังไม่มีสวัสดิการที่เปิดใช้งานในขณะนี้
          </section>
        ) : (
          visibleGroups.map((group) => (
            <section
              key={group.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6"
            >
              <div className="mb-4 flex items-center gap-2.5 border-b border-gray-100 pb-3 sm:mb-5 sm:pb-3.5">
                <span className="h-5 w-0.5 rounded-full bg-anyprimary-green-700" />
                <h3 className="text-base font-semibold text-black">
                  {group.title}
                </h3>
              </div>

              {(() => {
                const policyRows: (typeof group.policies)[] = [];
                for (let i = 0; i < group.policies.length; i += 3) {
                  policyRows.push(group.policies.slice(i, i + 3));
                }

                return (
                  <div className="space-y-3 md:space-y-0">
                    {policyRows.map((rowPolicies, rowIndex) => (
                      <div key={rowIndex}>
                        <div className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                          {rowPolicies.map((policy) => {
                            const quota = getQuotaDisplay(policy);
                            const description = getPolicyDescription(policy);

                            return (
                              <div
                                key={policy.id}
                                className="flex h-full flex-col justify-between gap-4 rounded-xl border border-gray-100 p-3.5 transition-colors sm:border-transparent sm:p-4"
                              >
                                <div>
                                  <h4 className="text-sm font-medium text-black">
                                    {policy.name}
                                  </h4>
                                  <div className="mt-1 space-y-0.5 text-xs leading-relaxed text-black/45">
                                    {description.map((line, idx) => (
                                      <p key={idx}>{line}</p>
                                    ))}
                                  </div>
                                </div>

                                <div className="pt-3">
                                  <div className="flex items-baseline justify-between gap-2 text-xs">
                                    <span className="text-black/70">
                                      {quota.labelLeft}
                                    </span>
                                    <div className="text-right">
                                      <span className="text-base font-medium text-anyprimary-green-700">
                                        {quota.currentText}
                                      </span>
                                      {quota.totalText && (
                                        <span className="ml-1 text-xs text-black/45">
                                          {quota.totalText}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {quota.showBar ? (
                                    <div
                                      className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-[#e3dfd5]"
                                      style={{
                                        backgroundImage:
                                          "repeating-linear-gradient(135deg, #f5f2eb 0px, #f5f2eb 4px, #e8e3d7 4px, #e8e3d7 8px)",
                                      }}
                                    >
                                      <div
                                        className="h-full rounded-full bg-anyprimary-green-700 transition-all duration-300"
                                        style={{ width: `${quota.percent}%` }}
                                      />
                                    </div>
                                  ) : (
                                    <div
                                      className="mt-2 h-2.5"
                                      aria-hidden="true"
                                    />
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {rowIndex < policyRows.length - 1 && (
                          <div
                            className="mx-auto my-5 hidden h-px w-[90%] bg-gray-200 md:block"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
