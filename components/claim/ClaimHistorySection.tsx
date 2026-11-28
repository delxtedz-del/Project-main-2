"use client";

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
import { Pagination } from "@/components/tailgrids/core/pagination";
import { Benefits, ClaimStatus } from "@/data/benefit";
import { useMemo, useState } from "react";

export interface ClaimHistorySectionProps {
  claims: Benefits[];
  loading?: boolean;
  title?: string;
  showEmployeeColumn?: boolean;
  variant?: "default" | "hr";
  compact?: boolean;
  noScroll?: boolean;
  selectedClaimId?: string | null;
  emptyMessage?: string;
  defaultPageSize?: number;
  initialStatuses?: ClaimStatus[];
  onRowClick?: (claim: Benefits) => void;
}

export function ClaimHistorySection({
  claims,
  loading = false,
  title = "ประวัติการเบิก",
  showEmployeeColumn = false,
  variant = "default",
  compact = false,
  noScroll = false,
  selectedClaimId = null,
  emptyMessage = "ไม่พบประวัติการเบิกสวัสดิการ",
  defaultPageSize = 5,
  initialStatuses,
  onRowClick,
}: ClaimHistorySectionProps) {
  const [filters, setFilters] = useState<ClaimHistoryFilterValues>({
    searchQuery: "",
    selectedDate: "",
    selectedCategories: [],
    selectedStatuses: initialStatuses ?? [],
  });
  const [sortState, setSortState] = useState<ClaimSortState>(DEFAULT_CLAIM_SORT);
  const [pageSize, setPageSize] = useState<number>(defaultPageSize);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const sortedAndFilteredClaims = useMemo(() => {
    const targetThaiDate = filters.selectedDate
      ? isoToThaiSlashDate(filters.selectedDate)
      : "";

    const filtered = claims.filter((claim) => {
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
      if (!matchesClaimStatusFilter(claim.status, filters.selectedStatuses)) {
        return false;
      }
      return true;
    });

    return sortClaims(filtered, sortState);
  }, [claims, filters, sortState]);

  const totalCount = sortedAndFilteredClaims.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedClaims = useMemo(() => {
    const start = (safeCurrentPage - 1) * pageSize;
    return sortedAndFilteredClaims.slice(start, start + pageSize);
  }, [sortedAndFilteredClaims, safeCurrentPage, pageSize]);

  const handleFiltersChange = (next: ClaimHistoryFilterValues) => {
    setFilters(next);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setPageSize(nextSize);
    setCurrentPage(1);
  };

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-black sm:mb-5 sm:text-xl">{title}</h2>

      <div className="flex flex-col gap-5">
        <ClaimHistoryFilter
          filters={filters}
          onFiltersChange={handleFiltersChange}
          pageSize={pageSize}
          onPageSizeChange={handlePageSizeChange}
          shownCount={paginatedClaims.length}
          totalCount={totalCount}
        />

        <ClaimHistoryTable
          claims={paginatedClaims}
          loading={loading}
          showEmployeeColumn={showEmployeeColumn}
          variant={variant}
          compact={compact}
          noScroll={noScroll}
          selectedClaimId={selectedClaimId}
          emptyMessage={emptyMessage}
          sort={sortState}
          onSortChange={(next) => {
            setSortState(next);
            setCurrentPage(1);
          }}
          onRowClick={onRowClick}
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
    </section>
  );
}

export { ClaimHistoryFilter } from "@/components/claim/ClaimHistoryFilter";
export { ClaimHistoryTable } from "@/components/claim/ClaimHistoryTable";
