"use client";

import {
  ClaimActionToastQueue,
  ClaimToastItem,
} from "@/components/claim/ClaimActionToast";
import { ClaimDetailDrawer } from "@/components/claim/ClaimDetailDrawer";
import { ClaimHistorySection } from "@/components/claim/ClaimHistorySection";
import Clock from "@/components/Clock";
import {
  Benefits,
  benefitsSort,
  ClaimStatus,
  getLiveBenefitsData,
} from "@/data/benefit";
import { User } from "@/data/Login";
import { Bell } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { checkLogin } from "@/utils/login";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";

const VALID_STATUSES: Set<ClaimStatus> = new Set([
  "approved",
  "pending_document",
  "pending_hr",
  "success",
  "rejected",
]);

const DEFAULT_USER: User = {
  empCode: "CS-001",
  email: "cs1@thaibmamail.com",
  password: "",
  role: "EMP",
  level: 1,
};

async function withRetry<T>(fn: () => Promise<T>, retries = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (err === "ไม่พบข้อมูลการเบิกสวัสดิการ") throw err;
    }
  }
  throw lastError;
}

function mergeEmployeeClaims(empCode: string): Benefits[] {
  const merged = new Map<string, Benefits>();

  // 1. ดึงจาก benefitsData + localStorage (benefitsAddedData / benefitsCancelledIds)
  getLiveBenefitsData()
    .filter((item) => item.empCode === empCode)
    .forEach((item) => {
      merged.set(item.claimId, item);
    });

  // 2. ผสานกับ userBenefit ที่ dashboard / claim เก็บไว้ใน localStorage
  try {
    const rawUserBenefit = localStorage.getItem("userBenefit");
    if (rawUserBenefit) {
      const parsed = JSON.parse(rawUserBenefit);
      if (Array.isArray(parsed)) {
        const cancelledRaw = localStorage.getItem("benefitsCancelledIds");
        const cancelledSet = new Set<string>(
          cancelledRaw ? JSON.parse(cancelledRaw) : []
        );
        (parsed as Benefits[])
          .filter(
            (item) =>
              item.empCode === empCode && !cancelledSet.has(item.claimId)
          )
          .forEach((item) => {
            if (!merged.has(item.claimId)) {
              merged.set(item.claimId, item);
            }
          });
      }
    }
  } catch {
    // ignore storage parse errors
  }

  return Array.from(merged.values());
}

function HistoryClaimContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => checkLogin(router, "/historyclaim"), [router]);
  const [claims, setClaims] = useState<Benefits[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);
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

  const handleCancelClaim = useCallback(
    (claimId: string) => {
      const targetIndex = claims.findIndex((c) => c.claimId === claimId);
      const cancelledClaim = targetIndex >= 0 ? claims[targetIndex] : null;
      if (!cancelledClaim) return;

      setClaims((prev) => prev.filter((c) => c.claimId !== claimId));
      setSelectedClaimId(null);

      try {
        const raw = localStorage.getItem("benefitsCancelledIds");
        const parsed: string[] = raw ? JSON.parse(raw) : [];
        if (!parsed.includes(claimId)) {
          localStorage.setItem(
            "benefitsCancelledIds",
            JSON.stringify([...parsed, claimId])
          );
        }
      } catch {
        // ignore storage errors
      }

      enqueueToast({
        message: "ยกเลิกรายการเรียบร้อยแล้ว",
        undoLabel: "เลิกทำ",
        duration: 5000,
        onUndo: () => {
          setClaims((prev) => {
            if (prev.some((c) => c.claimId === claimId)) return prev;
            const next = [...prev];
            next.splice(
              Math.min(targetIndex, next.length),
              0,
              cancelledClaim
            );
            return next;
          });
          try {
            const raw = localStorage.getItem("benefitsCancelledIds");
            const parsed: string[] = raw ? JSON.parse(raw) : [];
            localStorage.setItem(
              "benefitsCancelledIds",
              JSON.stringify(parsed.filter((id) => id !== claimId))
            );
          } catch {
            // ignore storage errors
          }
        },
      });
    },
    [claims, enqueueToast]
  );

  const initialStatuses = useMemo<ClaimStatus[]>(() => {
    const raw = searchParams.get("status");
    if (!raw) return [];
    return raw
      .split(",")
      .map((s) => s.trim() as ClaimStatus)
      .filter((s) => VALID_STATUSES.has(s));
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      let parsedUser: User = DEFAULT_USER;
      try {
        const rawUser = localStorage.getItem("currentUser");
        if (rawUser) parsedUser = JSON.parse(rawUser) as User;
      } catch {
        parsedUser = DEFAULT_USER;
      }

      const instantClaims = mergeEmployeeClaims(parsedUser.empCode);
      setClaims(instantClaims);
      setLoading(false);

      try {
        const freshClaims = await withRetry(() =>
          benefitsSort(parsedUser.empCode)
        );
        if (!active || !Array.isArray(freshClaims)) return;
        setClaims(freshClaims);
        try {
          localStorage.setItem("userBenefit", JSON.stringify(freshClaims));
        } catch {
          // ignore storage quota errors
        }
      } catch {
        // คงข้อมูลล่าสุดที่โหลดจาก localStorage/live data ไว้
      }
    };

    loadHistory();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col px-6 py-7 text-black md:px-12">
      {/* Top Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-black">
            ประวัติการเบิกสวัสดิการ
          </h1>
          <p className="mt-1 text-sm text-black/50">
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
      <div className="mt-7 flex flex-col items-start gap-6 lg:flex-row">
        <div
          className={`w-full transition-all duration-300 ${
            selectedClaim ? "lg:w-[60%]" : "w-full"
          }`}
        >
          <ClaimHistorySection
            key={initialStatuses.join(",")}
            claims={claims}
            loading={loading}
            initialStatuses={initialStatuses}
            compact={Boolean(selectedClaim)}
            noScroll={Boolean(selectedClaim)}
            selectedClaimId={selectedClaimId}
            onRowClick={(claim) => setSelectedClaimId(claim.claimId)}
          />
        </div>

        {selectedClaim && (
          <div className="w-full lg:w-[40%]">
            <ClaimDetailDrawer
              key={selectedClaim.claimId}
              claim={selectedClaim}
              mode="employee"
              onClose={() => setSelectedClaimId(null)}
              onCancelClaim={handleCancelClaim}
            />
          </div>
        )}
      </div>

      <ClaimActionToastQueue
        queue={toastQueue}
        onDequeue={handleDequeueToast}
      />
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <HistoryClaimContent />
    </Suspense>
  );
}
