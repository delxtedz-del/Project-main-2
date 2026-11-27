"use client";

import { Progress } from "@/components/tailgrids/core/progress";
import { cn } from "@/utils/cn";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export interface ClaimToastItem {
  id: string;
  message: string;
  undoLabel?: string;
  onUndo?: () => void;
  duration?: number;
  barColor?: string;
}

export interface ClaimActionToastQueueProps {
  queue: ClaimToastItem[];
  onDequeue: (id: string) => void;
  className?: string;
}

const DEFAULT_DURATION_MS = 5000;
const EXIT_DURATION_MS = 280;

function ActiveClaimToast({
  toast,
  onFinished,
}: {
  toast: ClaimToastItem;
  onFinished: (id: string) => void;
}) {
  const duration = toast.duration ?? DEFAULT_DURATION_MS;
  const [phase, setPhase] = useState<"entering" | "visible" | "exiting">(
    "entering"
  );
  const [progress, setProgress] = useState(100);
  const exitingRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const startExit = useCallback(() => {
    if (exitingRef.current) return;
    exitingRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setPhase("exiting");
    exitTimerRef.current = window.setTimeout(() => {
      onFinished(toast.id);
    }, EXIT_DURATION_MS);
  }, [onFinished, toast.id]);

  // Enter animation: fast start then slow settle (ease-out-expo)
  useEffect(() => {
    let raf2: number | null = null;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        if (!exitingRef.current) {
          setPhase("visible");
        }
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      if (raf2 !== null) cancelAnimationFrame(raf2);
    };
  }, []);

  // Countdown progress bar smoothly decreasing from 100 -> 0 over duration
  useEffect(() => {
    const startTime = performance.now();

    const tick = (now: number) => {
      if (exitingRef.current) return;
      const elapsed = now - startTime;
      const remaining = Math.max(0, duration - elapsed);
      const nextProgress = (remaining / duration) * 100;
      setProgress(nextProgress);

      if (remaining <= 0) {
        startExit();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      if (exitTimerRef.current !== null) {
        clearTimeout(exitTimerRef.current);
      }
    };
  }, [duration, startExit]);

  const handleUndo = () => {
    toast.onUndo?.();
    startExit();
  };

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        transitionTimingFunction:
          phase === "exiting"
            ? "ease-out"
            : "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className={cn(
        "pointer-events-auto relative w-full max-w-[440px] min-w-[340px] overflow-hidden rounded-xl border border-gray-200/90 bg-white shadow-[0_8px_28px_rgba(0,0,0,0.08)]",
        phase === "entering" && "translate-y-7 opacity-0 transition-all duration-[380ms]",
        phase === "visible" && "translate-y-0 opacity-100 transition-all duration-[380ms]",
        phase === "exiting" && "translate-y-0 opacity-0 transition-opacity duration-[280ms]"
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3.5">
        <p className="flex-1 text-left text-sm font-medium text-zinc-900">
          {toast.message}
        </p>

        <div className="flex shrink-0 items-center gap-1.5">
          {toast.onUndo && (
            <button
              type="button"
              onClick={handleUndo}
              className="cursor-pointer rounded-md px-2 py-1 text-sm font-medium text-anyprimary-green-700 transition-colors hover:bg-anyprimary-green-700/8"
            >
              {toast.undoLabel ?? "เลิกทำ"}
            </button>
          )}

          <button
            type="button"
            aria-label="ปิดการแจ้งเตือน"
            onClick={startExit}
            className="flex size-7 cursor-pointer items-center justify-center rounded-md border border-transparent text-zinc-400 transition-colors hover:border-zinc-200 hover:bg-zinc-100 hover:text-zinc-700"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar (Tailgrids Progress) shrinking from 100% -> 0% */}
      <Progress
        progress={progress}
        className="w-full max-w-none [&>div]:h-1 [&>div]:rounded-none [&>div>div]:rounded-none [&>div>div>div]:rounded-none"
        trackColor="#eef2f1"
        barColor={toast.barColor ?? "var(--color-anyprimary-green-700)"}
      />
    </div>
  );
}

export function ClaimActionToastQueue({
  queue,
  onDequeue,
  className,
}: ClaimActionToastQueueProps) {
  const activeToast = queue[0];

  if (!activeToast) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4",
        className
      )}
    >
      <ActiveClaimToast
        key={activeToast.id}
        toast={activeToast}
        onFinished={onDequeue}
      />
    </div>
  );
}
