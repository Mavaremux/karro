"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/Input";

export function CampoClave({
  id,
  label,
  nueva,
}: {
  id: string;
  label: string;
  /** Le dice al gestor de contraseñas si debe proponer una nueva. */
  nueva?: boolean;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        name={id}
        label={label}
        type={visible ? "text" : "password"}
        autoComplete={nueva ? "new-password" : "current-password"}
        autoCapitalize="none"
        spellCheck={false}
        required
        maxLength={72}
        className="pr-12"
      />
      <button
        type="button"
        aria-label={`Mostrar ${label.toLowerCase()}`}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute right-0 bottom-0 flex h-11 w-11 items-center justify-center text-mute hover:text-fg"
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </button>
    </div>
  );
}
