import { forwardRef } from "react";

/**
 * Standard page layout: max-w-7xl, p-6, gap-6 for content.
 */
export const PageContainer = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div
    ref={ref}
    className={`mx-auto w-full max-w-7xl p-6 ${className}`}
    {...props}
  />
));
PageContainer.displayName = "PageContainer";

/**
 * Grid with consistent gap-6 for section spacing.
 */
export const PageGrid = forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className = "", ...props }, ref) => (
  <div ref={ref} className={`grid gap-6 ${className}`} {...props} />
));
PageGrid.displayName = "PageGrid";
