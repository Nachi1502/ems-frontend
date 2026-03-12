import { forwardRef } from "react";

type BadgeVariant = "default" | "primary" | "secondary" | "success" | "danger";

const variantStyles: Record<BadgeVariant, string> = {
  default:
    "bg-background/80 text-foreground border-border",
  primary:
    "bg-[var(--primary)]/10 text-[var(--primary)] border-transparent",
  secondary:
    "bg-[var(--secondary)]/10 text-foreground-muted border-transparent",
  success:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-transparent",
  danger:
    "bg-[var(--danger)]/10 text-[var(--danger)] border-transparent",
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className = "", variant = "default", ...props }, ref) => (
    <span
      ref={ref}
      className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
      {...props}
    />
  )
);
Badge.displayName = "Badge";
