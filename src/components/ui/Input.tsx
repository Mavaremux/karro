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
            "min-h-[44px] w-full rounded-xl border bg-card-2 px-3.5 text-base sm:text-sm text-fg placeholder:text-mute/60",
            "focus:border-brand focus:outline-none transition-colors",
            error ? "border-bad" : "border-line",
            className
          )}
          aria-invalid={error ? true : undefined}
          aria-describedby={id && (error ? `${id}-error` : hint ? `${id}-hint` : undefined)}
          {...props}
        />
        {error ? (
          <span id={id && `${id}-error`} className="text-xs text-bad">{error}</span>
        ) : hint ? (
          <span id={id && `${id}-hint`} className="text-xs text-mute">{hint}</span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = "Input";
