"use client";

import { forwardRef, type InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-foreground mb-1.5"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={`w-full px-4 py-3.5 rounded-2xl border bg-white/90 text-foreground placeholder:text-muted/60 shadow-[0_12px_30px_-24px_rgba(15,23,42,0.35)] transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-green-primary/10 focus:border-green-primary ${
            error ? "border-red-alert ring-1 ring-red-alert/30" : "border-border/80"
          } ${className}`}
          {...props}
        />
        {error && (
          <p className="mt-1 text-sm text-red-alert">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
