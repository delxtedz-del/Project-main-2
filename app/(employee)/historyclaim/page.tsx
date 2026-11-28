"use client";

import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { ClaimDetailDrawer } from "@/components/claim/ClaimDetailDrawer";
import { ClaimHistorySection } from "@/components/claim/ClaimHistorySection";
import Clock from "@/components/Clock";
import { ClaimStatus, normalizeClaimStatus } from "@/data/benefit";
import { User } from "@/data/Login";
import { useBenefitClaims } from "@/hooks/useBenefitsStore";
import { checkLogin, getCredential } from "@/utils/login";
import { Bell } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";

const VALID_STATUSES: Set<ClaimStatus> = new Set([
  "approved_hr",
  "pending_fin",
  "approved_fin",
  "pending_document",
  "pending_hr",
  "success",
  "rejected_hr",
  "rejected_fin",
]);

const DEFAULT_USER: User = {
  empCode: "CS-001",
  email: "cs1@thaibmamail.com",
  password: "",
  role: "EMP",
  level: 1,
};

function HistoryClaimContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => checkLogin(router, "/historyclaim"), [router]);
  const [currentUser, setCurrentUser] = useState<User>(DEFAULT_USER);
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
  const [toastQueue, setToastQueue] = useState<ClaimToastItem[]>([]);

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

  // ดึงข้อมูลคำขอเบิกสดๆ ของพนักงานคนนี้จาก Store กลาง (ซิงก์ทันทีเมื่อยื่นเบิกใหม่หรือ HR อนุมัติ/ปฏิเสธ)
  const { claims, removeClaim, restoreClaim } = useBenefitClaims(
    currentUser.empCode
  );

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

  const handleCancelClaim = useCallback(
    (claimId: string) => {
      const targetIndex = claims.findIndex((c) => c.claimId === claimId);
      const cancelledClaim = targetIndex >= 0 ? claims[targetIndex] : null;
      if (!cancelledClaim) return;

      removeClaim(claimId, currentUser.empCode);
      setSelectedClaimId(null);

      enqueueToast({
        message: "ยกเลิกรายการเรียบร้อยแล้ว",
        undoLabel: "เลิกทำ",
        duration: 5000,
        onUndo: () => {
          restoreClaim(cancelledClaim, targetIndex);
        },
      });
    },
    [claims, currentUser.empCode, removeClaim, restoreClaim, enqueueToast]
  );

  const initialStatuses = useMemo<ClaimStatus[]>(() => {
    const raw = searchParams.get("status");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => normalizeClaimStatus(s.trim()))
      .filter((s) => VALID_STATUSES.has(s));
  }, [searchParams]);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-5 text-black sm:px-6 sm:py-7 md:px-12">
      {/* Top Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-black sm:text-3xl">
            ประวัติการเบิกสวัสดิการ
          </h1>
          <p className="mt-1 text-xs text-black/50 sm:text-sm">
            รวบรวมประวัติการเบิกตลอดระยะเวลาที่ผ่านมาตั้งแต่เริ่มเข้าทำงาน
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

      {/* Main Content Card + Side Drawer */}
      <div className="mt-5 flex flex-col items-start gap-6 sm:mt-7 lg:flex-row">
        <div
          className={`w-full transition-all duration-300 ${
            selectedClaim ? "lg:w-[60%]" : "w-full"
          }`}
        >
          <ClaimHistorySection
            key={initialStatuses.join(",")}
            claims={claims}
            loading={false}
            initialStatuses={initialStatuses}
            title="ประวัติการยื่น"
            emptyMessage="ยังไม่มีประวัติการเบิกสวัสดิการ"
            variant="default"
            selectedClaimId={selectedClaimId}
            compact={Boolean(selectedClaim)}
            onRowClick={(claim) => setSelectedClaimId(claim.claimId)}
          />
        </div>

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
                mode="employee"
                onClose={() => setSelectedClaimId(null)}
                onCancelClaim={handleCancelClaim}
              />
            </div>
          </div>
        )}
      </div>

      {/* Toast Queue */}
      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}

export default function HistoryClaimPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex w-full max-w-7xl flex-col px-4 py-5 text-sm text-black/50 sm:px-6 sm:py-7 md:px-12">
          กำลังโหลดประวัติการเบิกสวัสดิการ...
        </div>
      }
    >
      <HistoryClaimContent />
    </Suspense>
  );
}
