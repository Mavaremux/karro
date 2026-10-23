import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "md" | "lg" | "sm";
  isLoading?: boolean;
}

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  disabled,
  isLoading,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-bold transition-colors select-none focus:outline-none disabled:opacity-50 disabled:pointer-events-none rounded-xl";

  const sizeStyles = {
    sm: "min-h-[38px] px-3 text-xs",
    md: "min-h-[44px] px-4 py-2.5 text-sm",
    lg: "min-h-[48px] px-5 py-3 text-base",
  };

  const variantStyles = {
    // Primario: fondo brand naranja con texto negro (sección 3)
    primary: "bg-brand text-black hover:bg-brand-hover active:bg-brand-hover",
    // Secundario: borde line con texto fg
    secondary: "border border-line bg-card text-fg hover:bg-card-2 active:bg-card-2",
    danger: "bg-bad text-white hover:opacity-90 active:opacity-90",
    ghost: "bg-transparent text-mute hover:text-fg hover:bg-card-2",
  };

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
          <span>Cargando…</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
