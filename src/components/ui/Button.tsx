import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Spinner } from "./Spinner";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "border border-white/10 bg-primary text-primary-foreground hover:bg-accent shadow-[0_14px_34px_-18px_rgba(180,67,76,0.95)]",
  secondary:
    "border border-border bg-surface-2 text-foreground hover:border-border-strong hover:bg-muted",
  ghost: "border border-transparent bg-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground",
  danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
  success: "border border-success/40 bg-success/10 text-success hover:bg-success/20",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 gap-1.5 px-3 text-[0.8125rem]",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-11 gap-2 px-5 text-[0.9375rem]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  className,
  children,
  disabled,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center rounded-lg font-medium whitespace-nowrap select-none",
        "transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out",
        "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner className="size-4" /> : icon}
      {children}
      {iconRight}
    </button>
  );
}
