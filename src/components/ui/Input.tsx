import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, className, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-mute">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            // text-base en móvil previene el zoom forzado en iOS Safari; sm:text-sm en pantallas mayores
            "min-h-[44px] w-full rounded-xl border border-line bg-card-2 px-3.5 text-base sm:text-sm text-fg placeholder:text-mute/60",
            "focus:border-brand focus:outline-none transition-colors",
            error && "border-bad focus:border-bad",
            className
          )}
          {...props}
        />
        {error ? (
          <span className="text-xs text-bad">{error}</span>
        ) : hint ? (
          <span className="text-xs text-mute">{hint}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
