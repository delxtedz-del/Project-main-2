"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { checkLogin, getCredential } from "@/utils/login";
import { Plus, HeartHandshake } from "lucide-react";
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
  matchesClaimStatusFilter,
  sortClaims,
} from "@/components/claim/claimHistoryUtils";
import { BenefitPolicyCard } from "@/components/hr/BenefitPolicyCard";
import { BenefitPolicyModal } from "@/components/hr/BenefitPolicyModal";
import { Pagination } from "@/components/tailgrids/core/pagination";
import { BenefitPolicyConfig, PolicyChangeRequest } from "@/data/benefit";
import { getEmployeeNameByCode, isHrHeadEmployee } from "@/data/employees";
import {
  useBenefitClaims,
  useBenefitPolicies,
  usePolicyChangeRequests,
} from "@/hooks/useBenefitsStore";

type ActiveTab = "review" | "edit_benefits" | "all_records";

export default function BenefitsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("review");

  useEffect(() => checkLogin(router, "/benefitshr"), [router]);

  // ใช้ Store กลาง (sync กับ Employee Dashboard, Claim, History, HR Dashboard, Manager และ Finance)
  const { claims, updateClaim } = useBenefitClaims();
  const {
    policies,
    activePolicies,
    inactivePolicies,
    togglePolicyActive,
  } = useBenefitPolicies();
  const {
    pendingPolicyRequests,
    pendingPolicyIds,
    submitRequest: submitPolicyRequest,
  } = usePolicyChangeRequests();

  // อ่านข้อมูลพนักงาน HR ที่ล็อกอินอยู่เพื่อป้องกันการอนุมัติตัวเอง และบันทึกชื่อผู้อนุมัติจริง
  const [currentHrEmpCode, setCurrentHrEmpCode] = useState<string>("");
  const [currentHrName, setCurrentHrName] = useState<string>("ฝ่ายทรัพยากรบุคคล");

  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      const cred = getCredential();
      if (cred?.empCode) {
        setCurrentHrEmpCode(cred.empCode);
        setCurrentHrName(
          getEmployeeNameByCode(cred.empCode) || cred.email || "ฝ่ายทรัพยากรบุคคล"
        );
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // --- FILTERS & SEARCH STATES ---
  const [filters, setFilters] = useState<ClaimHistoryFilterValues>({
    searchQuery: "",
    selectedDate: "",
    selectedCategories: [],
    selectedStatuses: [],
  });
  const [sortState, setSortState] =
    useState<ClaimSortState>(DEFAULT_CLAIM_SORT);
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

  // --- POLICY MODAL STATES ---
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [editingPolicy, setEditingPolicy] =
    useState<BenefitPolicyConfig | null>(null);

  const nextSuggestedCode = useMemo(() => {
    let maxNum = policies.length;
    policies.forEach((p) => {
      const match = p.id.match(/^BEN-(\d+)$/i);
      if (match) {
        const num = Number(match[1]);
        if (!Number.isNaN(num) && num > maxNum) {
          maxNum = num;
        }
      }
    });
    return `BEN-${String(maxNum + 1).padStart(2, "0")}`;
  }, [policies]);

  const handleOpenAddPolicy = () => {
    setEditingPolicy(null);
    setIsPolicyModalOpen(true);
  };

  const handleOpenEditPolicy = (policy: BenefitPolicyConfig) => {
    setEditingPolicy(policy);
    setIsPolicyModalOpen(true);
  };

  const getClaimActionDisabledReason = useCallback(
    (claimEmpCode?: string | null): string | null => {
      if (!claimEmpCode) return null;
      if (isHrHeadEmployee(claimEmpCode)) {
        return "คำขอเบิกสวัสดิการของหัวหน้าฝ่ายบุคคลจะถูกส่งให้ผู้บริหารพิจารณาอนุมัติโดยตรง";
      }
      if (
        currentHrEmpCode &&
        claimEmpCode.trim().toUpperCase() ===
          currentHrEmpCode.trim().toUpperCase()
      ) {
        return "ไม่สามารถอนุมัติหรือปฏิเสธคำขอของตนเองได้ กรุณาให้เพื่อนร่วมแผนกฝ่ายบุคคลเป็นผู้ตรวจสอบและอนุมัติ";
      }
      return null;
    },
    [currentHrEmpCode]
  );

  const selectedClaimActionDisabledReason = useMemo(() => {
    if (!selectedClaim) return null;
    return getClaimActionDisabledReason(selectedClaim.empCode);
  }, [selectedClaim, getClaimActionDisabledReason]);

  const pendingNewPolicyRequests = useMemo(() => {
    const existingIds = new Set(policies.map((p) => p.id));
    return pendingPolicyRequests.filter(
      (r) => r.action === "create" && !existingIds.has(r.policyId)
    );
  }, [policies, pendingPolicyRequests]);

  const formatTodayThaiSlash = () => {
    const today = new Date();
    const thaiYear = today.getFullYear() + 543;
    return `${String(today.getDate()).padStart(2, "0")}/${String(
      today.getMonth() + 1
    ).padStart(2, "0")}/${thaiYear}`;
  };

  const handleSavePolicy = (policy: BenefitPolicyConfig) => {
    const isEdit = Boolean(editingPolicy);
    const req: PolicyChangeRequest = {
      requestId: `POL-REQ-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      policyId: policy.id,
      action: isEdit ? "edit" : "create",
      proposedPolicy: policy,
      previousPolicy: editingPolicy,
      requestedByCode: currentHrEmpCode || "HR",
      requestedByName: currentHrName,
      requestedDate: formatTodayThaiSlash(),
      requestedAt: new Date().toISOString(),
      status: "pending",
    };

    submitPolicyRequest(req);
    setIsPolicyModalOpen(false);
    setEditingPolicy(null);
    enqueueToast({
      message: isEdit
        ? `ส่งคำขอแก้ไขสวัสดิการ "${policy.name}" ให้ผู้บริหารตรวจสอบแล้ว`
        : `ส่งคำขอเพิ่มสวัสดิการ "${policy.name}" ให้ผู้บริหารตรวจสอบแล้ว`,
      duration: 4500,
    });
  };

  const handleDeletePolicy = (policyId: string) => {
    const target = policies.find((p) => p.id === policyId);
    if (!target) return;

    const req: PolicyChangeRequest = {
      requestId: `POL-REQ-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      policyId: target.id,
      action: "delete",
      proposedPolicy: target,
      previousPolicy: target,
      requestedByCode: currentHrEmpCode || "HR",
      requestedByName: currentHrName,
      requestedDate: formatTodayThaiSlash(),
      requestedAt: new Date().toISOString(),
      status: "pending",
    };

    submitPolicyRequest(req);
    setIsPolicyModalOpen(false);
    setEditingPolicy(null);
    enqueueToast({
      message: `ส่งคำขอลบสวัสดิการ "${target.name}" ให้ผู้บริหารตรวจสอบแล้ว`,
      duration: 4500,
    });
  };

  // Handle Confirm Document Received (pending_document -> pending_hr)
  const handleConfirmDocumentReceived = (claimId: string) => {
    const previousClaim = claims.find((c) => c.claimId === claimId);
    if (!previousClaim) return;
    if (getClaimActionDisabledReason(previousClaim.empCode)) return;

    const actionAt = new Date().toISOString();
    updateClaim(claimId, (c) => ({
      ...c,
      status: "pending_hr",
      statusNote: "HR ได้รับเอกสารตัวจริงแล้ว อยู่ระหว่างรอตรวจสอบ",
      details: { ...c.details, actionAt },
    }));
    setSelectedClaimId(null);

    enqueueToast({
      message: "ยืนยันได้รับเอกสารแล้ว สถานะเปลี่ยนเป็นรอตรวจสอบ",
      undoLabel: "เลิกทำ",
      duration: 5000,
      onUndo: () => {
        updateClaim(claimId, () => previousClaim);
      },
    });
  };

  // Handle Approve / Reject Claim in Drawer
  const handleApproveClaim = (claimId: string) => {
    const previousClaim = claims.find((c) => c.claimId === claimId);
    if (!previousClaim) return;
    if (getClaimActionDisabledReason(previousClaim.empCode)) return;

    const actionAt = new Date().toISOString();
    updateClaim(claimId, (c) => ({
      ...c,
      status: "approved_hr",
      statusNote: "อนุมัติโดย HR เรียบร้อย รอฝ่ายการเงินดำเนินการโอนเงิน",
      approver: currentHrName,
      approvedAmount: c.amountRequested,
      details: { ...c.details, actionAt },
    }));
    setSelectedClaimId(null);

    enqueueToast({
      message: "อนุมัติรายการเรียบร้อยแล้ว",
      undoLabel: "เลิกทำ",
      duration: 5000,
      onUndo: () => {
        updateClaim(claimId, () => previousClaim);
      },
    });
  };

  const handleConfirmRejectClaim = (claimId: string, reasonNote: string) => {
    const targetClaim = claims.find((c) => c.claimId === claimId);
    if (!targetClaim) return;
    if (getClaimActionDisabledReason(targetClaim.empCode)) return;

    const actionAt = new Date().toISOString();
    updateClaim(claimId, (c) => ({
      ...c,
      status: "rejected_hr",
      statusNote: reasonNote,
      approver: currentHrName,
      approvedAmount: 0,
      details: { ...c.details, actionAt },
    }));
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
        // แสดงทั้งรายการรอ HR ตรวจ และรายการที่พนักงานเพิ่งยื่น (pending_document)
        if (
          claim.status !== "pending_hr" &&
          claim.status !== "pending_document"
        ) {
          return false;
        }
      } else if (activeTab === "all_records") {
        if (!matchesClaimStatusFilter(claim.status, filters.selectedStatuses)) {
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

  // Unique categories for filter dropdown (รวมจาก policies จริงและ claims ที่มี)
  const uniqueCategories = useMemo(() => {
    const set = new Set<string>();
    policies.forEach((p) => {
      if (p.name) set.add(p.name);
    });
    claims.forEach((c) => {
      if (c.benefitCategory) set.add(c.benefitCategory);
    });
    return Array.from(set);
  }, [policies, claims]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredClaims.length / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedClaims = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;
    return filteredClaims.slice(startIndex, startIndex + pageSize);
  }, [filteredClaims, safeCurrentPage, pageSize]);

  return (
    <div className="mx-auto min-h-screen w-full max-w-360 p-4 sm:p-6 md:p-10">
      {/* ===== ส่วนหัว ===== */}
      <div className="mb-5 sm:mb-6 flex w-full flex-col justify-between gap-3 sm:gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex h-9 items-center gap-2">
            <h1 className="text-xl sm:text-2xl leading-9 font-medium tracking-[0.031em] text-[#0b1e1b]">
              จัดการสวัสดิการ
            </h1>
            <HeartHandshake className="size-4 text-zinc-900" />
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-thin tracking-tight text-[#0b1e1b]">
            คำขอเบิกทั้งหมดในระบบ ({claims.length} รายการ) • สวัสดิการที่เปิดใช้งาน (
            {activePolicies.length}/{policies.length} รายการ)
          </p>
        </div>

        {/* วันที่ และ กระดิ่งแจ้งเตือน */}
        <div className="flex h-9 items-center gap-3 self-start text-[#0b1e1b] sm:self-auto">
          <Clock className="flex items-center text-sm sm:text-base leading-9 font-medium tracking-wide text-zinc-900" />
          <NotificationBell />
        </div>
      </div>

      {/* แถบสลับแท็บกลาง: ตรวจสอบ | แก้ไขสวัสดิการ | รายการทั้งหมด */}
      <div className="mb-6 sm:mb-8 flex justify-center">
        <div className="grid w-full max-w-130 grid-cols-3 gap-1 rounded-full border border-zinc-100/90 bg-white p-1 sm:p-1.5 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <button
            type="button"
            onClick={() => {
              setActiveTab("review");
              setSelectedClaimId(null);
            }}
            className={`flex h-10 sm:h-11 w-full cursor-pointer items-center justify-center rounded-full px-2 text-center text-xs sm:text-sm font-medium transition-colors select-none ${
              activeTab === "review"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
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
            className={`flex h-10 sm:h-11 w-full cursor-pointer items-center justify-center rounded-full px-2 text-center text-xs sm:text-sm font-medium transition-colors select-none ${
              activeTab === "edit_benefits"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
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
            className={`flex h-10 sm:h-11 w-full cursor-pointer items-center justify-center rounded-full px-2 text-center text-xs sm:text-sm font-medium transition-colors select-none ${
              activeTab === "all_records"
                ? "bg-[#0a4d3c] text-white shadow-sm"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            }`}
          >
            รายการทั้งหมด
          </button>
        </div>
      </div>

      {/* ===== VIEW 1 & VIEW 3: ตรวจสอบ / รายการทั้งหมด (Claims Table) ===== */}
      {(activeTab === "review" || activeTab === "all_records") && (
        <div>
          <h2 className="mb-4 sm:mb-6 text-xl sm:text-2xl font-bold text-zinc-900">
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
          <div className="flex flex-col items-start gap-6 lg:flex-row">
            <div
              className={`flex w-full flex-col gap-5 transition-all duration-300 ${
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
              <div
                onClick={(e) => {
                  if (e.target === e.currentTarget) setSelectedClaimId(null);
                }}
                className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4 lg:static lg:inset-auto lg:z-auto lg:block lg:w-[40%] lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
              >
                <div className="max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl sm:rounded-2xl lg:max-h-none lg:max-w-none lg:overflow-visible">
                  <ClaimDetailDrawer
                    key={selectedClaim.claimId}
                    claim={selectedClaim}
                    mode="hr"
                    actionDisabledReason={selectedClaimActionDisabledReason}
                    onClose={() => setSelectedClaimId(null)}
                    onApprove={handleApproveClaim}
                    onConfirmDocumentReceived={handleConfirmDocumentReceived}
                    onReject={handleConfirmRejectClaim}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===== VIEW 2: แก้ไขสวัสดิการ (Benefit Policies Management) ===== */}
      {activeTab === "edit_benefits" && (
        <div>
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-bold text-zinc-900">รายการสวัสดิการ</h2>
            <button
              type="button"
              onClick={handleOpenAddPolicy}
              className="inline-flex w-full sm:w-auto justify-center cursor-pointer items-center gap-2 rounded-full bg-[#0a4d3c] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#07362a]"
            >
              <Plus className="size-4" /> เพิ่มสวัสดิการใหม่
            </button>
          </div>

          {/* Section: คำขอเพิ่มสวัสดิการใหม่ที่รอผู้บริหารตรวจสอบ */}
          {pendingNewPolicyRequests.length > 0 && (
            <div className="mb-10">
              <div className="mb-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-amber-200/80" />
                <span className="text-sm font-medium text-amber-700">
                  สวัสดิการใหม่รอผู้บริหารตรวจสอบ (
                  {pendingNewPolicyRequests.length})
                </span>
                <div className="h-px flex-1 bg-amber-200/80" />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {pendingNewPolicyRequests.map((req) => (
                  <BenefitPolicyCard
                    key={req.requestId}
                    policy={req.proposedPolicy}
                    isPendingApproval
                    pendingAction="create"
                    onToggleActive={() => {}}
                    onEdit={() => {}}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Section: เปิดใช้งาน */}
          <div className="mb-10">
            <div className="mb-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-zinc-200/80" />
              <span className="text-sm font-medium text-zinc-500">
                เปิดใช้งาน ({activePolicies.length})
              </span>
              <div className="h-px flex-1 bg-zinc-200/80" />
            </div>

            {activePolicies.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400">
                ไม่มีสวัสดิการที่เปิดใช้งานอยู่
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {activePolicies.map((policy) => {
                  const pendingReq = pendingPolicyRequests.find(
                    (r) => r.policyId === policy.id
                  );
                  return (
                    <BenefitPolicyCard
                      key={policy.id}
                      policy={policy}
                      isPendingApproval={pendingPolicyIds.has(policy.id)}
                      pendingAction={pendingReq?.action}
                      onToggleActive={togglePolicyActive}
                      onEdit={handleOpenEditPolicy}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Section: ปิดใช้งาน */}
          <div className="mb-10">
            <div className="mb-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-zinc-200/80" />
              <span className="text-sm font-medium text-zinc-400">
                ปิดใช้งาน ({inactivePolicies.length})
              </span>
              <div className="h-px flex-1 bg-zinc-200/80" />
            </div>

            {inactivePolicies.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-400">
                ไม่มีสวัสดิการที่ปิดใช้งาน
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {inactivePolicies.map((policy) => {
                  const pendingReq = pendingPolicyRequests.find(
                    (r) => r.policyId === policy.id
                  );
                  return (
                    <BenefitPolicyCard
                      key={policy.id}
                      policy={policy}
                      isPendingApproval={pendingPolicyIds.has(policy.id)}
                      pendingAction={pendingReq?.action}
                      onToggleActive={togglePolicyActive}
                      onEdit={handleOpenEditPolicy}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: กำหนด/แก้ไขข้อมูลสวัสดิการ */}
      {isPolicyModalOpen && (
        <BenefitPolicyModal
          key={editingPolicy?.id ?? "new-policy"}
          isOpen={isPolicyModalOpen}
          editingPolicy={editingPolicy}
          nextSuggestedCode={nextSuggestedCode}
          onClose={() => {
            setIsPolicyModalOpen(false);
            setEditingPolicy(null);
          }}
          onSave={handleSavePolicy}
          onDelete={editingPolicy ? handleDeletePolicy : undefined}
        />
      )}

      {/* Toast Queue */}
      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}
