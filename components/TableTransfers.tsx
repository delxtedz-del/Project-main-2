"use client";

import React, { useMemo, useState } from "react";
import { TransferItem } from "@/data/finance";
import { Badge } from "@/components/tailgrids/core/badge";
import { Pagination } from "@/components/tailgrids/core/pagination";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRoot,
  TableRow,
} from "@/components/tailgrids/core/table";
import { cn } from "@/utils/cn";
import { CheckCircle2, ChevronDown, RotateCw } from "lucide-react";

type TransferSortKey =
  | "date"
  | "refNo"
  | "recipient"
  | "channel"
  | "amount"
  | "status";

interface TransferSortState {
  key: TransferSortKey;
  direction: "asc" | "desc";
}

function parseThaiDateToTimestamp(dateStr: string): number {
  const parts = dateStr.split("/");
  if (parts.length !== 3) return 0;
  const day = Number(parts[0]);
  const month = Number(parts[1]);
  let year = Number(parts[2]);
  if (year > 2400) year -= 543;
  const dt = new Date(year, month - 1, day);
  return Number.isNaN(dt.getTime()) ? 0 : dt.getTime();
}

function SortableHeader({
  label,
  sortKey,
  activeSort,
  onToggle,
  align = "left",
}: {
  label: string;
  sortKey: TransferSortKey;
  activeSort: TransferSortState;
  onToggle: (key: TransferSortKey) => void;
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

interface TableTransfersProps {
  items: TransferItem[];
  onApprove?: (id: string) => void;
  onToggleStatus?: (id: string) => void;
}

export const TableTransfers: React.FC<TableTransfersProps> = ({
  items,
  onApprove,
  onToggleStatus,
}) => {
  const [sortState, setSortState] = useState<TransferSortState>({
    key: "date",
    direction: "desc",
  });
  const [mobilePage, setMobilePage] = useState(1);
  const mobilePageSize = 5;

  const handleToggleSort = (key: TransferSortKey) => {
    setSortState((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === "desc" ? "asc" : "desc" }
        : { key, direction: "desc" }
    );
  };

  const sortedItems = useMemo(() => {
    const mult = sortState.direction === "asc" ? 1 : -1;
    return [...items].sort((a, b) => {
      switch (sortState.key) {
        case "date":
          return (
            (parseThaiDateToTimestamp(a.date) -
              parseThaiDateToTimestamp(b.date)) *
            mult
          );
        case "refNo":
          return a.refNo.localeCompare(b.refNo, "th") * mult;
        case "recipient":
          return a.recipient.localeCompare(b.recipient, "th") * mult;
        case "channel":
          return a.channel.localeCompare(b.channel, "th") * mult;
        case "amount":
          return (a.amount - b.amount) * mult;
        case "status":
          return a.status.localeCompare(b.status) * mult;
        default:
          return 0;
      }
    });
  }, [items, sortState]);

  const handlePendingClick = (id: string) => {
    if (onApprove) {
      onApprove(id);
    } else if (onToggleStatus) {
      onToggleStatus(id);
    }
  };

  const mobileTotalPages = Math.max(
    1,
    Math.ceil(sortedItems.length / mobilePageSize)
  );
  const safeMobilePage = Math.min(mobilePage, mobileTotalPages);
  const mobileItems = sortedItems.slice(
    (safeMobilePage - 1) * mobilePageSize,
    safeMobilePage * mobilePageSize
  );

  return (
    <div className="min-h-60 lg:min-h-85 rounded-xl border border-gray-200 bg-white overflow-hidden">
      {/* Mobile / Tablet Card Grid + Pagination (< lg) */}
      <div className="lg:hidden">
        {sortedItems.length === 0 ? (
          <div className="py-14 text-center text-sm text-gray-400">
            ไม่พบรายการโอนเงิน
          </div>
        ) : (
          <div className="space-y-4 p-3 sm:p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {mobileItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-gray-200/80 bg-white p-3.5 shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-xs font-semibold text-gray-900">
                        {item.refNo}
                      </p>
                      <p className="text-[11px] text-gray-400">{item.date}</p>
                    </div>
                    {item.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => handlePendingClick(item.id)}
                        className="shrink-0 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
                      >
                        <Badge
                          size="sm"
                          className="justify-center gap-1 rounded-full border border-amber-400 bg-amber-50/60 px-2.5 py-0.5 text-[11px] font-normal whitespace-nowrap text-amber-600 transition-colors hover:bg-amber-100 [&>svg]:text-amber-500"
                          suffixIcon={<RotateCw className="size-3" />}
                        >
                          รอตรวจสอบ
                        </Badge>
                      </button>
                    ) : (
                      <Badge
                        size="sm"
                        className="shrink-0 justify-center gap-1 rounded-full border border-emerald-400 bg-emerald-50/60 px-2.5 py-0.5 text-[11px] font-normal whitespace-nowrap text-emerald-700 [&>svg]:text-emerald-600"
                        suffixIcon={<CheckCircle2 className="size-3" />}
                      >
                        อนุมัติแล้ว
                      </Badge>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {item.recipient}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {item.channel}
                      {item.category ? ` • ${item.category}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-2">
                    <span className="text-[11px] text-gray-400">ยอดสุทธิ</span>
                    <span className="text-sm font-bold text-emerald-800">
                      ฿
                      {item.amount.toLocaleString("th-TH", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>
              ))}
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
      <TableRoot fullBleed className="w-full min-w-190 table-fixed border-0">
        <TableHeader className="bg-anyprimary-green-700 text-white [&_th]:border-none [&_th]:text-sm [&_th]:font-medium [&_th]:text-white [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl">
          <TableRow>
            <TableHead className="w-[13%] px-4 text-center whitespace-nowrap">
              <SortableHeader
                label="วันที่"
                sortKey="date"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="center"
              />
            </TableHead>
            <TableHead className="w-[16%] px-4 text-center whitespace-nowrap">
              <SortableHeader
                label="หมายเลขอ้างอิง"
                sortKey="refNo"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="center"
              />
            </TableHead>
            <TableHead className="w-[27%] px-4 text-left whitespace-nowrap">
              <SortableHeader
                label="ผู้รับโอน"
                sortKey="recipient"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="left"
              />
            </TableHead>
            <TableHead className="w-[15%] px-4 text-left whitespace-nowrap">
              <SortableHeader
                label="ช่องทาง"
                sortKey="channel"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="left"
              />
            </TableHead>
            <TableHead className="w-[14%] px-4 text-right whitespace-nowrap">
              <SortableHeader
                label="ยอดสุทธิ"
                sortKey="amount"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="right"
              />
            </TableHead>
            <TableHead className="w-[15%] px-4 text-center whitespace-nowrap">
              <SortableHeader
                label="สถานะ / การจัดการ"
                sortKey="status"
                activeSort={sortState}
                onToggle={handleToggleSort}
                align="center"
              />
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {sortedItems.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={6}
                className="py-16 text-center text-sm text-gray-400"
              >
                ไม่พบรายการโอนเงิน
              </TableCell>
            </TableRow>
          ) : (
            sortedItems.map((item) => (
              <TableRow
                key={item.id}
                className="border-b border-gray-100 last:border-b-0 [&>td]:border-gray-100 not-last:*:border-0 transition-colors hover:bg-gray-50/70"
              >
                <TableCell className="px-4 text-center text-sm font-normal whitespace-nowrap text-gray-800">
                  {item.date}
                </TableCell>
                <TableCell className="px-4 text-center font-mono text-sm font-normal whitespace-nowrap text-gray-800">
                  {item.refNo}
                </TableCell>
                <TableCell className="px-4 text-left">
                  <div className="truncate text-sm font-medium text-gray-900">
                    {item.recipient}
                  </div>
                  {item.category && (
                    <div className="mt-0.5 truncate text-xs font-normal text-gray-400">
                      {item.category}
                    </div>
                  )}
                </TableCell>
                <TableCell className="truncate px-4 text-left text-sm font-normal whitespace-nowrap text-gray-700">
                  {item.channel}
                </TableCell>
                <TableCell className="px-4 text-right text-sm font-semibold whitespace-nowrap text-gray-900">
                  ฿
                  {item.amount.toLocaleString("th-TH", {
                    minimumFractionDigits: 2,
                  })}
                </TableCell>
                <TableCell className="px-4 text-center whitespace-nowrap">
                  {item.status === "pending" ? (
                    <button
                      type="button"
                      onClick={() => handlePendingClick(item.id)}
                      className="cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
                    >
                      <Badge
                        size="sm"
                        className="w-28 justify-center gap-1.5 rounded-full border border-amber-400 bg-amber-50/60 px-3 py-1 text-[11px] font-normal whitespace-nowrap text-amber-600 transition-colors hover:bg-amber-100 [&>svg]:text-amber-500"
                        suffixIcon={<RotateCw className="size-3" />}
                      >
                        รอตรวจสอบ
                      </Badge>
                    </button>
                  ) : (
                    <span className="inline-flex cursor-default">
                      <Badge
                        size="sm"
                        className="w-28 justify-center gap-1.5 rounded-full border border-emerald-400 bg-emerald-50/60 px-3 py-1 text-[11px] font-normal whitespace-nowrap text-emerald-700 [&>svg]:text-emerald-600"
                        suffixIcon={<CheckCircle2 className="size-3" />}
                      >
                        อนุมัติแล้ว
                      </Badge>
                    </span>
                  )}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </TableRoot>
      </div>
    </div>
  );
};

export default TableTransfers;
