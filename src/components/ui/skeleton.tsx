import { forwardRef } from "react";

export const Skeleton = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    className={`animate-pulse rounded-lg bg-[var(--input)] ${className}`}
    aria-hidden="true"
    {...props}
  />
));
Skeleton.displayName = "Skeleton";

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b border-border">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="p-6 align-middle">
          <Skeleton className="h-5 w-full max-w-[8rem]" />
        </td>
      ))}
    </tr>
  );
}

export function TableBodySkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRowSkeleton key={i} cols={cols} />
      ))}
    </>
  );
}
