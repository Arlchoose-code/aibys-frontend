"use client";

import { clsx } from "clsx";
import { Loader2 } from "lucide-react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading,
  disabled,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--background)] disabled:opacity-50 disabled:cursor-not-allowed",
        {
          "bg-brand-500 hover:bg-brand-600 text-white focus:ring-brand-500":
            variant === "primary",
          "bg-[var(--surface-2)] hover:bg-[var(--border)] text-[var(--foreground)] focus:ring-[var(--border)]":
            variant === "secondary",
          "hover:bg-[var(--surface-2)] text-[var(--foreground)] focus:ring-[var(--border)]":
            variant === "ghost",
          "bg-red-500/10 hover:bg-red-500/20 text-red-400 focus:ring-red-500":
            variant === "danger",
        },
        {
          "text-xs px-3 py-1.5": size === "sm",
          "text-sm px-4 py-2": size === "md",
          "text-base px-6 py-3": size === "lg",
        },
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}