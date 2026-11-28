"use client";

import {
  CLAIM_STATUS_LABELS,
  ClaimSortKey,
  ClaimSortState,
  DEFAULT_CLAIM_SORT,
  formatReviewedDateParts,
  formatThaiShortDate,
  getClaimCategoryTitle,
  getClaimSubtitle,
  sortClaims,
} from "@/components/claim/claimHistoryUtils";
import { Badge } from "@/components/tailgrids/core/badge";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from "@/components/tailgrids/core/table";
import { Benefits, ClaimStatus } from "@/data/benefit";
import { cn } from "@/utils/cn";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  RotateCw,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ComponentType } from "react";

export interface ClaimHistoryTableProps {
  claims: Benefits[];
  loading?: boolean;
  showEmployeeColumn?: boolean;
  variant?: "default" | "hr";
  hrLastColumn?: "manage" | "reviewedDate";
  compact?: boolean;
  noScroll?: boolean;
  emptyMessage?: string;
  selectedClaimId?: string | null;
  sort?: ClaimSortState;
  onSortChange?: (next: ClaimSortState) => void;
  onRowClick?: (claim: Benefits) => void;
}

const WAITING_FINANCE_BADGE = {
  icon: Clock,
  className: "border-sky-400 bg-sky-50/60 text-sky-600 [&>svg]:text-sky-500",
};

const REJECTED_BADGE = {
  icon: XCircle,
  className:
    "border-rose-400 bg-rose-50/60 text-rose-600 [&>svg]:text-rose-500",
};

const HR_STATUS_BADGE_CONFIG: Record<
  ClaimStatus,
  {
    icon: ComponentType<{ className?: string }>;
    className: string;
  }
> = {
  pending_document: {
    icon: FileText,
    className:
      "border-orange-400 bg-orange-50/60 text-orange-600 [&>svg]:text-orange-500",
  },
  pending_hr: {
    icon: RotateCw,
    className:
      "border-amber-400 bg-amber-50/60 text-amber-600 [&>svg]:text-amber-500",
  },
  approved_hr: WAITING_FINANCE_BADGE,
  pending_fin: WAITING_FINANCE_BADGE,
  approved_fin: WAITING_FINANCE_BADGE,
  success: {
    icon: CheckCircle2,
    className:
      "border-emerald-400 bg-emerald-50/60 text-emerald-700 [&>svg]:text-emerald-600",
  },
  rejected_hr: REJECTED_BADGE,
  rejected_fin: REJECTED_BADGE,
};

function SortableHeader({
  label,
  sortKey,
  activeSort,
  onToggle,
  align = "left",
}: {
  label: string;
  sortKey: ClaimSortKey;
  activeSort: ClaimSortState;
  onToggle: (key: ClaimSortKey) => void;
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
          isActive
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-50",
          isAsc && "rotate-180"
        )}
      />
    </button>
  );
}

export function ClaimHistoryTable({
  claims,
  loading = false,
  showEmployeeColumn = false,
  variant = "default",
  hrLastColumn = "manage",
  compact = false,
  noScroll = false,
  emptyMessage = "ไม่พบประวัติการเบิกสวัสดิการ",
  selectedClaimId = null,
  sort,
  onSortChange,
  onRowClick,
}: ClaimHistoryTableProps) {
  const [internalSort, setInternalSort] =
    useState<ClaimSortState>(DEFAULT_CLAIM_SORT);

  const activeSort = sort ?? internalSort;
  const isControlledSort = Boolean(sort && onSortChange);

  const handleToggleSort = (key: ClaimSortKey) => {
    const next: ClaimSortState =
      activeSort.key === key
        ? {
            key,
            direction: activeSort.direction === "desc" ? "asc" : "desc",
          }
        : { key, direction: "desc" };

    if (onSortChange) {
      onSortChange(next);
    } else {
      setInternalSort(next);
    }
  };

  const displayedClaims = useMemo(() => {
    if (isControlledSort) return claims;
    return sortClaims(claims, activeSort);
  }, [claims, activeSort, isControlledSort]);

  const isHr = variant === "hr";
  const hideRightHrCols = isHr && compact;
  const hideDefaultExtraCols = !isHr && compact;
  const colCount = isHr
    ? hideRightHrCols
      ? 5
      : 8
    : hideDefaultExtraCols
      ? showEmployeeColumn
        ? 5
        : 4
      : showEmployeeColumn
        ? 7
        : 6;

  return (
    <div
      className={cn(
        "min-h-60 lg:min-h-85 rounded-xl border border-gray-200 bg-white overflow-hidden"
      )}
    >
      {/* Mobile / Tablet Card List (< lg) */}
      <div className="lg:hidden">
        {loading ? (
          <div className="py-14 text-center text-sm text-gray-400">
            กำลังโหลดประวัติการเบิกสวัสดิการ...
          </div>
        ) : displayedClaims.length === 0 ? (
          <div className="py-14 text-center text-sm text-gray-400">
            {emptyMessage}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4">
            {displayedClaims.map((claim, idx) => {
              const isSelected = selectedClaimId === claim.claimId;
              const categoryTitle = getClaimCategoryTitle(claim);
              const subtitle = getClaimSubtitle(claim);
              const statusConfig =
                HR_STATUS_BADGE_CONFIG[claim.status] ??
                HR_STATUS_BADGE_CONFIG.pending_hr;
              const StatusIcon = statusConfig.icon;
              const reviewedParts =
                isHr && hrLastColumn === "reviewedDate"
                  ? formatReviewedDateParts(claim)
                  : null;

              return (
                <div
                  key={claim.claimId || idx}
                  onClick={onRowClick ? () => onRowClick(claim) : undefined}
                  className={cn(
                    "flex flex-col justify-between gap-2.5 rounded-xl border p-3.5 transition-all",
                    isSelected
                      ? "border-anyprimary-green-700 bg-emerald-50/40 ring-1 ring-anyprimary-green-700/20"
                      : "border-gray-200/80 bg-white hover:border-gray-300",
                    onRowClick && "cursor-pointer active:scale-[0.99]"
                  )}
                >
                  {/* Top Row: ID + Date + Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block font-mono text-xs font-medium text-gray-800">
                        {claim.claimId}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        ยื่นเมื่อ {formatThaiShortDate(claim.requestDate)}
                      </span>
                    </div>
                    <Badge
                      size="sm"
                      className={cn(
                        "shrink-0 justify-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-normal whitespace-nowrap",
                        statusConfig.className
                      )}
                      suffixIcon={<StatusIcon className="size-3" />}
                    >
                      {CLAIM_STATUS_LABELS[claim.status] ?? claim.status}
                    </Badge>
                  </div>

                  {/* Middle: Category + Employee (if HR/showEmployeeColumn) + Subtitle */}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {categoryTitle}
                    </p>
                    {(isHr || showEmployeeColumn) && (
                      <p className="mt-0.5 truncate text-xs text-gray-600">
                        {claim.empName}
                        {claim.department ? ` • ${claim.department}` : ""}
                      </p>
                    )}
                    {!isHr && subtitle && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-gray-400">
                        {subtitle}
                      </p>
                    )}
                  </div>

                  {/* Bottom: Amount + Action/Date */}
                  <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-2.5">
                    <span className="text-sm font-bold text-anyprimary-green-700">
                      {(claim.amountRequested || 0).toLocaleString("th-TH")} บาท
                    </span>
                    {isHr && hrLastColumn === "reviewedDate" ? (
                      <span className="text-[11px] text-gray-500">
                        {reviewedParts
                          ? `ตรวจ ${reviewedParts.date}`
                          : "ยังไม่ตรวจ"}
                      </span>
                    ) : !isHr ? (
                      <span className="text-[11px] text-gray-500">
                        {claim.disbursement
                          ? `โอน ${formatThaiShortDate(claim.disbursement)}`
                          : onRowClick
                            ? "ดูรายละเอียด →"
                            : "-"}
                      </span>
                    ) : onRowClick ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-anyprimary-green-700">
                        ดูรายละเอียด <ArrowRight className="size-3.5" />
                      </span>
                    ) : (
                      <Link
                        href="/benefitshr"
                        className="inline-flex items-center gap-1 text-xs font-medium text-anyprimary-green-700"
                      >
                        จัดการ <ArrowRight className="size-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Table (>= lg) */}
      <div className="hidden lg:block">
      <TableRoot
        fullBleed
        noScroll={noScroll}
        className="border-0"
      >
        <TableHeader className="bg-anyprimary-green-700 text-white [&_th]:border-none [&_th]:text-sm [&_th]:font-medium [&_th]:text-white [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl">
          {isHr ? (
            <TableRow>
              <TableHead
                className={cn(
                  "text-center whitespace-nowrap",
                  hideRightHrCols ? "px-3" : "px-4"
                )}
              >
                <SortableHeader
                  label="วันยื่นเรื่อง"
                  sortKey="requestDate"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="center"
                />
              </TableHead>
              <TableHead
                className={cn(
                  "text-center whitespace-nowrap",
                  hideRightHrCols ? "px-3" : "px-4"
                )}
              >
                <SortableHeader
                  label="รหัสคำขอ"
                  sortKey="claimId"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="center"
                />
              </TableHead>
              <TableHead
                className={cn(
                  "text-left whitespace-nowrap",
                  hideRightHrCols ? "px-3" : "px-4"
                )}
              >
                <SortableHeader
                  label="ชื่อผู้ยื่น"
                  sortKey="empName"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="left"
                />
              </TableHead>
              <TableHead
                className={cn(
                  "text-left whitespace-nowrap",
                  hideRightHrCols ? "px-3" : "px-4"
                )}
              >
                <SortableHeader
                  label="แผนก"
                  sortKey="department"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="left"
                />
              </TableHead>
              <TableHead
                className={cn(
                  "text-left whitespace-nowrap",
                  hideRightHrCols ? "px-3" : "px-4"
                )}
              >
                <SortableHeader
                  label="ประเภท"
                  sortKey="category"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="left"
                />
              </TableHead>
              {!hideRightHrCols && (
                <>
                  <TableHead className="px-4 text-right whitespace-nowrap">
                    <SortableHeader
                      label="ยอดเงิน"
                      sortKey="amountRequested"
                      activeSort={activeSort}
                      onToggle={handleToggleSort}
                      align="right"
                    />
                  </TableHead>
                  <TableHead className="px-4 text-center whitespace-nowrap">
                    <SortableHeader
                      label="สถานะ"
                      sortKey="status"
                      activeSort={activeSort}
                      onToggle={handleToggleSort}
                      align="center"
                    />
                  </TableHead>
                  <TableHead className="px-4 text-center whitespace-nowrap">
                    {hrLastColumn === "reviewedDate" ? (
                      <SortableHeader
                        label="วันที่ตรวจสอบ"
                        sortKey="reviewedDate"
                        activeSort={activeSort}
                        onToggle={handleToggleSort}
                        align="center"
                      />
                    ) : (
                      "จัดการ"
                    )}
                  </TableHead>
                </>
              )}
            </TableRow>
          ) : (
            <TableRow>
              <TableHead className="w-32.5 text-center whitespace-nowrap">
                <SortableHeader
                  label="วันยื่นเรื่อง"
                  sortKey="requestDate"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="center"
                />
              </TableHead>
              <TableHead className="w-38.75 text-center whitespace-nowrap">
                <SortableHeader
                  label="รหัสคำขอ"
                  sortKey="claimId"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="center"
                />
              </TableHead>
              {showEmployeeColumn && (
                <TableHead className="min-w-40 text-left whitespace-nowrap">
                  <SortableHeader
                    label="พนักงาน"
                    sortKey="empName"
                    activeSort={activeSort}
                    onToggle={handleToggleSort}
                    align="left"
                  />
                </TableHead>
              )}
              <TableHead className="min-w-44 text-left">
                <SortableHeader
                  label="รายละเอียดคำขอ"
                  sortKey="category"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="left"
                />
              </TableHead>
              {!hideDefaultExtraCols && (
                <TableHead className="w-28.75 text-center whitespace-nowrap">
                  <SortableHeader
                    label="ยอดเงิน"
                    sortKey="amountRequested"
                    activeSort={activeSort}
                    onToggle={handleToggleSort}
                    align="center"
                  />
                </TableHead>
              )}
              <TableHead className="w-32.5 text-center whitespace-nowrap">
                <SortableHeader
                  label="สถานะ"
                  sortKey="status"
                  activeSort={activeSort}
                  onToggle={handleToggleSort}
                  align="center"
                />
              </TableHead>
              {!hideDefaultExtraCols && (
                <TableHead className="w-33.75 text-center whitespace-nowrap">
                  <SortableHeader
                    label="รอบการโอน"
                    sortKey="disbursement"
                    activeSort={activeSort}
                    onToggle={handleToggleSort}
                    align="center"
                  />
                </TableHead>
              )}
            </TableRow>
          )}
        </TableHeader>

        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell
                colSpan={colCount}
                className="py-16 text-center text-sm text-gray-400"
              >
                กำลังโหลดประวัติการเบิกสวัสดิการ...
              </TableCell>
            </TableRow>
          ) : displayedClaims.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={colCount}
                className="py-16 text-center text-sm text-gray-400"
              >
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : isHr ? (
            displayedClaims.map((claim, idx) => {
              const isSelected = selectedClaimId === claim.claimId;
              const reviewedParts =
                hrLastColumn === "reviewedDate"
                  ? formatReviewedDateParts(claim)
                  : null;
              return (
                <TableRow
                  key={claim.claimId || idx}
                  onClick={onRowClick ? () => onRowClick(claim) : undefined}
                  className={cn(
                    "border-b border-gray-100 last:border-b-0 [&>td]:border-gray-100 not-last:*:border-0 transition-colors",
                    isSelected ? "bg-emerald-50/40" : "hover:bg-gray-50/70",
                    onRowClick && "cursor-pointer"
                  )}
                >
                  <TableCell
                    className={cn(
                      "text-center text-sm font-normal whitespace-nowrap text-gray-800",
                      hideRightHrCols ? "px-3" : "px-4"
                    )}
                  >
                    {formatThaiShortDate(claim.requestDate)}
                  </TableCell>

                  <TableCell
                    className={cn(
                      "text-center font-mono text-sm font-normal whitespace-nowrap text-gray-800",
                      hideRightHrCols ? "px-3" : "px-4"
                    )}
                  >
                    {claim.claimId}
                  </TableCell>

                  <TableCell
                    className={cn(
                      "text-left text-sm font-medium text-gray-900",
                      hideRightHrCols
                        ? "max-w-36 truncate px-3"
                        : "whitespace-nowrap px-4"
                    )}
                  >
                    {claim.empName}
                  </TableCell>

                  <TableCell
                    className={cn(
                      "text-left text-sm font-normal text-gray-700",
                      hideRightHrCols
                        ? "max-w-32 truncate px-3"
                        : "whitespace-nowrap px-4"
                    )}
                  >
                    {claim.department}
                  </TableCell>

                  <TableCell
                    className={cn(
                      "text-left text-sm font-normal text-gray-700",
                      hideRightHrCols
                        ? "max-w-40 truncate px-3"
                        : "whitespace-nowrap px-4"
                    )}
                  >
                    {getClaimCategoryTitle(claim)}
                  </TableCell>

                  {!hideRightHrCols && (
                    <>
                      <TableCell className="px-4 text-right text-sm font-semibold whitespace-nowrap text-gray-900">
                        {(claim.amountRequested || 0).toLocaleString("th-TH")}
                      </TableCell>

                      <TableCell className="px-4 text-center whitespace-nowrap">
                        {(() => {
                          const statusConfig =
                            HR_STATUS_BADGE_CONFIG[claim.status] ??
                            HR_STATUS_BADGE_CONFIG.pending_hr;
                          const StatusIcon = statusConfig.icon;
                          return (
                            <Badge
                              size="sm"
                              className={cn(
                                "w-24 justify-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-normal whitespace-nowrap",
                                statusConfig.className
                              )}
                              suffixIcon={<StatusIcon className="size-3" />}
                            >
                              {CLAIM_STATUS_LABELS[claim.status] ??
                                claim.status}
                            </Badge>
                          );
                        })()}
                      </TableCell>

                      <TableCell className="px-4 text-center whitespace-nowrap">
                        {hrLastColumn === "reviewedDate" ? (
                          reviewedParts ? (
                            <div className="leading-tight">
                              <div className="text-sm font-normal text-gray-800">
                                {reviewedParts.date}
                              </div>
                              <div className="mt-0.5 text-xs font-normal text-gray-400">
                                {reviewedParts.time}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm font-normal text-gray-400">
                              -
                            </span>
                          )
                        ) : onRowClick ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onRowClick(claim);
                            }}
                            title="ดูรายละเอียดคำขอ"
                            className="inline-flex items-center justify-center p-1.5 text-gray-400 transition-colors hover:text-anyprimary-green-700"
                          >
                            <ArrowRight className="size-4" />
                          </button>
                        ) : (
                          <Link
                            href="/benefitshr"
                            title="ไปหน้าจัดการสวัสดิการ"
                            className="inline-flex items-center justify-center p-1.5 text-gray-400 transition-colors hover:text-anyprimary-green-700"
                          >
                            <ArrowRight className="size-4" />
                          </Link>
                        )}
                      </TableCell>
                    </>
                  )}
                </TableRow>
              );
            })
          ) : (
            displayedClaims.map((claim) => {
              const subtitle = getClaimSubtitle(claim);
              const categoryTitle = getClaimCategoryTitle(claim);
              const isSelected = selectedClaimId === claim.claimId;

              return (
                <TableRow
                  key={claim.claimId}
                  onClick={onRowClick ? () => onRowClick(claim) : undefined}
                  className={cn(
                    "border-b border-gray-100 last:border-b-0 [&>td]:border-gray-100 not-last:*:border-0",
                    isSelected
                      ? "bg-emerald-50/40"
                      : onRowClick && "hover:bg-emerald-50/40",
                    onRowClick && "cursor-pointer transition-colors"
                  )}
                >
                  <TableCell className="text-center text-sm font-normal whitespace-nowrap text-gray-800">
                    {formatThaiShortDate(claim.requestDate)}
                  </TableCell>

                  <TableCell className="text-center text-sm font-normal whitespace-nowrap text-gray-800">
                    {claim.claimId}
                  </TableCell>

                  {showEmployeeColumn && (
                    <TableCell className="text-left text-sm font-normal text-gray-800">
                      <div className="font-medium text-black">
                        {claim.empName}
                      </div>
                      <div className="text-xs text-gray-400">
                        {claim.empCode} • {claim.department}
                      </div>
                    </TableCell>
                  )}

                  <TableCell className="text-left">
                    <div className="text-sm font-normal text-gray-900">
                      {categoryTitle}
                    </div>
                    {subtitle && (
                      <div className="mt-0.5 line-clamp-1 text-xs font-normal text-gray-400">
                        {subtitle}
                      </div>
                    )}
                  </TableCell>

                  {!hideDefaultExtraCols && (
                    <TableCell className="text-center text-sm font-normal whitespace-nowrap text-gray-800">
                      {claim.amountRequested.toLocaleString("en-US")}
                    </TableCell>
                  )}

                  <TableCell className="text-center whitespace-nowrap">
                    {(() => {
                      const statusConfig =
                        HR_STATUS_BADGE_CONFIG[claim.status] ??
                        HR_STATUS_BADGE_CONFIG.pending_hr;
                      const StatusIcon = statusConfig.icon;
                      return (
                        <Badge
                          size="sm"
                          className={cn(
                            "w-24 justify-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-normal whitespace-nowrap",
                            statusConfig.className
                          )}
                          suffixIcon={<StatusIcon className="size-3" />}
                        >
                          {CLAIM_STATUS_LABELS[claim.status] ?? claim.status}
                        </Badge>
                      );
                    })()}
                  </TableCell>

                  {!hideDefaultExtraCols && (
                    <TableCell className="text-center text-sm font-normal whitespace-nowrap text-gray-800">
                      {claim.disbursement
                        ? formatThaiShortDate(claim.disbursement)
                        : "-"}
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
      </TableRoot>
      </div>
    </div>
  );
}
