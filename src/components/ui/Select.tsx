import React from "react";
import { cn } from "@/lib/utils";

interface SelectOption {
  value: string | number;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: readonly (string | SelectOption)[];
  placeholderOption?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholderOption = "Seleccionar…", className, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider text-mute">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            id={id}
            ref={ref}
            className={cn(
              // text-base en móvil para prevenir zoom en iOS
              "min-h-[44px] w-full appearance-none rounded-xl border bg-card-2 px-3.5 pr-8 text-base sm:text-sm text-fg",
              "focus:border-brand focus:outline-none transition-colors cursor-pointer",
              error ? "border-bad" : "border-line",
              className
            )}
            aria-invalid={error ? true : undefined}
            aria-describedby={error && id ? `${id}-error` : undefined}
            {...props}
          >
            {placeholderOption && (
              <option value="" disabled className="bg-card text-mute">
                {placeholderOption}
              </option>
            )}
            {options.map((opt) => {
              const val = typeof opt === "string" ? opt : opt.value;
              const lbl = typeof opt === "string" ? opt : opt.label;
              return (
                <option key={String(val)} value={val} className="bg-card text-fg">
                  {lbl}
                </option>
              );
            })}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-mute">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
        {error && <span id={id && `${id}-error`} className="text-xs text-bad">{error}</span>}
      </div>
    );
  }
);

Select.displayName = "Select";
