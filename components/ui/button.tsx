"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { motion } from "framer-motion";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variantStyles: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-green-light via-green-primary to-green-dark text-white shadow-[0_1px_2px_rgba(0,0,0,0.08),0_16px_30px_rgba(0,135,81,0.28)] hover:shadow-[0_1px_2px_rgba(0,0,0,0.08),0_22px_36px_rgba(0,135,81,0.34)]",
  secondary:
    "bg-white/95 text-green-dark font-bold border border-white/80 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_12px_26px_rgba(15,23,42,0.12)] hover:shadow-[0_1px_2px_rgba(0,0,0,0.08),0_16px_32px_rgba(15,23,42,0.16)]",
  outline:
    "border border-border/80 bg-white/90 text-foreground hover:bg-surface hover:border-green-primary/30 shadow-[0_8px_18px_-16px_rgba(15,23,42,0.55)]",
  ghost: "text-muted hover:text-foreground hover:bg-white/80",
  danger:
    "bg-gradient-to-b from-red-alert to-red-700 text-white shadow-[0_1px_2px_rgba(0,0,0,0.1),0_4px_12px_rgba(232,17,45,0.25)]",
};

const sizeStyles: Record<Size, string> = {
  sm: "px-3.5 py-2 text-[0.8125rem] rounded-xl",
  md: "px-5 py-3 text-sm rounded-2xl",
  lg: "px-8 py-4 text-[0.9375rem] rounded-[1.35rem]",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      disabled,
      children,
      className = "",
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
        whileTap={{ scale: disabled || loading ? 1 : 0.97 }}
        className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-primary/40 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        disabled={disabled || loading}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        )}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
export default Button;
