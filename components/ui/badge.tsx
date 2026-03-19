interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
  className?: string;
}

const variantStyles = {
  default: "bg-slate-100/90 text-slate-600 border border-slate-200/80",
  success: "bg-green-primary/10 text-green-primary border border-green-primary/10",
  warning: "bg-yellow-accent/20 text-yellow-700 border border-yellow-accent/30",
  danger: "bg-red-alert/10 text-red-alert border border-red-alert/15",
  info: "bg-blue-50 text-blue-600 border border-blue-100",
};

export default function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-[0.72rem] font-semibold tracking-wide ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
