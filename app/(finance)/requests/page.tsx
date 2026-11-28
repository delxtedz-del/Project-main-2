"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { checkLogin } from "@/utils/login";
import {
  FINANCE_STORE_UPDATED_EVENT,
  FinanceRequestStatus,
  PaymentRequestItem,
  addPaymentRequest,
  getCustomPaymentRequests,
  isFinanceEligibleClaim,
  mapBenefitClaimToPaymentRequest,
  updatePaymentRequestStatus,
} from "@/data/finance";
import { Benefits } from "@/data/benefit";
import { useBenefitClaims } from "@/hooks/useBenefitsStore";
import { employees, mockOldEmployeesData } from "@/data/employees";
import { FinanceBudgetOverview } from "@/components/finance/FinanceBudgetOverview";
import { SearchInput } from "@/components/SearchInput";
import {
  FilterOption,
  SearchableCheckboxFilter,
} from "@/components/claim/SearchableCheckboxFilter";
import { ClaimStatusSelector } from "@/components/claim/ClaimStatusSelector";
import { ClaimDetailDrawer } from "@/components/claim/ClaimDetailDrawer";
import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { Backdrop } from "@/components/tailgrids/core/overlay";
import { Pagination } from "@/components/tailgrids/core/pagination";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from "@/components/tailgrids/core/table";
import { Dialog, Modal } from "react-aria-components";
import { cn } from "@/utils/cn";
import { ChevronDown, Plus, X, HeartHandshake, Layers } from "lucide-react";

type RequestSortKey =
  | "empId"
  | "empName"
  | "type"
  | "department"
  | "amount"
  | "status"
  | "dueDate";

interface RequestSortState {
  key: RequestSortKey;
  direction: "asc" | "desc";
}

const FINANCE_STATUS_OPTIONS: FilterOption<FinanceRequestStatus>[] = [
  { value: "pending_fin", label: "รอตรวจสอบ" },
  { value: "success", label: "จ่ายแล้ว" },
  { value: "approved_fin", label: "อนุมัติแล้ว (รอโอน)" },
  { value: "rejected_fin", label: "ปฏิเสธ" },
];

const STATUS_SORT_ORDER: Record<FinanceRequestStatus, number> = {
  pending_fin: 1,
  approved_fin: 2,
  success: 3,
  rejected_fin: 4,
};

function findEmployeeBankInfo(empId: string, empName: string): {
  bankName: string;
  bankAccount: string;
} {
  const allEmployees = [...employees, ...mockOldEmployeesData];
  const matched =
    allEmployees.find((e) => e.empCode === empId) ??
    allEmployees.find((e) => e.name === empName);
  return {
    bankName: matched?.bankName || "-",
    bankAccount: matched?.bankAccount || "-",
  };
}

function buildClaimForDrawer(
  req: PaymentRequestItem,
  allClaims: Benefits[]
): Benefits {
  if (req.source === "benefit" && req.claimId) {
    const found = allClaims.find((c) => c.claimId === req.claimId);
    if (found) {
      return {
        ...found,
        status: req.status,
      };
    }
  }

  return {
    claimId: req.claimId || req.id,
    empCode: req.empId,
    empName: req.empName,
    department: req.department || "-",
    benefitCategory: req.benefitCategory || "คำขอจ่ายเงินทั่วไป",
    benefitId: "GENERAL",
    claimType: "ตนเอง",
    requestDate: req.dueDate.replace(/^(จ่ายเมื่อ|รอบตัด)\s*/, ""),
    amountRequested: req.amount,
    amountLimit: req.amount,
    status: req.status,
    statusNote: null,
    details: {
      reason: "-",
      departmentName: req.department || "-",
      receiptDate: req.dueDate.replace(/^(จ่ายเมื่อ|รอบตัด)\s*/, ""),
    },
    attachments: [],
    approver: null,
    approvedAmount: req.amount,
    cutoffdate: req.dueDate,
    disbursement: req.status === "success" ? req.dueDate : null,
  };
}

function SortableHeader({
  label,
  sortKey,
  activeSort,
  onToggle,
  align = "left",
}: {
  label: string;
  sortKey: RequestSortKey;
  activeSort: RequestSortState;
  onToggle: (key: RequestSortKey) => void;
  align?: "left" | "center" | "right";
}) {
  const isActive = activeSort.key === sortKey;
  const isAsc = isActive && activeSort.direction === "asc";

  return (
    <button
      type="button"
      onClick={() => onToggle(sortKey)}
      className={cn(
        "group inline-flex w-full cursor-pointer items-center gap-1.5 select-none transition-opacity hover:opacity-90",
        align === "center" && "justify-center",
        align === "right" && "justify-end",
        align === "left" && "justify-start"
      )}
    >
      <span>{label}</span>
      <ChevronDown
        className={cn(
          "size-3.5 shrink-0 transition-all duration-200",
          isActive ? "opacity-100" : "opacity-0 group-hover:opacity-50",
          isAsc && "rotate-180"
        )}
      />
    </button>
  );
}

export default function RequestsPage() {
  const router = useRouter();
  const { allClaims } = useBenefitClaims();
  const [customRequests, setCustomRequests] = useState<PaymentRequestItem[]>(
    () => []
  );

  useEffect(() => checkLogin(router, "/requests"), [router]);

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "benefit" | "general">(
    "all"
  );
  const [selectedStatuses, setSelectedStatuses] = useState<
    FinanceRequestStatus[]
  >([]);
  const [sortState, setSortState] = useState<RequestSortState>({
    key: "status",
    direction: "asc",
  });
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );
  const [mobilePage, setMobilePage] = useState(1);
  const mobilePageSize = 5;
  const [toastQueue, setToastQueue] = useState<ClaimToastItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    empId: "",
    empName: "",
    amount: "",
    department: "ฝ่ายบริการลูกค้า",
  });

  const enqueueToast = useCallback((item: Omit<ClaimToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToastQueue((prev) => [...prev, { ...item, id }]);
  }, []);

  const handleDequeueToast = useCallback((id: string) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const refreshCustomRequests = useCallback(() => {
    setCustomRequests(getCustomPaymentRequests());
  }, []);

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      refreshCustomRequests();
    });
    const handleStorage = (e: StorageEvent) => {
      if (!e.key || e.key === "edbms_finance_requests") {
        refreshCustomRequests();
      }
    };
    window.addEventListener(FINANCE_STORE_UPDATED_EVENT, refreshCustomRequests);
    window.addEventListener("storage", handleStorage);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener(
        FINANCE_STORE_UPDATED_EVENT,
        refreshCustomRequests
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, [refreshCustomRequests]);

  // ซิงก์คำขอเบิกสวัสดิการที่ HR อนุมัติแล้วแบบเรียลไทม์จาก Store กลาง
  const benefitRequests = useMemo(
    () =>
      allClaims
        .filter(isFinanceEligibleClaim)
        .map(mapBenefitClaimToPaymentRequest),
    [allClaims]
  );

  const requests = useMemo(
    () => [...benefitRequests, ...customRequests],
    [benefitRequests, customRequests]
  );

  const selectedRequest = useMemo(() => {
    if (!selectedRequestId) return null;
    return requests.find((r) => r.id === selectedRequestId) ?? null;
  }, [requests, selectedRequestId]);

  const selectedDrawerData = useMemo(() => {
    if (!selectedRequest) return null;
    const claim = buildClaimForDrawer(selectedRequest, allClaims);
    const bank = findEmployeeBankInfo(
      selectedRequest.empId,
      selectedRequest.empName
    );
    return { claim, bank };
  }, [selectedRequest, allClaims]);

  const handleToggleSort = (key: RequestSortKey) => {
    setSortState((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "desc" ? "asc" : "desc" }
        : { key, direction: "desc" }
    );
  };

  // เปลี่ยนสถานะจาก dropdown ในตาราง (ทำได้เฉพาะหลังอนุมัติแล้ว: approved_fin -> success)
  const handleStatusChange = (
    item: PaymentRequestItem,
    newStatus: FinanceRequestStatus
  ) => {
    if (item.status !== "approved_fin") return;
    if (newStatus === item.status) return;

    updatePaymentRequestStatus(item, newStatus);
    if (item.source !== "benefit") {
      refreshCustomRequests();
    }

    if (newStatus === "success") {
      enqueueToast({
        message: "เปลี่ยนสถานะเป็นจ่ายแล้วเรียบร้อยแล้ว",
        undoLabel: "เลิกทำ",
        duration: 5000,
        onUndo: () => {
          updatePaymentRequestStatus(item, "approved_fin");
          if (item.source !== "benefit") {
            refreshCustomRequests();
          }
        },
      });
    }
  };

  const handleDrawerApprove = () => {
    if (!selectedRequest) return;
    const prevStatus = selectedRequest.status;
    const targetItem = selectedRequest;
    updatePaymentRequestStatus(targetItem, "approved_fin");
    if (targetItem.source !== "benefit") {
      refreshCustomRequests();
    }
    setSelectedRequestId(null);

    enqueueToast({
      message: "เปลี่ยนสถานะเป็นอนุมัติแล้ว (รอโอน) เรียบร้อยแล้ว",
      undoLabel: "เลิกทำ",
      duration: 5000,
      onUndo: () => {
        updatePaymentRequestStatus(targetItem, prevStatus);
        if (targetItem.source !== "benefit") {
          refreshCustomRequests();
        }
      },
    });
  };

  const handleDrawerReject = (_claimId: string, reasonNote: string) => {
    if (!selectedRequest) return;
    const targetItem = selectedRequest;
    updatePaymentRequestStatus(targetItem, "rejected_fin", reasonNote);
    if (targetItem.source !== "benefit") {
      refreshCustomRequests();
    }
    setSelectedRequestId(null);

    enqueueToast({
      message: "ปฏิเสธรายการเรียบร้อยแล้ว",
      duration: 5000,
    });
  };

  const handleAddRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.empId || !formData.empName || !formData.amount) return;

    const today = new Date();
    const thaiYear = today.getFullYear() + 543;
    const formattedDate = `จ่ายเมื่อ ${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${thaiYear}`;

    const newRequest: Omit<PaymentRequestItem, "id"> = {
      empId: formData.empId,
      empName: formData.empName,
      amount: parseFloat(formData.amount),
      status: "pending_fin",
      dueDate: formattedDate,
      department: formData.department,
      source: "general",
    };

    addPaymentRequest(newRequest);
    refreshCustomRequests();
    setFormData({
      empId: "",
      empName: "",
      amount: "",
      department: "ฝ่ายบริการลูกค้า",
    });
    setIsModalOpen(false);
  };

  const benefitCount = requests.filter((r) => r.source === "benefit").length;
  const generalCount = requests.filter((r) => r.source === "general").length;

  const filteredAndSortedRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = requests.filter((req) => {
      const matchesSearch =
        !q ||
        req.empName.toLowerCase().includes(q) ||
        req.empId.toLowerCase().includes(q) ||
        (req.benefitCategory &&
          req.benefitCategory.toLowerCase().includes(q)) ||
        (req.claimId && req.claimId.toLowerCase().includes(q)) ||
        (req.department && req.department.toLowerCase().includes(q));

      const matchesType =
        typeFilter === "all" ? true : req.source === typeFilter;

      const matchesStatus =
        selectedStatuses.length === 0
          ? true
          : selectedStatuses.includes(req.status);

      return matchesSearch && matchesType && matchesStatus;
    });

    const mult = sortState.direction === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      switch (sortState.key) {
        case "empId":
          return a.empId.localeCompare(b.empId, "en", { numeric: true }) * mult;
        case "empName":
          return a.empName.localeCompare(b.empName, "th") * mult;
        case "type": {
          const aLabel = a.benefitCategory || "คำขอทั่วไป";
          const bLabel = b.benefitCategory || "คำขอทั่วไป";
          return aLabel.localeCompare(bLabel, "th") * mult;
        }
        case "department":
          return (
            (a.department || "").localeCompare(b.department || "", "th") * mult
          );
        case "amount":
          return (a.amount - b.amount) * mult;
        case "status":
          return (
            ((STATUS_SORT_ORDER[a.status] ?? 99) -
              (STATUS_SORT_ORDER[b.status] ?? 99)) *
            mult
          );
        case "dueDate":
          return a.dueDate.localeCompare(b.dueDate, "th") * mult;
        default:
          return 0;
      }
    });
  }, [requests, searchQuery, typeFilter, selectedStatuses, sortState]);

  const totalAmount = filteredAndSortedRequests.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const mobileTotalPages = Math.max(
    1,
    Math.ceil(filteredAndSortedRequests.length / mobilePageSize)
  );
  const safeMobilePage = Math.min(mobilePage, mobileTotalPages);
  const mobileRequests = filteredAndSortedRequests.slice(
    (safeMobilePage - 1) * mobilePageSize,
    safeMobilePage * mobilePageSize
  );

  return (
    <div className="space-y-6">
      {/* Header and Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            รายการคำขอจ่ายเงินสำหรับพนักงาน
          </h2>
          <p className="text-xs text-gray-500 mt-0.5">
            เชื่อมโยงข้อมูลคำขอเบิกสวัสดิการจากฝ่ายบุคคล และการเบิกจ่ายเบี้ยเลี้ยงพนักงาน
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-[#105647] text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#0c4337] transition shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" /> เพิ่มคำขอจ่ายเงิน
        </button>
      </div>

      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <HeartHandshake className="w-5 h-5 text-[#105647]" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400">คำขอเบิกสวัสดิการ (HR)</p>
            <p className="text-base font-bold text-zinc-900">
              {benefitCount} รายการ
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Layers className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-gray-400">คำขอจ่ายเงินทั่วไป</p>
            <p className="text-base font-bold text-zinc-900">
              {generalCount} รายการ
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200/80 shadow-xs flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
            <span className="font-bold text-purple-700 text-sm">฿</span>
          </div>
          <div>
            <p className="text-[11px] text-gray-400">ยอดรวมที่แสดงในตาราง</p>
            <p className="text-base font-bold text-emerald-700">
              ฿
              {totalAmount.toLocaleString("th-TH", {
                minimumFractionDigits: 2,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Shared Benefit Budget Summary (Synced with Manager) */}
      <FinanceBudgetOverview fiscalYear="2569" />

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs p-4 sm:p-5 space-y-4">
        {/* Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 sm:gap-4">
          <SearchInput
            value={searchQuery}
            onChange={(val) => {
              setSearchQuery(val);
              setMobilePage(1);
            }}
            placeholder="ค้นหารหัสพนักงาน / ชื่อ / สวัสดิการ / รหัสคำขอ"
            ariaLabel="ค้นหารหัสพนักงาน ชื่อ สวัสดิการ หรือรหัสคำขอ"
            className="w-full lg:w-80 xl:w-96"
          />

          <div className="flex flex-wrap items-center gap-2">
            {/* Source Type Filter */}
            <div className="flex bg-gray-100/80 p-1 rounded-xl text-xs font-medium overflow-x-auto max-w-full">
              <button
                onClick={() => {
                  setTypeFilter("all");
                  setMobilePage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                  typeFilter === "all"
                    ? "bg-white text-gray-900 font-semibold shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                ทั้งหมด
              </button>
              <button
                onClick={() => {
                  setTypeFilter("benefit");
                  setMobilePage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                  typeFilter === "benefit"
                    ? "bg-white text-emerald-700 font-semibold shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                สวัสดิการ ({benefitCount})
              </button>
              <button
                onClick={() => {
                  setTypeFilter("general");
                  setMobilePage(1);
                }}
                className={`px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap ${
                  typeFilter === "general"
                    ? "bg-white text-gray-900 font-semibold shadow-xs"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                ทั่วไป ({generalCount})
              </button>
            </div>

            {/* Status Filter (SearchableCheckboxFilter) */}
            <div className="w-full sm:w-48">
              <SearchableCheckboxFilter<FinanceRequestStatus>
                options={FINANCE_STATUS_OPTIONS}
                selectedValues={selectedStatuses}
                onChange={(next) => {
                  setSelectedStatuses(next);
                  setMobilePage(1);
                }}
                placeholder="สถานะทั้งหมด"
                sectionTitle="สถานะคำขอจ่ายเงิน"
                searchPlaceholder="ค้นหาสถานะ..."
                ariaLabel="กรองตามสถานะคำขอจ่ายเงิน"
                placement="bottom end"
              />
            </div>
          </div>
        </div>

        {/* Table (ClaimHistoryTable style + Mobile Card Grid + Pagination) */}
        <div className="min-h-60 lg:min-h-85 rounded-xl border border-gray-200 bg-white overflow-hidden">
          {/* Mobile / Tablet Card Grid + Pagination (< lg) */}
          <div className="lg:hidden">
            {filteredAndSortedRequests.length === 0 ? (
              <div className="py-14 text-center text-sm text-gray-400">
                ไม่พบรายการคำขอจ่ายเงิน
              </div>
            ) : (
              <div className="space-y-4 p-3 sm:p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {mobileRequests.map((req) => {
                    const isSelected = selectedRequestId === req.id;
                    return (
                      <div
                        key={req.id}
                        onClick={() => setSelectedRequestId(req.id)}
                        className={cn(
                          "flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition-all cursor-pointer active:scale-[0.99]",
                          isSelected
                            ? "border-anyprimary-green-700 bg-emerald-50/40 ring-1 ring-anyprimary-green-700/20"
                            : "border-gray-200/80 bg-white hover:border-gray-300"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-semibold text-gray-900">
                              {req.empId}
                            </p>
                            {req.claimId && (
                              <p className="truncate text-[11px] text-gray-400">
                                {req.claimId}
                              </p>
                            )}
                          </div>
                          {req.source === "benefit" ? (
                            <span className="inline-flex max-w-[60%] items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                              <HeartHandshake className="size-3 shrink-0 text-[#105647]" />
                              <span className="truncate">
                                {req.benefitCategory || "สวัสดิการ"}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex shrink-0 items-center rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
                              คำขอทั่วไป
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {req.empName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-gray-500">
                            {req.department || "-"} • {req.dueDate}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
                          <span className="text-sm font-bold text-emerald-800">
                            ฿
                            {req.amount.toLocaleString("th-TH", {
                              minimumFractionDigits: 2,
                            })}
                          </span>
                          <div onClick={(e) => e.stopPropagation()}>
                            <ClaimStatusSelector<FinanceRequestStatus>
                              mode="finance"
                              status={req.status}
                              disabled={req.status !== "approved_fin"}
                              onChange={(nextStatus) =>
                                handleStatusChange(req, nextStatus)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {mobileTotalPages > 1 && (
                  <div className="pt-1 [&_button]:border-gray-200 [&_button]:bg-white [&_button]:text-gray-700 [&_button:hover:not(:disabled)]:bg-gray-100 [&_button:hover:not(:disabled)]:text-black [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40 [&_button[aria-current=page]]:border-anyprimary-green-700 [&_button[aria-current=page]]:bg-anyprimary-green-700 [&_button[aria-current=page]]:text-white">
                    <Pagination
                      currentPage={safeMobilePage}
                      totalPages={mobileTotalPages}
                      onPageChange={setMobilePage}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Table (>= lg) */}
          <div className="hidden lg:block">
          <TableRoot
            fullBleed
            className="w-full min-w-230 table-fixed border-0"
          >
            <TableHeader className="bg-anyprimary-green-700 text-white [&_th]:border-none [&_th]:text-sm [&_th]:font-medium [&_th]:text-white [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl">
              <TableRow>
                <TableHead className="w-[12%] px-4 text-left whitespace-nowrap">
                  <SortableHeader
                    label="รหัสพนักงาน"
                    sortKey="empId"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="left"
                  />
                </TableHead>
                <TableHead className="w-[16%] px-4 text-left whitespace-nowrap">
                  <SortableHeader
                    label="ชื่อพนักงาน"
                    sortKey="empName"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="left"
                  />
                </TableHead>
                <TableHead className="w-[18%] px-4 text-left whitespace-nowrap">
                  <SortableHeader
                    label="ประเภทรายการ"
                    sortKey="type"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="left"
                  />
                </TableHead>
                <TableHead className="w-[13%] px-4 text-left whitespace-nowrap">
                  <SortableHeader
                    label="แผนก"
                    sortKey="department"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="left"
                  />
                </TableHead>
                <TableHead className="w-[12%] px-4 text-right whitespace-nowrap">
                  <SortableHeader
                    label="จำนวนเงิน"
                    sortKey="amount"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="right"
                  />
                </TableHead>
                <TableHead className="w-[15%] px-4 text-center whitespace-nowrap">
                  <SortableHeader
                    label="สถานะ"
                    sortKey="status"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="center"
                  />
                </TableHead>
                <TableHead className="w-[14%] px-4 text-right whitespace-nowrap">
                  <SortableHeader
                    label="กำหนดจ่าย / รอบตัด"
                    sortKey="dueDate"
                    activeSort={sortState}
                    onToggle={handleToggleSort}
                    align="right"
                  />
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredAndSortedRequests.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-16 text-center text-sm text-gray-400"
                  >
                    ไม่พบรายการคำขอจ่ายเงิน
                  </TableCell>
                </TableRow>
              ) : (
                filteredAndSortedRequests.map((req) => {
                  const isSelected = selectedRequestId === req.id;
                  return (
                    <TableRow
                      key={req.id}
                      onClick={() => setSelectedRequestId(req.id)}
                      className={cn(
                        "cursor-pointer border-b border-gray-100 last:border-b-0 [&>td]:border-gray-100 not-last:*:border-0 transition-colors",
                        isSelected ? "bg-emerald-50/40" : "hover:bg-gray-50/70"
                      )}
                    >
                      <TableCell className="px-4 text-left whitespace-nowrap">
                        <div className="truncate font-mono text-sm font-semibold text-gray-900">
                          {req.empId}
                        </div>
                        {req.claimId && (
                          <div className="truncate text-[11px] font-normal text-gray-400">
                            {req.claimId}
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="truncate px-4 text-left text-sm font-medium text-gray-900">
                        {req.empName}
                      </TableCell>
                      <TableCell className="px-4 text-left">
                        {req.source === "benefit" ? (
                          <span className="inline-flex max-w-full items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                            <HeartHandshake className="size-3 shrink-0 text-[#105647]" />
                            <span className="truncate">
                              {req.benefitCategory || "สวัสดิการ"}
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
                            คำขอทั่วไป
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="truncate px-4 text-left text-sm font-normal text-gray-600">
                        {req.department || "-"}
                      </TableCell>
                      <TableCell className="px-4 text-right text-sm font-semibold whitespace-nowrap text-zinc-900">
                        ฿
                        {req.amount.toLocaleString("th-TH", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                      <TableCell className="px-4 text-center whitespace-nowrap">
                        <ClaimStatusSelector<FinanceRequestStatus>
                          mode="finance"
                          status={req.status}
                          disabled={req.status !== "approved_fin"}
                          onChange={(nextStatus) =>
                            handleStatusChange(req, nextStatus)
                          }
                        />
                      </TableCell>
                      <TableCell className="truncate px-4 text-right text-sm font-normal whitespace-nowrap text-gray-500">
                        {req.dueDate}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </TableRoot>
          </div>
        </div>
      </div>

      {/* Tailgrids Overlay Modal for ClaimDetailDrawer */}
      <Backdrop
        isOpen={Boolean(selectedDrawerData)}
        onOpenChange={(open) => {
          if (!open) setSelectedRequestId(null);
        }}
        className="flex items-end sm:items-center justify-center p-0 sm:p-4"
      >
        <Modal className="w-full max-w-xl max-h-[90dvh] overflow-y-auto outline-none">
          <Dialog
            aria-label="ข้อมูลผู้เบิก"
            className="outline-none"
          >
            {selectedDrawerData && (
              <ClaimDetailDrawer
                key={selectedRequest?.id}
                claim={selectedDrawerData.claim}
                mode="finance"
                bankName={selectedDrawerData.bank.bankName}
                bankAccount={selectedDrawerData.bank.bankAccount}
                onClose={() => setSelectedRequestId(null)}
                onApprove={handleDrawerApprove}
                onReject={handleDrawerReject}
              />
            )}
          </Dialog>
        </Modal>
      </Backdrop>

      {/* Modal Add Request */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 border border-gray-100">
            <div className="flex justify-between items-center pb-2 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-base text-gray-900">
                  เพิ่มคำขอจ่ายเงินพนักงาน
                </h3>
                <p className="text-xs text-gray-400">
                  บันทึกคำขอจ่ายเงินหรือเบี้ยเลี้ยง
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddRequest} className="space-y-3.5">
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  รหัสพนักงาน <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formData.empId}
                  onChange={(e) =>
                    setFormData({ ...formData, empId: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-700 outline-none"
                  placeholder="เช่น CS-001 หรือ P1008"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  ชื่อ-นามสกุล พนักงาน <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  value={formData.empName}
                  onChange={(e) =>
                    setFormData({ ...formData, empName: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-700 outline-none"
                  placeholder="เช่น นาย สมชาย ใจกล้า"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  แผนกสังกัด
                </label>
                <select
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-700 outline-none bg-white cursor-pointer"
                >
                  <option value="ฝ่ายบริการลูกค้า">ฝ่ายบริการลูกค้า</option>
                  <option value="ฝ่ายขาย">ฝ่ายขาย</option>
                  <option value="ฝ่ายการเงินและบัญชี">
                    ฝ่ายการเงินและบัญชี
                  </option>
                  <option value="ฝ่ายทรัพยากรบุคคล">ฝ่ายทรัพยากรบุคคล</option>
                  <option value="ฝ่ายเทคโนโลยีสารสนเทศ">
                    ฝ่ายเทคโนโลยีสารสนเทศ
                  </option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">
                  จำนวนเงินเบิกจ่าย (บาท){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="number"
                  step="any"
                  min="0"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({ ...formData, amount: e.target.value })
                  }
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-emerald-700 outline-none"
                  placeholder="25000"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-medium cursor-pointer hover:bg-gray-50 text-gray-700 transition"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#105647] text-white rounded-xl text-xs font-semibold cursor-pointer hover:bg-[#0c4337] transition shadow-xs"
                >
                  บันทึกคำขอ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}
