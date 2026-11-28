"use client";

import { useMemo, useState } from "react";
import {
  BENEFIT_DASHBOARD_GROUPS,
  BenefitDashboardGroupId,
  BenefitPolicyConfig,
  BenefitSubLimit,
  CLAIM_AS_LABELS,
  ClaimAsMode,
  formatPolicySummaryFields,
  getDashboardGroupTitle,
} from "@/data/benefit";
import { yearBudget } from "@/data/budget";
import { employees } from "@/data/employees";
import {
  FilterOption,
  SearchableCheckboxFilter,
} from "@/components/claim/SearchableCheckboxFilter";
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  Check,
  Coins,
  FileText,
  Plus,
  Trash2,
  X,
} from "lucide-react";

const DASHBOARD_GROUP_OPTIONS: FilterOption<BenefitDashboardGroupId>[] =
  BENEFIT_DASHBOARD_GROUPS.map((g) => ({
    value: g.id,
    label: g.title,
  }));

const ELIGIBLE_GROUP_OPTIONS: FilterOption<string>[] = [
  { value: "พนักงานทุกคน", label: "พนักงานทุกคน" },
  { value: "พนักงานประจำ", label: "พนักงานประจำ" },
  { value: "พนักงานทดลองงาน", label: "พนักงานทดลองงาน" },
];

const FORM_TYPE_OPTIONS: FilterOption<string>[] = [
  { value: "ฟอร์มทั่วไป", label: "ฟอร์มทั่วไป" },
  { value: "ฟอร์มค่ารักษาพยาบาล", label: "ฟอร์มค่ารักษาพยาบาล" },
  { value: "ฟอร์มการศึกษา", label: "ฟอร์มการศึกษา" },
  { value: "ฟอร์มเงินช่วยเหลือน้ำท่วม", label: "ฟอร์มเงินช่วยเหลือน้ำท่วม" },
];

const AMOUNT_UNIT_OPTIONS: FilterOption<"per_time" | "per_year" | "lifetime">[] =
  [
    { value: "per_time", label: "ต่อครั้ง" },
    { value: "per_year", label: "ต่อปี" },
    { value: "lifetime", label: "ตลอดอายุงาน" },
  ];

const CLAIM_AS_OPTIONS: { value: ClaimAsMode; label: string; hint: string }[] =
  [
    { value: "self", label: CLAIM_AS_LABELS.self, hint: "พนักงานเบิกให้ตนเอง" },
    {
      value: "family",
      label: CLAIM_AS_LABELS.family,
      hint: "บิดา มารดา คู่สมรส บุตร",
    },
    {
      value: "employee",
      label: CLAIM_AS_LABELS.employee,
      hint: "หัวหน้างานเบิกแทนลูกทีม",
    },
  ];

export interface BenefitPolicyModalProps {
  isOpen: boolean;
  editingPolicy: BenefitPolicyConfig | null;
  nextSuggestedCode: string;
  onClose: () => void;
  onSave?: (policy: BenefitPolicyConfig) => void;
  onDelete?: (policyId: string) => void;
  readOnly?: boolean;
  titleOverride?: string;
}

interface PolicyDraftForm {
  id: string;
  code: string;
  name: string;
  dashboardGroup: BenefitDashboardGroupId;
  eligibleGroup: string;
  formType: string;
  requiredDocs: string;
  attachmentLabel: string;
  allowedClaimAs: ClaimAsMode[];
  duration: "range" | "permanent";
  startDate: string;
  endDate: string;
  description: string;
  amountUnit: "per_time" | "per_year" | "lifetime";
  maxAmountInput: string;
  maxCountInput: string;
  budgetLimitInput: string;
  subLimits: { label: string; maxAmount: string }[];
  active: boolean;
}

function toDraftForm(
  policy: BenefitPolicyConfig | null,
  nextCode: string
): PolicyDraftForm {
  if (!policy) {
    return {
      id: nextCode,
      code: nextCode,
      name: "",
      dashboardGroup: "medical",
      eligibleGroup: "พนักงานทุกคน",
      formType: "ฟอร์มทั่วไป",
      requiredDocs: "ใบเสร็จรับเงินฉบับจริง",
      attachmentLabel: "ใบเสร็จรับเงิน",
      allowedClaimAs: ["self"],
      duration: "permanent",
      startDate: "",
      endDate: "",
      description: "",
      amountUnit: "per_year",
      maxAmountInput: "5000",
      maxCountInput: "",
      budgetLimitInput: "100000",
      subLimits: [],
      active: true,
    };
  }

  let maxAmountInput = "";
  if (Array.isArray(policy.maxAmount)) {
    maxAmountInput = policy.maxAmount.join(", ");
  } else if (typeof policy.maxAmount === "number") {
    maxAmountInput = String(policy.maxAmount);
  }

  return {
    id: policy.id,
    code: policy.code || policy.id,
    name: policy.name,
    dashboardGroup: policy.dashboardGroup || "medical",
    eligibleGroup: policy.eligibleGroup || "พนักงานทุกคน",
    formType: policy.formType || "ฟอร์มทั่วไป",
    requiredDocs:
      policy.requiredDocs || policy.requiredDocsList?.join(", ") || "",
    attachmentLabel: policy.attachmentLabel || "",
    allowedClaimAs:
      policy.allowedClaimAs && policy.allowedClaimAs.length > 0
        ? [...policy.allowedClaimAs]
        : ["self"],
    duration: policy.duration || "permanent",
    startDate: policy.startDate || "",
    endDate: policy.endDate || "",
    description: policy.description || "",
    amountUnit: policy.amountUnit || "per_year",
    maxAmountInput,
    maxCountInput:
      policy.maxCount !== null && policy.maxCount !== undefined
        ? String(policy.maxCount)
        : "",
    budgetLimitInput: String(policy.budgetLimit || 100000),
    subLimits: (policy.subLimits ?? []).map((s) => ({
      label: s.label,
      maxAmount: String(s.maxAmount),
    })),
    active: policy.active,
  };
}

function parseMaxAmount(raw: string): number | number[] | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes(",")) {
    const nums = trimmed
      .split(",")
      .map((s) => Number(s.replace(/[^\d.]/g, "")))
      .filter((n) => !Number.isNaN(n) && n > 0);
    if (nums.length > 1) return nums;
    if (nums.length === 1) return nums[0];
    return null;
  }

  const num = Number(trimmed.replace(/[^\d.]/g, ""));
  return !Number.isNaN(num) && num > 0 ? num : null;
}

export function BenefitPolicyModal({
  isOpen,
  editingPolicy,
  nextSuggestedCode,
  onClose,
  onSave,
  onDelete,
  readOnly = false,
  titleOverride,
}: BenefitPolicyModalProps) {
  const [form, setForm] = useState<PolicyDraftForm>(() =>
    toDraftForm(editingPolicy, nextSuggestedCode)
  );
  const [isDirty, setIsDirty] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  // คำนวณจำนวนพนักงานที่มีสิทธิ์จริงจาก data/employees.ts
  const eligibleEmployeeCount = useMemo(() => {
    const activeEmps = employees.filter((e) => e.status !== "resigned");
    if (form.eligibleGroup === "พนักงานประจำ") {
      return activeEmps.filter((e) => e.employmentType === "ประจำ").length;
    }
    if (form.eligibleGroup === "พนักงานทดลองงาน") {
      const probationCount = activeEmps.filter(
        (e) => e.status === "probation"
      ).length;
      return probationCount > 0
        ? probationCount
        : activeEmps.filter((e) => e.employmentType !== "ประจำ").length;
    }
    return activeEmps.length;
  }, [form.eligibleGroup]);

  const perPersonMaxCap = useMemo(() => {
    const parsedMax = parseMaxAmount(form.maxAmountInput);
    if (typeof parsedMax === "number") return parsedMax;
    if (Array.isArray(parsedMax)) return Math.max(...parsedMax);
    return null;
  }, [form.maxAmountInput]);

  // คำนวณวงเงินสูงสุดต่อคนต่อปี & ยอดประมาณการรวม (จำนวนพนักงานตามสิทธิ์ × วงเงินสูงสุดต่อคน/ปี)
  const budgetCalc = useMemo(() => {
    const annualCompanyBudget = yearBudget[2569] ?? 3_000_000;
    const budgetLimitNum = Number(
      form.budgetLimitInput.replace(/[^\d.]/g, "")
    );
    const validBudgetLimit =
      !Number.isNaN(budgetLimitNum) && budgetLimitNum > 0 ? budgetLimitNum : 0;

    const parsedMax = parseMaxAmount(form.maxAmountInput);
    const parsedCountRaw = Number(form.maxCountInput.replace(/[^\d]/g, ""));
    const parsedCount =
      form.maxCountInput.trim() &&
      !Number.isNaN(parsedCountRaw) &&
      parsedCountRaw > 0
        ? parsedCountRaw
        : null;

    const subLimitMax = form.subLimits.reduce((max, s) => {
      const n = Number(s.maxAmount.replace(/[^\d.]/g, ""));
      return !Number.isNaN(n) && n > max ? n : max;
    }, 0);

    let maxPerPersonPerYear = 0;
    if (form.amountUnit === "per_year") {
      if (typeof parsedMax === "number") {
        maxPerPersonPerYear = parsedMax;
      } else if (Array.isArray(parsedMax)) {
        maxPerPersonPerYear = Math.max(...parsedMax);
      } else if (subLimitMax > 0) {
        maxPerPersonPerYear = subLimitMax;
      }
    } else if (form.amountUnit === "per_time") {
      const perTimeMax =
        typeof parsedMax === "number"
          ? parsedMax
          : Array.isArray(parsedMax)
            ? Math.max(...parsedMax)
            : subLimitMax;
      maxPerPersonPerYear = perTimeMax * (parsedCount ?? 1);
    } else {
      // lifetime
      maxPerPersonPerYear =
        typeof parsedMax === "number"
          ? parsedMax
          : Array.isArray(parsedMax)
            ? Math.max(...parsedMax)
            : subLimitMax;
    }

    const estimatedMaxTotal = eligibleEmployeeCount * maxPerPersonPerYear;
    const recommendedPerPerson =
      eligibleEmployeeCount > 0 && validBudgetLimit > 0
        ? Math.floor(validBudgetLimit / eligibleEmployeeCount)
        : 0;
    const isExceedingPolicyBudget =
      validBudgetLimit > 0 &&
      maxPerPersonPerYear > 0 &&
      estimatedMaxTotal > validBudgetLimit;
    const isExceedingAnnualBudget = validBudgetLimit > annualCompanyBudget;

    return {
      annualCompanyBudget,
      validBudgetLimit,
      maxPerPersonPerYear,
      estimatedMaxTotal,
      recommendedPerPerson,
      isExceedingPolicyBudget,
      isExceedingAnnualBudget,
    };
  }, [
    form.budgetLimitInput,
    form.maxAmountInput,
    form.maxCountInput,
    form.amountUnit,
    form.subLimits,
    eligibleEmployeeCount,
  ]);

  if (!isOpen) return null;

  const updateField = <K extends keyof PolicyDraftForm>(
    key: K,
    value: PolicyDraftForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    setValidationError(null);
  };

  const toggleClaimAs = (mode: ClaimAsMode) => {
    setForm((prev) => {
      const exists = prev.allowedClaimAs.includes(mode);
      const next = exists
        ? prev.allowedClaimAs.filter((m) => m !== mode)
        : [...prev.allowedClaimAs, mode];
      return { ...prev, allowedClaimAs: next };
    });
    setIsDirty(true);
    setValidationError(null);
  };

  const handleAddSubLimit = () => {
    setForm((prev) => ({
      ...prev,
      subLimits: [...prev.subLimits, { label: "", maxAmount: "" }],
    }));
    setIsDirty(true);
  };

  const handleUpdateSubLimit = (
    idx: number,
    field: "label" | "maxAmount",
    val: string
  ) => {
    setForm((prev) => ({
      ...prev,
      subLimits: prev.subLimits.map((item, i) =>
        i === idx ? { ...item, [field]: val } : item
      ),
    }));
    setIsDirty(true);
    setValidationError(null);
  };

  const handleRemoveSubLimit = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      subLimits: prev.subLimits.filter((_, i) => i !== idx),
    }));
    setIsDirty(true);
  };

  const handleRequestClose = () => {
    if (!readOnly && isDirty) {
      setShowUnsavedConfirm(true);
    } else {
      onClose();
    }
  };

  const handleRequestSave = () => {
    if (!form.name.trim()) {
      setValidationError("กรุณาระบุชื่อสวัสดิการ");
      return;
    }
    if (!form.code.trim()) {
      setValidationError("กรุณาระบุรหัสสวัสดิการ");
      return;
    }
    if (form.allowedClaimAs.length === 0) {
      setValidationError("กรุณาเลือกสิทธิ์ 'เบิกในฐานะ' อย่างน้อย 1 รายการ");
      return;
    }
    if (budgetCalc.validBudgetLimit <= 0) {
      setValidationError("กรุณาระบุงบประมาณประจำปีของสวัสดิการให้มากกว่า 0 บาท");
      return;
    }
    if (budgetCalc.isExceedingAnnualBudget) {
      setValidationError(
        `งบประมาณสวัสดิการนี้ต้องไม่เกินงบสวัสดิการรวมประจำปี (${budgetCalc.annualCompanyBudget.toLocaleString("th-TH")} บาท)`
      );
      return;
    }
    if (budgetCalc.isExceedingPolicyBudget) {
      setValidationError(
        `ยอดประมาณการสูงสุด (${eligibleEmployeeCount} คน × ${budgetCalc.maxPerPersonPerYear.toLocaleString("th-TH")} บาท = ${budgetCalc.estimatedMaxTotal.toLocaleString("th-TH")} บาท) เกินงบประมาณที่ตั้งไว้ (${budgetCalc.validBudgetLimit.toLocaleString("th-TH")} บาท) กรุณาปรับวงเงินรายหัวหรือเพิ่มงบประมาณ`
      );
      return;
    }
    if (perPersonMaxCap !== null) {
      const invalidSubLimit = form.subLimits.find((s) => {
        const amt = Number(s.maxAmount.replace(/[^\d.]/g, ""));
        return !Number.isNaN(amt) && amt > perPersonMaxCap;
      });
      if (invalidSubLimit) {
        setValidationError(
          `เงื่อนไขวงเงินย่อย${invalidSubLimit.label.trim() ? ` "${invalidSubLimit.label.trim()}"` : ""} ต้องไม่เกินวงเงินสูงสุดรายหัวที่ตั้งไว้ (${perPersonMaxCap.toLocaleString("th-TH")} บาท)`
        );
        return;
      }
    }
    setValidationError(null);
    setShowSaveConfirm(true);
  };

  const buildPolicyConfig = (): BenefitPolicyConfig => {
    const parsedMaxAmount = parseMaxAmount(form.maxAmountInput);
    const parsedMaxCountRaw = Number(form.maxCountInput.replace(/[^\d]/g, ""));
    const parsedMaxCount =
      form.maxCountInput.trim() &&
      !Number.isNaN(parsedMaxCountRaw) &&
      parsedMaxCountRaw > 0
        ? parsedMaxCountRaw
        : null;

    const countUnit: BenefitPolicyConfig["countUnit"] =
      parsedMaxCount === null
        ? "unlimited"
        : form.amountUnit === "lifetime"
          ? "lifetime"
          : "per_year";

    const parsedSubLimits: BenefitSubLimit[] = form.subLimits
      .map((s) => ({
        label: s.label.trim(),
        maxAmount: Number(s.maxAmount.replace(/[^\d.]/g, "")),
      }))
      .filter((s) => s.label && !Number.isNaN(s.maxAmount) && s.maxAmount > 0);

    const docsList = form.requiredDocs
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);

    const parsedBudgetLimit = Number(
      form.budgetLimitInput.replace(/[^\d.]/g, "")
    );

    const id = editingPolicy ? editingPolicy.id : form.code.trim();

    return formatPolicySummaryFields({
      id,
      code: form.code.trim(),
      name: form.name.trim(),
      category: getDashboardGroupTitle(form.dashboardGroup),
      dashboardGroup: form.dashboardGroup,
      maxAmount: parsedMaxAmount,
      amountUnit: form.amountUnit,
      maxCount: parsedMaxCount,
      countUnit,
      subLimits: parsedSubLimits.length > 0 ? parsedSubLimits : undefined,
      subtitle: "",
      maxPerTimeText: "",
      limitPerTime: "",
      eligibleGroup: form.eligibleGroup,
      requiredDocs: docsList.join(", "),
      requiredDocsList:
        docsList.length > 0 ? docsList : ["ใบเสร็จรับเงินฉบับจริง"],
      attachmentLabel:
        form.attachmentLabel.trim() || docsList[0] || "ใบเสร็จรับเงิน",
      claimAs: "",
      allowedClaimAs: form.allowedClaimAs,
      formType: form.formType,
      duration: form.duration,
      startDate: form.duration === "range" ? form.startDate.trim() : "",
      endDate: form.duration === "range" ? form.endDate.trim() : "",
      description: form.description.trim(),
      budgetLimit:
        !Number.isNaN(parsedBudgetLimit) && parsedBudgetLimit > 0
          ? parsedBudgetLimit
          : 100_000,
      active: form.active,
    });
  };

  const handleConfirmSave = () => {
    const built = buildPolicyConfig();
    setShowSaveConfirm(false);
    onSave?.(built);
  };

  const handleConfirmDelete = () => {
    if (!editingPolicy || !onDelete) return;
    setShowDeleteConfirm(false);
    onDelete(editingPolicy.id);
  };

  const isDeleteInputMatched =
    deleteConfirmInput.trim() === "ยืนยัน" ||
    (editingPolicy && deleteConfirmInput.trim() === editingPolicy.name);

  const amountUnitLabel =
    AMOUNT_UNIT_OPTIONS.find((opt) => opt.value === form.amountUnit)?.label ??
    form.amountUnit;
  const dashboardGroupLabel = getDashboardGroupTitle(form.dashboardGroup);
  const readOnlyBoxClass =
    "w-full rounded-xl border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-2.5 text-xs text-zinc-800";

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
        onClick={(e) => {
          if (readOnly && e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        <div className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-5 sm:p-6 md:p-8 shadow-2xl">
          {/* Close Button */}
          <button
            type="button"
            aria-label="ปิดหน้าต่าง"
            onClick={handleRequestClose}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 cursor-pointer rounded-full p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600"
          >
            <X className="size-5" />
          </button>

          {/* Section 1 Header */}
          <div className="mb-5 sm:mb-6 flex items-center gap-2 pr-8">
            <h3 className="text-lg sm:text-xl font-bold text-zinc-900">
              {titleOverride
                ? titleOverride
                : readOnly
                  ? "รายละเอียดข้อมูลสวัสดิการ"
                  : editingPolicy
                    ? "แก้ไขข้อมูลสวัสดิการ"
                    : "เพิ่มสวัสดิการใหม่"}
            </h3>
            <FileText className="size-5 text-zinc-600" />
          </div>

          {/* Row 1: ชื่อสวัสดิการ | หมวดหมู่ (4 หมวด) | รหัสสวัสดิการ */}
          <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                ชื่อสวัสดิการ {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>{form.name || "-"}</div>
              ) : (
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="[ กรุณาระบุ ]"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                หมวดหมู่สวัสดิการ (แสดงในหน้าภาพรวม) {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>{dashboardGroupLabel}</div>
              ) : (
                <SearchableCheckboxFilter
                  options={DASHBOARD_GROUP_OPTIONS}
                  selectedValues={[form.dashboardGroup]}
                  onChange={(next) => {
                    if (next[0]) updateField("dashboardGroup", next[0]);
                  }}
                  selectionMode="single"
                  clearable={false}
                  placeholder="เลือกหมวดหมู่สวัสดิการ"
                  sectionTitle="หมวดหมู่สวัสดิการ"
                  searchPlaceholder="ค้นหาหมวดหมู่..."
                  ariaLabel="หมวดหมู่สวัสดิการ"
                  popoverClassName="z-[70]"
                  dialogClassName="w-72 sm:w-80"
                  className="h-9.5 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                รหัสสวัสดิการ {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>{form.code || "-"}</div>
              ) : (
                <>
                  <input
                    type="text"
                    value={form.code}
                    disabled={Boolean(editingPolicy)}
                    onChange={(e) => updateField("code", e.target.value)}
                    placeholder="เช่น BEN-12"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700 disabled:bg-zinc-50 disabled:text-zinc-500"
                  />
                  <p className="mt-1 text-[10px] leading-tight text-zinc-400">
                    ใช้เชื่อมกับโควต้า การเบิก และรายงานงบประมาณ
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Row 2: กลุ่มที่มีสิทธิ์ & รูปแบบฟอร์ม */}
          <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                กลุ่มที่มีสิทธิ์ {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>
                  {form.eligibleGroup || "-"}
                </div>
              ) : (
                <SearchableCheckboxFilter
                  options={ELIGIBLE_GROUP_OPTIONS}
                  selectedValues={[form.eligibleGroup]}
                  onChange={(next) => {
                    if (next[0]) updateField("eligibleGroup", next[0]);
                  }}
                  selectionMode="single"
                  clearable={false}
                  placeholder="เลือกกลุ่มที่มีสิทธิ์"
                  sectionTitle="กลุ่มที่มีสิทธิ์"
                  searchPlaceholder="ค้นหากลุ่มที่มีสิทธิ์..."
                  ariaLabel="กลุ่มที่มีสิทธิ์"
                  popoverClassName="z-[70]"
                  dialogClassName="w-72"
                  className="h-9.5 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                รูปแบบฟอร์ม {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>{form.formType || "-"}</div>
              ) : (
                <SearchableCheckboxFilter
                  options={FORM_TYPE_OPTIONS}
                  selectedValues={[form.formType]}
                  onChange={(next) => {
                    if (next[0]) updateField("formType", next[0]);
                  }}
                  selectionMode="single"
                  clearable={false}
                  placeholder="เลือกรูปแบบฟอร์ม"
                  sectionTitle="รูปแบบฟอร์ม"
                  searchPlaceholder="ค้นหารูปแบบฟอร์ม..."
                  ariaLabel="รูปแบบฟอร์ม"
                  popoverClassName="z-[70]"
                  dialogClassName="w-72"
                  className="h-9.5 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                />
              )}
            </div>
          </div>

          {/* Row 3: เอกสารที่ต้องใช้ & เบิกในฐานะ */}
          <div className="mb-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                {readOnly
                  ? "เอกสารที่ต้องใช้"
                  : "เอกสารที่ต้องใช้ (คั่นด้วยเครื่องหมายจุลภาค ,) *"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>
                  {form.requiredDocs || "-"}
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    value={form.requiredDocs}
                    onChange={(e) => updateField("requiredDocs", e.target.value)}
                    placeholder="เช่น ใบเสร็จรับเงินฉบับจริง, ใบรับรองแพทย์"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                  />
                  <p className="mt-1 text-[10px] text-zinc-400">
                    รายการนี้จะแสดงเป็นคำแนะนำเอกสารในหน้าแบบฟอร์มเบิกของพนักงาน
                  </p>
                </>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                {readOnly
                  ? "เบิกในฐานะ"
                  : "เบิกในฐานะ (ติ๊กเปิดสิทธิ์ที่แสดงในฟอร์มพนักงาน) *"}
              </label>
              {readOnly ? (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {CLAIM_AS_OPTIONS.map((option) => {
                    const checked = form.allowedClaimAs.includes(option.value);
                    return (
                      <div
                        key={option.value}
                        className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
                          checked
                            ? "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                            : "border-zinc-200/70 bg-zinc-50/50 text-zinc-400"
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ${
                            checked
                              ? "bg-emerald-600 text-white"
                              : "bg-zinc-200 text-transparent"
                          }`}
                        >
                          <Check className="size-2.5 stroke-3" />
                        </span>
                        <span className="leading-tight">
                          <span className="block font-medium">
                            {option.label}
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {option.hint}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {CLAIM_AS_OPTIONS.map((option) => {
                    const checked = form.allowedClaimAs.includes(option.value);
                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2 text-xs transition-colors ${
                          checked
                            ? "border-emerald-600 bg-emerald-50/70 text-emerald-950"
                            : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleClaimAs(option.value)}
                          className="mt-0.5 size-3.5 accent-emerald-700"
                        />
                        <span className="leading-tight">
                          <span className="block font-medium">
                            {option.label}
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {option.hint}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Row 4: ระยะเวลาสวัสดิการ & คำอธิบาย */}
          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-xs font-medium text-zinc-700">
                ระยะเวลาสวัสดิการ {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>
                  {form.duration === "range"
                    ? `ช่วงเวลา: ${form.startDate || "-"} ถึง ${form.endDate || "-"}`
                    : "ถาวร"}
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700">
                        <input
                          type="radio"
                          checked={form.duration === "range"}
                          onChange={() => updateField("duration", "range")}
                          className="accent-emerald-700"
                        />
                        <span>ช่วงเวลา</span>
                      </label>

                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            placeholder="dd/mm/2569"
                            disabled={form.duration !== "range"}
                            value={form.startDate}
                            onChange={(e) =>
                              updateField("startDate", e.target.value)
                            }
                            className="w-28 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-700 outline-none disabled:bg-zinc-50 disabled:text-zinc-400"
                          />
                          <Calendar className="pointer-events-none absolute right-2 size-3 text-zinc-400" />
                        </div>
                        <span>-</span>
                        <div className="relative flex items-center">
                          <input
                            type="text"
                            placeholder="dd/mm/2569"
                            disabled={form.duration !== "range"}
                            value={form.endDate}
                            onChange={(e) =>
                              updateField("endDate", e.target.value)
                            }
                            className="w-28 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs text-zinc-700 outline-none disabled:bg-zinc-50 disabled:text-zinc-400"
                          />
                          <Calendar className="pointer-events-none absolute right-2 size-3 text-zinc-400" />
                        </div>
                      </div>
                    </div>

                    <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700">
                      <input
                        type="radio"
                        checked={form.duration === "permanent"}
                        onChange={() => updateField("duration", "permanent")}
                        className="accent-emerald-700"
                      />
                      <span>ถาวร</span>
                    </label>
                  </div>
                  <p className="mt-1.5 text-[10px] text-zinc-400">
                    การเลือกช่วงเวลาจะส่งผลต่อการเปิด-ปิดสิทธิ์ในหน้าภาพรวมและหน้าฟอร์มเบิก
                  </p>
                </>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                คำอธิบาย {!readOnly && "*"}
              </label>
              {readOnly ? (
                <div className={readOnlyBoxClass}>
                  {form.description || "-"}
                </div>
              ) : (
                <input
                  type="text"
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="[ กรุณาระบุรายละเอียดเงื่อนไข ]"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                />
              )}
            </div>
          </div>

          {/* Section 2: วงเงินสวัสดิการ */}
          <div className="mb-8 border-t border-zinc-100 pt-6">
            <div className="mb-4 flex items-center gap-2">
              <h3 className="text-xl font-bold text-zinc-900">
                วงเงินสวัสดิการ
              </h3>
              <Coins className="size-5 text-zinc-600" />
            </div>

            {/* ขั้นตอนที่ 1: กำหนดงบประมาณประจำปีของสวัสดิการก่อน */}
            <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  1. งบประมาณประจำปีของสวัสดิการนี้ (บาท) {!readOnly && "*"}
                </label>
                {readOnly ? (
                  <div className={readOnlyBoxClass}>
                    {budgetCalc.validBudgetLimit.toLocaleString("th-TH")} บาท
                  </div>
                ) : (
                  <input
                    type="number"
                    min={0}
                    value={form.budgetLimitInput}
                    onChange={(e) =>
                      updateField("budgetLimitInput", e.target.value)
                    }
                    placeholder="เช่น 300000"
                    className="w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                  />
                )}
                <p className="mt-1 text-[10px] text-zinc-400">
                  งบสวัสดิการรวมทั้งปีของบริษัท:{" "}
                  {budgetCalc.annualCompanyBudget.toLocaleString("th-TH")} บาท
                </p>
              </div>

              {/* กล่องสูตรคำนวณประมาณการงบประมาณแบบ Real-time */}
              <div
                className={`rounded-2xl border p-3.5 text-xs ${
                  budgetCalc.isExceedingPolicyBudget ||
                  budgetCalc.isExceedingAnnualBudget
                    ? "border-rose-200 bg-rose-50/70 text-rose-900"
                    : "border-emerald-200 bg-emerald-50/60 text-emerald-950"
                }`}
              >
                <div className="mb-1 flex items-center justify-between gap-2 font-semibold">
                  <span>ประมาณการงบ (จำนวนพนักงาน × วงเงินรายหัว)</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] ${
                      budgetCalc.isExceedingPolicyBudget ||
                      budgetCalc.isExceedingAnnualBudget
                        ? "bg-rose-100 text-rose-700"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {budgetCalc.isExceedingAnnualBudget
                      ? "เกินงบทั้งปีบริษัท"
                      : budgetCalc.isExceedingPolicyBudget
                        ? "เกินงบสวัสดิการนี้"
                        : "อยู่ในงบประมาณ"}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  {form.eligibleGroup} ({eligibleEmployeeCount} คน) ×{" "}
                  {budgetCalc.maxPerPersonPerYear.toLocaleString("th-TH")}{" "}
                  บาท/คน/ปี ={" "}
                  <span className="font-bold">
                    {budgetCalc.estimatedMaxTotal.toLocaleString("th-TH")} บาท
                  </span>
                </p>
                {budgetCalc.validBudgetLimit > 0 && (
                  <p className="mt-1 text-[10px] opacity-80">
                    งบที่ตั้งไว้:{" "}
                    {budgetCalc.validBudgetLimit.toLocaleString("th-TH")} บาท •
                    วงเงินแนะนำไม่เกิน{" "}
                    {budgetCalc.recommendedPerPerson.toLocaleString("th-TH")}{" "}
                    บาท/คน/ปี
                  </p>
                )}
                {!readOnly &&
                  budgetCalc.isExceedingPolicyBudget &&
                  budgetCalc.estimatedMaxTotal <=
                    budgetCalc.annualCompanyBudget && (
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          "budgetLimitInput",
                          String(budgetCalc.estimatedMaxTotal)
                        )
                      }
                      className="mt-2 cursor-pointer rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-medium text-white transition hover:bg-rose-700"
                    >
                      ปรับงบเป็น{" "}
                      {budgetCalc.estimatedMaxTotal.toLocaleString("th-TH")} บาท
                    </button>
                  )}
              </div>
            </div>

            {/* ขั้นตอนที่ 2: กำหนดวงเงินรายหัวและรูปแบบการตัดสิทธิ์ */}
            <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  2. รูปแบบการตัดสิทธิ์ {!readOnly && "*"}
                </label>
                {readOnly ? (
                  <div className={readOnlyBoxClass}>{amountUnitLabel}</div>
                ) : (
                  <SearchableCheckboxFilter
                    options={AMOUNT_UNIT_OPTIONS}
                    selectedValues={[form.amountUnit]}
                    onChange={(next) => {
                      if (next[0]) updateField("amountUnit", next[0]);
                    }}
                    selectionMode="single"
                    clearable={false}
                    placeholder="เลือกรูปแบบการตัดสิทธิ์"
                    sectionTitle="รูปแบบการตัดสิทธิ์"
                    searchPlaceholder="ค้นหารูปแบบ..."
                    ariaLabel="รูปแบบการตัดสิทธิ์"
                    popoverClassName="z-[70]"
                    dialogClassName="w-64"
                    className="h-9.5 rounded-xl border-zinc-200 px-3.5 text-xs font-normal shadow-none"
                  />
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  วงเงินสูงสุดรายหัว (บาท)
                </label>
                {readOnly ? (
                  <div className={readOnlyBoxClass}>
                    {form.maxAmountInput.trim()
                      ? `${form.maxAmountInput} บาท`
                      : "เบิกตามจริง / ตามเงื่อนไขย่อย"}
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={form.maxAmountInput}
                      onChange={(e) =>
                        updateField("maxAmountInput", e.target.value)
                      }
                      placeholder="เช่น 3000 หรือ 3000, 5000, 10000"
                      className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                    />
                    <p className="mt-1 text-[10px] text-zinc-400">
                      เว้นว่างหากเบิกตามจริงหรือใช้เงื่อนไขย่อยด้านล่าง
                    </p>
                  </>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  จำนวนครั้งสูงสุด
                </label>
                {readOnly ? (
                  <div className={readOnlyBoxClass}>
                    {form.maxCountInput.trim()
                      ? `${form.maxCountInput} ครั้ง`
                      : "ไม่จำกัดครั้ง"}
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={form.maxCountInput}
                      onChange={(e) =>
                        updateField("maxCountInput", e.target.value)
                      }
                      placeholder="เว้นว่าง = ไม่จำกัดครั้ง"
                      className="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                    />
                    <p className="mt-1 text-[10px] text-zinc-400">
                      หากกำหนดทั้งวงเงินและจำนวนครั้ง อย่างใดหมดก่อนจะเบิกเพิ่มไม่ได้
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* เงื่อนไขวงเงินย่อย (subLimits) */}
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="text-xs font-semibold text-zinc-800">
                  เงื่อนไขวงเงินย่อย (ถ้ามี เช่น IPD/OPD หรือ ป.โท/ป.เอก)
                </span>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={handleAddSubLimit}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-zinc-700 px-2.5 py-1 text-[11px] font-medium text-white transition-colors hover:bg-zinc-800"
                  >
                    <Plus className="size-3" /> เพิ่มเงื่อนไข
                  </button>
                )}
              </div>

              {readOnly && form.subLimits.length === 0 && (
                <div className="rounded-xl border border-zinc-200/70 bg-zinc-50/60 px-3.5 py-2.5 text-xs text-zinc-400">
                  ไม่มีเงื่อนไขวงเงินย่อยเพิ่มเติม
                </div>
              )}

              {form.subLimits.length > 0 && (
                <div className="space-y-2.5">
                  {form.subLimits.map((sub, idx) => {
                    const subAmountNum = Number(
                      sub.maxAmount.replace(/[^\d.]/g, "")
                    );
                    const isExceedingCap =
                      !readOnly &&
                      perPersonMaxCap !== null &&
                      !Number.isNaN(subAmountNum) &&
                      subAmountNum > perPersonMaxCap;

                    if (readOnly) {
                      return (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200/70 bg-zinc-50/70 px-4 py-2.5 text-xs"
                        >
                          <span className="font-medium text-zinc-800">
                            {sub.label || "-"}
                          </span>
                          <span className="font-semibold text-zinc-900">
                            {!Number.isNaN(subAmountNum) && subAmountNum > 0
                              ? `${subAmountNum.toLocaleString("th-TH")} บาท`
                              : "-"}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={idx}
                        className={`rounded-xl border p-3 ${
                          isExceedingCap
                            ? "border-rose-200 bg-rose-50/40"
                            : "border-zinc-100 bg-zinc-50/60"
                        }`}
                      >
                        <div className="grid grid-cols-1 items-center gap-3 md:grid-cols-12">
                          <div className="md:col-span-6">
                            <input
                              type="text"
                              value={sub.label}
                              onChange={(e) =>
                                handleUpdateSubLimit(
                                  idx,
                                  "label",
                                  e.target.value
                                )
                              }
                              placeholder="ชื่อเงื่อนไข เช่น IPD (ผู้ป่วยใน)"
                              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 outline-none focus:border-emerald-700"
                            />
                          </div>
                          <div className="md:col-span-5">
                            <input
                              type="number"
                              min={0}
                              max={perPersonMaxCap ?? undefined}
                              value={sub.maxAmount}
                              onChange={(e) =>
                                handleUpdateSubLimit(
                                  idx,
                                  "maxAmount",
                                  e.target.value
                                )
                              }
                              placeholder={
                                perPersonMaxCap !== null
                                  ? `สูงสุดไม่เกิน ${perPersonMaxCap.toLocaleString("th-TH")} บาท`
                                  : "วงเงินสูงสุด (บาท)"
                              }
                              className={`w-full rounded-lg border bg-white px-3 py-2 text-xs text-zinc-800 outline-none ${
                                isExceedingCap
                                  ? "border-rose-400 focus:border-rose-600"
                                  : "border-zinc-200 focus:border-emerald-700"
                              }`}
                            />
                          </div>
                          <div className="flex justify-end md:col-span-1">
                            <button
                              type="button"
                              aria-label="ลบเงื่อนไขย่อย"
                              onClick={() => handleRemoveSubLimit(idx)}
                              className="cursor-pointer rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                        {isExceedingCap && perPersonMaxCap !== null && (
                          <p className="mt-1.5 text-[11px] font-medium text-rose-600">
                            วงเงินย่อยต้องไม่เกินวงเงินสูงสุดรายหัวที่ตั้งไว้ (
                            {perPersonMaxCap.toLocaleString("th-TH")} บาท)
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {!readOnly && validationError && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
              {validationError}
            </div>
          )}

          {/* Footer Buttons */}
          {readOnly ? (
            <div className="flex items-center justify-end border-t border-zinc-100 pt-5">
              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-full border border-zinc-200 px-6 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              >
                ปิดหน้าต่าง
              </button>
            </div>
          ) : (
            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 border-t border-zinc-100 pt-5">
              {editingPolicy && onDelete ? (
                <button
                  type="button"
                  onClick={() => {
                    setDeleteConfirmInput("");
                    setShowDeleteConfirm(true);
                  }}
                  className="w-full sm:w-auto cursor-pointer rounded-full border border-rose-300 px-5 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50"
                >
                  ลบสวัสดิการ
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={handleRequestClose}
                  className="w-full sm:w-auto cursor-pointer rounded-full border border-zinc-200 px-5 py-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={handleRequestSave}
                  className="w-full sm:w-auto cursor-pointer rounded-full bg-[#0a4d3c] px-6 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#07362a]"
                >
                  {editingPolicy ? "ยืนยันการแก้ไข" : "บันทึกสวัสดิการใหม่"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Confirm Save Popup */}
      {!readOnly && showSaveConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <AlertCircle className="size-6" />
            </div>
            <h4 className="mb-2 text-lg font-bold text-zinc-900">
              ยืนยันการส่งคำขออนุมัติสวัสดิการ?
            </h4>
            <p className="mb-6 text-xs text-zinc-500">
              ข้อมูลจะถูกส่งไปยังผู้บริหารเพื่อตรวจสอบและอนุมัติก่อนมีผลจริงในระบบ
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowSaveConfirm(false)}
                className="cursor-pointer rounded-full border border-zinc-200 px-5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="cursor-pointer rounded-full bg-[#0a4d3c] px-6 py-2 text-xs font-medium text-white hover:bg-[#07362a]"
              >
                ส่งให้ผู้บริหารตรวจสอบ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Unsaved Close Popup */}
      {showUnsavedConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle className="size-6" />
            </div>
            <h4 className="mb-2 text-lg font-bold text-zinc-900">
              ยังไม่ได้บันทึกการแก้ไข
            </h4>
            <p className="mb-6 text-xs text-zinc-500">
              หากออกตอนนี้ ข้อมูลที่แก้ไขจะไม่ถูกบันทึก ต้องการออกหรือไม่?
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowUnsavedConfirm(false)}
                className="cursor-pointer rounded-full border border-zinc-200 px-5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                แก้ไขต่อ
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnsavedConfirm(false);
                  onClose();
                }}
                className="cursor-pointer rounded-full bg-rose-600 px-6 py-2 text-xs font-medium text-white hover:bg-rose-700"
              >
                ออกโดยไม่บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Delete Popup */}
      {showDeleteConfirm && editingPolicy && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle className="size-6" />
            </div>
            <h4 className="mb-2 text-center text-lg font-bold text-zinc-900">
              ยืนยันการลบสวัสดิการ
            </h4>
            <p className="mb-4 text-center text-xs text-zinc-500">
              กรุณาพิมพ์คำว่า{" "}
              <span className="font-semibold text-zinc-900">ยืนยัน</span>{" "}
              เพื่อลบ &ldquo;{editingPolicy.name}&rdquo;
            </p>
            <input
              type="text"
              value={deleteConfirmInput}
              onChange={(e) => setDeleteConfirmInput(e.target.value)}
              placeholder='พิมพ์ "ยืนยัน"'
              className="mb-5 w-full rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-rose-500"
            />
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                className="cursor-pointer rounded-full border border-zinc-200 px-5 py-2 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                disabled={!isDeleteInputMatched}
                onClick={handleConfirmDelete}
                className="cursor-pointer rounded-full bg-rose-600 px-6 py-2 text-xs font-medium text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ยืนยันลบสวัสดิการ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
