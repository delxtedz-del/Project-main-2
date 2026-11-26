import { cn } from "@/utils/cn";
import type { ComponentProps } from "react";

export function Skeleton({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "h-3 rounded-full bg-[linear-gradient(90deg,#d4d4d8_0%,#f4f4f5_50%,#d4d4d8_100%)] bg-[length:200%_100%] animate-skeleton-shimmer",
        className
      )}
      {...props}
    />
  );
}
