import React from "react";
import { cn } from "@/lib/utils";

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
}

export function Chip({ children, selected, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center justify-center select-none",
        selected
          ? "bg-brand text-black"
          : "bg-card-2 text-mute border border-line hover:text-fg hover:border-mute/50 active:bg-card",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
