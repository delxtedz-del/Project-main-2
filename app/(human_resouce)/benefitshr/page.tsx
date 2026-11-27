"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { checkLogin } from "@/utils/login";
import {
  X,
  AlertTriangle,
  AlertCircle,
  FileText,
  Coins,
  Pencil,
  Plus,
  Calendar,
  ChevronDown,
  HeartHandshake,
} from "lucide-react";
import { Clock } from "@/components/Clock";
import { NotificationBell } from "@/components/notification-bell";
import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { ClaimDetailDrawer } from "@/components/claim/ClaimDetailDrawer";
import {
  ClaimHistoryFilter,
  ClaimHistoryFilterValues,
} from "@/components/claim/ClaimHistoryFilter";
import { ClaimHistoryTable } from "@/components/claim/ClaimHistoryTable";
import {
  ClaimSortState,
  DEFAULT_CLAIM_SORT,
  isoToThaiSlashDate,
  matchesClaimSearch,
  sortClaims,
} from "@/components/claim/claimHistoryUtils";
import { Pagination } from "@/components/tailgrids/core/pagination";
import {
  benefitsData,
  Benefits,
  initialBenefitPolicies,
  BenefitPolicyConfig,
} from "@/data/benefit";

const CLAIMS_STORAGE_KEY = "edbms-benefits";
const POLICIES_STORAGE_KEY = "edbms-benefit-policies";

type ActiveTab = "review" | "edit_benefits" | "all_records";

export default function BenefitsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("review");

  useEffect(() => checkLogin(router, "/benefitshr"), [router]);
  const [hydrated, setHydrated] = useState(false);

  // ข้อมูลคำขอเบิกสวัสดิการ
  const [claims, setClaims] = useState<Benefits[]>(benefitsData as Benefits[]);

  // ข้อมูลการตั้งค่าสวัสดิการ (การ์ดเปิด/ปิดใช้งาน)
  const [policies, setPolicies] = useState<BenefitPolicyConfig[]>(
    initialBenefitPolicies
  );

  // Load from localStorage safely
  useEffect(() => {
    try {
      const savedClaims = localStorage.getItem(CLAIMS_STORAGE_KEY);
      if (savedClaims) {
        const parsed = JSON.parse(savedClaims);
        window.requestAnimationFrame(() => {
          setClaims(parsed);
        });
      }
      const savedPolicies = localStorage.getItem(POLICIES_STORAGE_KEY);
      if (savedPolicies) {
        const parsed = JSON.parse(savedPolicies);
        window.requestAnimationFrame(() => {
          setPolicies(parsed);
        });
      }
    } catch {
      /* ignore */
    }
    window.requestAnimationFrame(() => {
      setHydrated(true);
    });
  }, []);

  // Sync claims to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
    } catch {
      /* ignore */
    }
  }, [claims, hydrated]);

  // Sync policies to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(POLICIES_STORAGE_KEY, JSON.stringify(policies));
    } catch {
      /* ignore */
    }
  }, [policies, hydrated]);

  // --- FILTERS & SEARCH STATES ---
  const [filters, setFilters] = useState<ClaimHistoryFilterValues>({
    searchQuery: "",
    selectedDate: "",
    selectedCategories: [],
    selectedStatuses: [],
  });
  const [sortState, setSortState] = useState<ClaimSortState>(DEFAULT_CLAIM_SORT);
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  // Selected claim for detail drawer ("ข้อมูลผู้เบิก")
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

  // Toast Queue
  const [toastQueue, setToastQueue] = useState<ClaimToastItem[]>([]);

  const enqueueToast = useCallback((item: Omit<ClaimToastItem, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToastQueue((prev) => [...prev, { ...item, id }]);
  }, []);

  const handleDequeueToast = useCallback((id: string) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const selectedClaim = useMemo(() => {
    if (!selectedClaimId) return null;
    return claims.find((c) => c.claimId === selectedClaimId) || null;
  }, [claims, selectedClaimId]);

  // --- MODAL & POPUP STATES ---
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] =
    useState<BenefitPolicyConfig | null>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);

  // Form states for Benefit Policy Modal
  const defaultPolicyForm: BenefitPolicyConfig = {
    id: "",
    code: "",
    name: "",
    category: "ค่ารักษาพยาบาล",
    subtitle: "",
    maxPerTimeText: "สูงสุด ครั้งละ 10,000 บาท",
    limitPerTime: "10,000 บาท",
    eligibleGroup: "พนักงานทุกคน",
    requiredDocs: "ใบรับรองแพทย์, ใบเสร็จรับเงิน",
    claimAs: "ตนเอง",
    formType: "ฟอร์มทั่วไป",
    duration: "permanent",
    startDate: "",
    endDate: "",
    description: "",
    quotaType: "ต่อครั้ง",
    maxPerTimeAmount: "10,000 บาท",
    maxTimesPerYear: "30 ครั้ง",
    maxPerYearAmount: "30,000 บาท",
    active: true,
  };

  const [policyForm, setPolicyForm] =
    useState<BenefitPolicyConfig>(defaultPolicyForm);

  // Popups: Save confirmation, Delete confirmation, Unsaved changes confirmation
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [deleteConfirmInput, setDeleteConfirmInput] = useState("");

  // Open modal for new policy
  const handleOpenAddPolicy = () => {
    const nextNum = policies.length + 1;
    const nextCode = `AID-${String(nextNum).padStart(2, "0")}`;
    setEditingPolicy(null);
    setPolicyForm({
      ...defaultPolicyForm,
      id: nextCode,
      code: nextCode,
    });
    setIsFormDirty(false);
    setIsPolicyModalOpen(true);
  };

  // Open modal for editing existing policy
  const handleOpenEditPolicy = (policy: BenefitPolicyConfig) => {
    setEditingPolicy(policy);
    setPolicyForm({ ...policy });
    setIsFormDirty(false);
    setIsPolicyModalOpen(true);
  };

  // Close modal with check for dirty form
  const handleRequestClosePolicyModal = () => {
    if (isFormDirty) {
      setShowUnsavedConfirm(true);
    } else {
      setIsPolicyModalOpen(false);
      setEditingPolicy(null);
    }
  };

  // Toggle active status directly on policy card
  const handleTogglePolicyActive = (policyId: string) => {
    setPolicies((prev) =>
      prev.map((p) => (p.id === policyId ? { ...p, active: !p.active } : p))
    );
  };

  // Save Policy confirmed
  const handleConfirmSavePolicy = () => {
    if (editingPolicy) {
      // Update
      setPolicies((prev) =>
        prev.map((p) => (p.id === editingPolicy.id ? { ...policyForm } : p))
      );
    } else {
      // Create
      setPolicies((prev) => [...prev, { ...policyForm }]);
    }
    setShowSaveConfirm(false);
    setIsPolicyModalOpen(false);
    setEditingPolicy(null);
    setIsFormDirty(false);
  };

  // Delete Policy confirmed
  const handleConfirmDeletePolicy = () => {
    if (editingPolicy) {
      setPolicies((prev) => prev.filter((p) => p.id !== editingPolicy.id));
    }
    setShowDeleteConfirm(false);
    setIsPolicyModalOpen(false);
    setEditingPolicy(null);
    setDeleteConfirmInput("");
    setIsFormDirty(false);
  };

  // Handle Approve / Reject Claim in Drawer
  const handleApproveClaim = (claimId: string) => {
    const previousClaim = claims.find((c) => c.claimId === claimId);
    if (!previousClaim) return;

    const actionAt = new Date().toISOString();
    setClaims((prev) =>
      prev.map((c) =>
        c.claimId === claimId
          ? {
              ...c,
              status: "approved",
              statusNote: "อนุมัติโดย HR เรียบร้อย",
              approver: "นาย ปฏิพัทธ์ สร้างตั้น",
              approvedAmount: c.amountRequested,
              details: { ...c.details, actionAt },
            }
          : c
      )
    );
    setSelectedClaimId(null);

    enqueueToast({
      message: "อนุมัติรายการเรียบร้อยแล้ว",
      undoLabel: "เลิกทำ",
      duration: 5000,
      onUndo: () => {
        setClaims((prev) =>
          prev.map((c) => (c.claimId === claimId ? previousClaim : c))
        );
      },
    });
  };

  const handleConfirmRejectClaim = (claimId: string, reasonNote: string) => {
    const actionAt = new Date().toISOString();
    setClaims((prev) =>
      prev.map((c) =>
        c.claimId === claimId
          ? {
              ...c,
              status: "rejected",
              statusNote: reasonNote,
              approver: "นาย ปฏิพัทธ์ สร้างตั้น",
              details: { ...c.details, actionAt },
            }
          : c
      )
    );
    setSelectedClaimId(null);

    enqueueToast({
      message: "ปฏิเสธรายการเรียบร้อยแล้ว",
      duration: 5000,
    });
  };

  // Filtered & Sorted Claims for Review Tab & All Records Tab
  const filteredClaims = useMemo(() => {
    const targetThaiDate = filters.selectedDate
      ? isoToThaiSlashDate(filters.selectedDate)
      : "";

    const filtered = claims.filter((claim) => {
      if (activeTab === "review") {
        if (claim.status !== "pending_hr") return false;
      } else if (activeTab === "all_records") {
        if (
          filters.selectedStatuses.length > 0 &&
          !filters.selectedStatuses.includes(claim.status)
        ) {
          return false;
        }
      }

      if (!matchesClaimSearch(claim, filters.searchQuery)) {
        return false;
      }

      if (
        targetThaiDate &&
        claim.requestDate !== targetThaiDate &&
        claim.cutoffdate !== targetThaiDate
      ) {
        return false;
      }

      if (
        filters.selectedCategories.length > 0 &&
        !filters.selectedCategories.includes(claim.benefitCategory)
      ) {
        return false;
      }

      return true;
    });

    return sortClaims(filtered, sortState);
  }, [claims, activeTab, filters, sortState]);

  // Unique categories for filter dropdown
  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    claims.forEach((c) => {
      if (c.benefitCategory) set.add(c.benefitCategory);
    });
    return Array.from(set);
  }, [claims]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredClaims.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedClaims = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredClaims.slice(startIndex, startIndex + pageSize);
  }, [filteredClaims, safeCurrentPage, pageSize]);

  // Active & Inactive policies
  const activePolicies = useMemo(
    () => policies.filter((p) => p.active),
    [policies]
  );
  const inactivePolicies = useMemo(
    () => policies.filter((p) => !p.active),
    [policies]
  );

  return (
    <div className="w-full p-8 md:p-10 max-w-[1440px] mx-auto min-h-screen">
      {/* ===== ส่วนหัว: ให้เท่ากันและสอดคล้องกับหน้าพนักงาน ===== */}
      <div className="w-full flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 h-9">
            <h1 className="text-2xl font-medium leading-9 tracking-[0.031em] text-[#0b1e1b]">
              จัดการสวัสดิการ
            </h1>
            <HeartHandshake className="size-4 text-zinc-900" />
          </div>
          <p className="text-base font-thin tracking-tight text-[#0b1e1b] mt-0.5">
            รายชื่อทุกคนในระบบ ({claims.length} คน) - ค้นหาได้จากชื่อ ตำแหน่ง รหัสพนักงาน หรืออีเมล
          </p>
        </div>

        {/* วันที่ และ กระดิ่งแจ้งเตือน */}
        <div className="flex items-center gap-3 h-9 self-end sm:self-auto text-[#0b1e1b]">
          <Clock className="text-base font-medium leading-9 tracking-wide text-zinc-900 flex items-center" />
          <NotificationBell />
        </div>
      </div>

      {/* แถบสลับแท็บกลาง: ตรวจสอบ | แก้ไขสวัสดิการ | รายการทั้งหมด (ขนาดเท่ากันทุกแท็บและจัดกึ่งกลางด้วย Grid) */}
      <div className="flex justify-center mb-8">
        <div className="w-[520px] max-w-full grid grid-cols-3 p-1.5 bg-white rounded-full shadow-[0_4px_24px_rgba(0,0,0,0.06)] border border-zinc-100/90 gap-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("review");
              setSelectedClaimId(null);
            }}
            className={`w-full h-11 flex items-center justify-center text-center rounded-full text-sm font-medium transition-colors cursor-pointer select-none ${
              activeTab === "review"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
          >
            ตรวจสอบ
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("edit_benefits");
              setSelectedClaimId(null);
            }}
            className={`w-full h-11 flex items-center justify-center text-center rounded-full text-sm font-medium transition-colors cursor-pointer select-none ${
              activeTab === "edit_benefits"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
          >
            แก้ไขสวัสดิการ
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("all_records");
              setSelectedClaimId(null);
            }}
            className={`w-full h-11 flex items-center justify-center text-center rounded-full text-sm font-medium transition-colors cursor-pointer select-none ${
              activeTab === "all_records"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
            }`}
          >
            รายการทั้งหมด
          </button>
        </div>
      </div>

      {/* ===== VIEW 1 & VIEW 3: ตรวจสอบ / รายการทั้งหมด (Claims Table) ===== */}
      {(activeTab === "review" || activeTab === "all_records") && (
        <div>
          {/* Page Title */}
          <h2 className="text-2xl font-bold text-zinc-900 mb-6">
            {activeTab === "review" ? "ข้อมูลการยื่นสวัสดิการ" : "ประวัติการยื่น"}
          </h2>

          {/* Filter Bar & Page Size */}
          <div className="mb-5">
            <ClaimHistoryFilter
              filters={filters}
              onFiltersChange={(next) => {
                setFilters(next);
                setCurrentPage(1);
              }}
              pageSize={pageSize}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setCurrentPage(1);
              }}
              shownCount={paginatedClaims.length}
              totalCount={filteredClaims.length}
              categories={uniqueCategories}
              showStatusFilter={activeTab === "all_records"}
            />
          </div>

          {/* Layout: Table on left, Drawer on right if open */}
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Table (ไม่มีพื้นหลังกรอบนอก) */}
            <div
              className={`flex flex-col gap-5 transition-all duration-300 w-full ${
                selectedClaim ? "lg:w-[60%]" : "w-full"
              }`}
            >
              <ClaimHistoryTable
                claims={paginatedClaims}
                variant="hr"
                hrLastColumn={
                  activeTab === "all_records" ? "reviewedDate" : "manage"
                }
                compact={Boolean(selectedClaim)}
                noScroll
                emptyMessage="ไม่พบข้อมูลรายการสวัสดิการ"
                selectedClaimId={selectedClaimId}
                sort={sortState}
                onSortChange={(next) => {
                  setSortState(next);
                  setCurrentPage(1);
                }}
                onRowClick={(claim) => setSelectedClaimId(claim.claimId)}
              />

              {totalPages > 1 && (
                <div className="pt-1 [&_button]:border-gray-200 [&_button]:bg-white [&_button]:text-gray-700 [&_button:hover:not(:disabled)]:bg-gray-100 [&_button:hover:not(:disabled)]:text-black [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-40 [&_button[aria-current=page]]:border-anyprimary-green-700 [&_button[aria-current=page]]:bg-anyprimary-green-700 [&_button[aria-current=page]]:text-white [&_button[aria-current=page]:hover]:bg-anyprimary-green-700 [&_button[aria-current=page]:hover]:text-white">
                  <Pagination
                    currentPage={safeCurrentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                </div>
              )}
            </div>

            {/* Drawer: ข้อมูลผู้เบิก */}
            {selectedClaim && (
              <div className="w-full lg:w-[40%]">
                <ClaimDetailDrawer
                  key={selectedClaim.claimId}
                  claim={selectedClaim}
                  mode="hr"
                  onClose={() => setSelectedClaimId(null)}
                  onApprove={handleApproveClaim}
                  onReject={handleConfirmRejectClaim}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== VIEW 2: แก้ไขสวัสดิการ (Benefit Policies Management) ===== */}
      {activeTab === "edit_benefits" && (
        <div>
          {/* Header row with "+ เพิ่มสวัสดิการใหม่" */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-900">
              รายการสวัสดิการ
            </h2>
            <button
              type="button"
              onClick={handleOpenAddPolicy}
              className="inline-flex items-center gap-2 bg-[#0a4d3c] hover:bg-[#07362a] text-white text-sm font-medium px-5 py-2.5 rounded-full transition-all shadow-sm cursor-pointer"
            >
              <Plus className="size-4" /> เพิ่มสวัสดิการใหม่
            </button>
          </div>

          {/* Section: เปิดใช้งาน */}
          <div className="mb-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-[1px] flex-1 bg-zinc-200/80"></div>
              <span className="text-sm font-medium text-zinc-500">
                เปิดใช้งาน
              </span>
              <div className="h-[1px] flex-1 bg-zinc-200/80"></div>
            </div>

            {/* Cards Grid: 2 columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activePolicies.map((policy) => (
                <div
                  key={policy.id}
                  className="bg-white rounded-3xl p-6 border border-zinc-200/90 shadow-[0_2px_12px_rgba(0,0,0,0.02)] flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Code & Limit Text */}
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2 font-medium">
                      <span>{policy.code}</span>
                      <span>{policy.maxPerTimeText}</span>
                    </div>

                    {/* Benefit Name & Subtitle */}
                    <h3 className="text-base font-bold text-zinc-900 leading-snug">
                      {policy.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1 mb-5">
                      {policy.subtitle || "เบิกได้ไม่เกิน 1,000 บ./ครั้ง"}
                    </p>

                    {/* Info rows */}
                    <div className="space-y-2 text-xs border-t border-zinc-100 pt-4 mb-6">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">ลิมิตต่อครั้ง :</span>
                        <span className="text-zinc-700 font-medium">
                          {policy.limitPerTime || "10,000 บาท"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">กลุ่มผู้ใช้สิทธิ์ :</span>
                        <span className="text-zinc-700">
                          {policy.eligibleGroup || "พนักงานทุกคน"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">เอกสารจำเป็น :</span>
                        <span className="text-zinc-700">
                          {policy.requiredDocs || "ใบรับรองแพทย์, ใบเสร็จรับเงิน"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Card Footer: Toggle Switch & Edit button */}
                  <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-700 font-medium">
                        เปิดใช้งาน
                      </span>
                      {/* Toggle Switch */}
                      <button
                        type="button"
                        onClick={() => handleTogglePolicyActive(policy.id)}
                        className="w-10 h-5 bg-emerald-500 rounded-full relative p-0.5 transition-colors cursor-pointer"
                      >
                        <div className="size-4 bg-white rounded-full shadow-sm transform translate-x-5 transition-transform" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEditPolicy(policy)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 text-xs text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer"
                    >
                      <Pencil className="size-3 text-zinc-500" /> แก้ไข
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section: ปิดใช้งาน */}
          <div className="mb-10">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-[1px] flex-1 bg-zinc-200/80"></div>
              <span className="text-sm font-medium text-zinc-400">
                ปิดใช้งาน
              </span>
              <div className="h-[1px] flex-1 bg-zinc-200/80"></div>
            </div>

            {/* Cards Grid for Inactive */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {inactivePolicies.map((policy) => (
                <div
                  key={policy.id}
                  className="bg-white/70 rounded-3xl p-6 border border-zinc-200/70 shadow-2xs flex flex-col justify-between opacity-85"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-zinc-400 mb-2 font-medium">
                      <span>{policy.code}</span>
                      <span>{policy.maxPerTimeText}</span>
                    </div>

                    <h3 className="text-base font-bold text-zinc-700 leading-snug">
                      {policy.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-1 mb-5">
                      {policy.subtitle || "เบิกได้ไม่เกิน 1,000 บ./ครั้ง"}
                    </p>

                    <div className="space-y-2 text-xs border-t border-zinc-100 pt-4 mb-6">
                      <div className="flex justify-between">
                        <span className="text-zinc-400">ลิมิตต่อครั้ง :</span>
                        <span className="text-zinc-600 font-medium">
                          {policy.limitPerTime || "10,000 บาท"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">กลุ่มผู้ใช้สิทธิ์ :</span>
                        <span className="text-zinc-600">
                          {policy.eligibleGroup || "พนักงานทุกคน"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400">เอกสารจำเป็น :</span>
                        <span className="text-zinc-600">
                          {policy.requiredDocs || "ใบรับรองแพทย์, ใบเสร็จรับเงิน"}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-zinc-400 font-medium">
                        ปิดใช้งาน
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTogglePolicyActive(policy.id)}
                        className="w-10 h-5 bg-zinc-300 rounded-full relative p-0.5 transition-colors cursor-pointer"
                      >
                        <div className="size-4 bg-white rounded-full shadow-sm transform translate-x-0 transition-transform" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenEditPolicy(policy)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 text-xs text-zinc-600 hover:bg-zinc-50 transition-colors cursor-pointer"
                    >
                      <Pencil className="size-3 text-zinc-400" /> แก้ไข
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Button "+ เพิ่มกล่อง" */}
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={handleOpenAddPolicy}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl border border-dashed border-zinc-300 text-zinc-600 hover:text-zinc-900 hover:border-zinc-400 text-sm font-medium transition-colors cursor-pointer"
              >
                <Plus className="size-4" /> เพิ่มกล่อง
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== MODAL: ข้อมูลสวัสดิการ (Add/Edit Benefit Modal) ===== */}
      {isPolicyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto p-8 shadow-2xl relative">
            {/* Close Button ✕ */}
            <button
              type="button"
              onClick={handleRequestClosePolicyModal}
              className="absolute right-6 top-6 text-zinc-400 hover:text-zinc-600 p-1.5 rounded-full transition-colors cursor-pointer"
            >
              <X className="size-5" />
            </button>

            {/* Section 1 Header */}
            <div className="flex items-center gap-2 mb-6">
              <h3 className="text-xl font-bold text-zinc-900">
                ข้อมูลสวัสดิการ
              </h3>
              <FileText className="size-5 text-zinc-600" />
            </div>

            {/* Form Fields Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
              {/* ชื่อสวัสดิการ * */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  ชื่อสวัสดิการ *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={policyForm.name}
                    onChange={(e) => {
                      setPolicyForm({ ...policyForm, name: e.target.value });
                      setIsFormDirty(true);
                    }}
                    placeholder="[ กรุณาระบุ ]"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              {/* ประเภทสวัสดิการ * */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  ประเภทสวัสดิการ *
                </label>
                <div className="relative">
                  <select
                    value={policyForm.category}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        category: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    className="w-full appearance-none bg-white border border-zinc-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    <option value="ค่ารักษาพยาบาล">ค่ารักษาพยาบาล</option>
                    <option value="เงินช่วยเหลือ">เงินช่วยเหลือ</option>
                    <option value="ทุนการศึกษา">ทุนการศึกษา</option>
                    <option value="นันทนาการ">นันทนาการ</option>
                    <option value="สวัสดิการทำงาน">สวัสดิการทำงาน</option>
                  </select>
                  <ChevronDown className="size-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* รหัสสวัสดิการ * */}
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  รหัสสวัสดิการ *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={policyForm.code}
                    onChange={(e) => {
                      setPolicyForm({ ...policyForm, code: e.target.value });
                      setIsFormDirty(true);
                    }}
                    placeholder="[ กรุณาระบุ ]"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400"
                  />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 leading-tight">
                  หากมีอยู่แล้วจะเติมให้อัตโนมัติ หากไม่มีประเภทสวัสดิการมาก่อนต้องระบุ
                </p>
              </div>
            </div>

            {/* Row 2: กลุ่มที่มีสิทธิ์ & รูปแบบฟอร์ม */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  กลุ่มที่มีสิทธิ์ *
                </label>
                <div className="relative">
                  <select
                    value={policyForm.eligibleGroup}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        eligibleGroup: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    className="w-full appearance-none bg-white border border-zinc-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    <option value="พนักงานทุกคน">พนักงานทุกคน</option>
                    <option value="พนักงานประจำ">พนักงานประจำ</option>
                    <option value="พนักงานทดลองงาน">พนักงานทดลองงาน</option>
                  </select>
                  <ChevronDown className="size-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  รูปแบบฟอร์ม *
                </label>
                <div className="relative">
                  <select
                    value={policyForm.formType}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        formType: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    className="w-full appearance-none bg-white border border-zinc-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    <option value="ฟอร์มทั่วไป">ฟอร์มทั่วไป</option>
                    <option value="ฟอร์มค่ารักษาพยาบาล">
                      ฟอร์มค่ารักษาพยาบาล
                    </option>
                    <option value="ฟอร์มการศึกษา">ฟอร์มการศึกษา</option>
                  </select>
                  <ChevronDown className="size-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 3: เอกสารที่ต้องใช้ & เบิกในฐานะ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  เอกสารที่ต้องใช้ *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={policyForm.requiredDocs}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        requiredDocs: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    placeholder="[ กรุณาเลือก หรือระบุ ]"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  เบิกในฐานะ *
                </label>
                <div className="relative">
                  <select
                    value={policyForm.claimAs}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        claimAs: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    className="w-full appearance-none bg-white border border-zinc-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    <option value="ตนเอง">ตนเอง</option>
                    <option value="ครอบครัว">ครอบครัว</option>
                    <option value="ตนเองและครอบครัว">
                      ตนเองและครอบครัว
                    </option>
                  </select>
                  <ChevronDown className="size-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Row 4: ระยะเวลาสวัสดิการ & คำอธิบาย */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-2">
                  ระยะเวลาสวัสดิการ *
                </label>
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700">
                      <input
                        type="radio"
                        checked={policyForm.duration === "range"}
                        onChange={() => {
                          setPolicyForm({
                            ...policyForm,
                            duration: "range",
                          });
                          setIsFormDirty(true);
                        }}
                        className="accent-emerald-700"
                      />
                      <span>ช่วงเวลา</span>
                    </label>

                    {/* Date Inputs */}
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          placeholder="dd / mm / yy"
                          value={policyForm.startDate || ""}
                          onChange={(e) => {
                            setPolicyForm({
                              ...policyForm,
                              startDate: e.target.value,
                            });
                            setIsFormDirty(true);
                          }}
                          className="w-28 border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-700 outline-none"
                        />
                        <Calendar className="size-3 text-zinc-400 absolute right-2 pointer-events-none" />
                      </div>
                      <span>-</span>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          placeholder="dd / mm / yy"
                          value={policyForm.endDate || ""}
                          onChange={(e) => {
                            setPolicyForm({
                              ...policyForm,
                              endDate: e.target.value,
                            });
                            setIsFormDirty(true);
                          }}
                          className="w-28 border border-zinc-200 rounded-lg px-2.5 py-1 text-xs text-zinc-700 outline-none"
                        />
                        <Calendar className="size-3 text-zinc-400 absolute right-2 pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer text-xs text-zinc-700">
                    <input
                      type="radio"
                      checked={policyForm.duration === "permanent"}
                      onChange={() => {
                        setPolicyForm({
                          ...policyForm,
                          duration: "permanent",
                        });
                        setIsFormDirty(true);
                      }}
                      className="accent-emerald-700"
                    />
                    <span>ถาวร</span>
                  </label>
                </div>
                <p className="text-[10px] text-zinc-400 mt-1.5">
                  การเลือกจะส่งผลต่อเวลาการเปิดใช้งานสวัสดิการ
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  คำอธิบาย *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={policyForm.description || ""}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        description: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    placeholder="[ กรุณาระบุ ]"
                    className="w-full bg-white border border-zinc-200 rounded-xl px-3.5 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: วงเงินสวัสดิการ */}
            <div className="pt-6 border-t border-zinc-100 mb-8">
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-xl font-bold text-zinc-900">
                  วงเงินสวัสดิการ
                </h3>
                <Coins className="size-5 text-zinc-600" />
              </div>

              {/* รูปแบบการตัดสิทธิ์ * */}
              <div className="max-w-md mb-6">
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  รูปแบบการตัดสิทธิ์ *
                </label>
                <div className="relative">
                  <select
                    value={policyForm.quotaType || "ต่อครั้ง"}
                    onChange={(e) => {
                      setPolicyForm({
                        ...policyForm,
                        quotaType: e.target.value,
                      });
                      setIsFormDirty(true);
                    }}
                    className="w-full appearance-none bg-white border border-zinc-200 rounded-xl pl-3.5 pr-8 py-2.5 text-xs text-zinc-800 outline-none focus:border-zinc-400 cursor-pointer"
                  >
                    <option value="ต่อครั้ง">ต่อครั้ง</option>
                    <option value="ต่อปี">ต่อปี</option>
                    <option value="ตลอดอายุงาน">ตลอดอายุงาน</option>
                  </select>
                  <ChevronDown className="size-3.5 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* เงื่อนไขวงเงิน */}
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-semibold text-zinc-800">
                    เงื่อนไขวงเงิน
                  </span>
                  <button
                    type="button"
                    onClick={() => {}}
                    className="px-2.5 py-1 bg-zinc-600 hover:bg-zinc-700 text-white text-[11px] font-medium rounded-md transition-colors cursor-pointer"
                  >
                    + เพิ่มเงื่อนไข
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] text-zinc-600 mb-1">
                      1. วงเงินสูงสุดต่อครั้ง *
                    </label>
                    <input
                      type="text"
                      value={policyForm.maxPerTimeAmount || ""}
                      onChange={(e) => {
                        setPolicyForm({
                          ...policyForm,
                          maxPerTimeAmount: e.target.value,
                          limitPerTime: e.target.value,
                        });
                        setIsFormDirty(true);
                      }}
                      placeholder="[ กรุณาระบุ ]"
                      className="w-full border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-600 mb-1">
                      จำนวนสูงสุดต่อปี
                    </label>
                    <input
                      type="text"
                      value={policyForm.maxTimesPerYear || ""}
                      onChange={(e) => {
                        setPolicyForm({
                          ...policyForm,
                          maxTimesPerYear: e.target.value,
                        });
                        setIsFormDirty(true);
                      }}
                      placeholder="[ กรุณาระบุ ]"
                      className="w-full border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-zinc-600 mb-1">
                      วงเงินสูงสุดต่อปี
                    </label>
                    <input
                      type="text"
                      value={policyForm.maxPerYearAmount || ""}
                      onChange={(e) => {
                        setPolicyForm({
                          ...policyForm,
                          maxPerYearAmount: e.target.value,
                        });
                        setIsFormDirty(true);
                      }}
                      placeholder="[ กรุณาระบุ ]"
                      className="w-full border border-zinc-200 rounded-xl px-3 py-2 text-xs text-zinc-800 outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions Footer */}
            <div className="flex items-center justify-between pt-6 border-t border-zinc-100">
              {editingPolicy ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-medium rounded-xl transition-colors cursor-pointer"
                >
                  ลบสวัสดิการ
                </button>
              ) : (
                <div />
              )}

              <button
                type="button"
                onClick={() => setShowSaveConfirm(true)}
                className="bg-[#0a4d3c] hover:bg-[#07362a] text-white text-xs font-medium px-6 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                {editingPolicy ? "ยืนยันการแก้ไข" : "บันทึกข้อมูล"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== POPUP 1: ยืนยันการบันทึกข้อมูล ===== */}
      {showSaveConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-zinc-100">
            <div className="size-16 rounded-full bg-amber-50 text-amber-500 mx-auto flex items-center justify-center mb-4">
              <AlertTriangle className="size-8 stroke-[2]" />
            </div>

            <h4 className="text-lg font-bold text-zinc-900 mb-2">
              ยืนยันการบันทึกข้อมูล
            </h4>
            <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
              คุณต้องการบันทึกข้อมูลนี้ใช่หรือไม่?
              <br />
              โปรดตรวจสอบความถูกต้องก่อนกดยืนยัน
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowSaveConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-xs font-medium transition-colors cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={handleConfirmSavePolicy}
                className="flex-1 py-2.5 rounded-xl bg-[#0a4d3c] hover:bg-[#07362a] text-white text-xs font-medium transition-colors shadow-sm cursor-pointer"
              >
                บันทึก
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== POPUP 2: ยืนยันการลบข้อมูล ===== */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-zinc-100">
            <div className="size-16 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center mb-4">
              <AlertCircle className="size-8 stroke-[2]" />
            </div>

            <h4 className="text-lg font-bold text-zinc-900 mb-2">
              ยืนยันการลบข้อมูล
            </h4>
            <p className="text-xs text-zinc-500 mb-4 leading-relaxed">
              คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?
              <br />
              การกระทำนี้ไม่สามารถยกเลิกได้
            </p>

            <div className="mb-6 text-left">
              <label className="block text-[11px] text-zinc-400 mb-1.5 text-center">
                กรุณาพิมพ์ &quot;ยืนยัน&quot; แล้วกดตกลง
              </label>
              <input
                type="text"
                value={deleteConfirmInput}
                onChange={(e) => setDeleteConfirmInput(e.target.value)}
                placeholder="พิมพ์คำว่า ยืนยัน ที่นี่"
                className="w-full border border-rose-300 rounded-xl px-3 py-2 text-xs text-center text-zinc-900 outline-none focus:border-rose-500"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmInput("");
                }}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-xs font-medium transition-colors cursor-pointer"
              >
                ย้อนกลับ
              </button>
              <button
                type="button"
                disabled={deleteConfirmInput.trim() !== "ยืนยัน"}
                onClick={handleConfirmDeletePolicy}
                className="flex-1 py-2.5 rounded-xl bg-zinc-600 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-medium transition-colors shadow-sm cursor-pointer disabled:cursor-not-allowed"
              >
                ลบข้อมูล
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== POPUP 3: ข้อมูลยังไม่ถูกบันทึก ===== */}
      {showUnsavedConfirm && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/40 backdrop-blur-2xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border border-zinc-100">
            <div className="size-16 rounded-full bg-amber-50 text-amber-500 mx-auto flex items-center justify-center mb-4">
              <AlertTriangle className="size-8 stroke-[2]" />
            </div>

            <h4 className="text-lg font-bold text-zinc-900 mb-2">
              ข้อมูลยังไม่ถูกบันทึก
            </h4>
            <p className="text-xs text-zinc-500 mb-6 leading-relaxed">
              ข้อมูลที่คุณกรอกจะไม่ถูกบันทึก
              <br />
              ต้องการออกจากหน้านี้ใช่หรือไม่?
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowUnsavedConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-zinc-700 hover:bg-zinc-50 text-xs font-medium transition-colors cursor-pointer"
              >
                แก้ไขต่อ
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnsavedConfirm(false);
                  setIsPolicyModalOpen(false);
                  setEditingPolicy(null);
                  setIsFormDirty(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium transition-colors shadow-sm cursor-pointer"
              >
                ออกจากหน้านี้
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ===== TOAST QUEUE (อนุมัติ / ปฏิเสธ) ===== */}
      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}
