"use client";

import { Input } from "@/components/tailgrids/core/input";
import { cn } from "@/utils/cn";
import { Search, X } from "lucide-react";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  autoFocus?: boolean;
  className?: string;
  inputClassName?: string;
}

/**
 * Reusable pill-shaped search input with a leading search icon and clear button.
 */
export function SearchInput({
  value,
  onChange,
  placeholder = "ค้นหา...",
  ariaLabel = "ค้นหา",
  autoFocus = false,
  className,
  inputClassName,
}: SearchInputProps) {
  return (
    <div className={cn("relative flex items-center", className)}>
      <Search className="pointer-events-none absolute left-3.5 size-4 text-gray-400" />
      <Input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        autoFocus={autoFocus}
        className={cn(
          "h-10.5 w-full rounded-full border-gray-200 bg-white pr-9 pl-10 text-sm text-black shadow-xs placeholder:text-gray-400 hover:border-anyprimary-green-700 focus:border-anyprimary-green-700 focus:ring-anyprimary-green-700/15",
          inputClassName
        )}
      />
      {value && (
        <button
          type="button"
          aria-label="ล้างคำค้นหา"
          onClick={() => onChange("")}
          className="absolute right-3 flex size-5 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X className="size-3.5" />
        </button>
      )}
    </div>
  );
}
