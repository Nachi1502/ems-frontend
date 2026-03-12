import { forwardRef } from "react";

type LoaderSize = "sm" | "md" | "lg";

const sizeClasses: Record<LoaderSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-2",
  lg: "h-12 w-12 border-[3px]",
};

export interface LoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: LoaderSize;
}

export const Loader = forwardRef<HTMLDivElement, LoaderProps>(
  ({ className = "", size = "md", ...props }, ref) => (
    <div
      ref={ref}
      role="status"
      aria-label="Loading"
      className={`inline-block animate-spin rounded-full border-[var(--primary)] border-t-transparent ${sizeClasses[size]} ${className}`}
      {...props}
    />
  )
);
Loader.displayName = "Loader";

export function LoaderScreen({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="flex min-h-[12rem] flex-col items-center justify-center gap-4">
      <Loader size="lg" />
      <p className="text-sm text-foreground-muted">{message}</p>
    </div>
  );
}
