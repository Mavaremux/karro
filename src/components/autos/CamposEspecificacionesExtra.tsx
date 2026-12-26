"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  DIGITOS_PLACA,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  MAX_COLOR,
  PAPELES_OPCIONES,
} from "@/lib/constants";
import type { EspecificacionesExtra } from "@/types/vehiculo";

interface Props {
  valores: EspecificacionesExtra;
  onChange: (cambio: Partial<EspecificacionesExtra>) => void;
}

/** Lo usan Publicar y Editar. Cerrado por defecto salvo que ya haya datos. */
export function CamposEspecificacionesExtra({ valores, onChange }: Props) {
  const [abiertoInicial] = useState(() =>
    Object.values(valores).some((v) => (Array.isArray(v) ? v.length > 0 : v !== null && v !== ""))
  );

  return (
    <details open={abiertoInicial} className="group rounded-xl border border-line">
      <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-2 px-3.5 text-sm font-bold text-fg [&::-webkit-details-marker]:hidden">
        Detalles de confianza (opcional)
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="shrink-0 text-mute transition-transform group-open:rotate-180"
        />
      </summary>

      <div className="flex flex-col gap-4 border-t border-line p-3.5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Opcional
            id="estado_cauchos"
            label="Estado de los cauchos"
            opciones={ESTADO_CAUCHOS}
            valor={valores.estado_cauchos}
            onElegir={(estado_cauchos) => onChange({ estado_cauchos })}
          />
          <Opcional
            id="aire_acondicionado"
            label="Aire acondicionado"
            opciones={AIRE_ACONDICIONADO}
            valor={valores.aire_acondicionado}
            onElegir={(aire_acondicionado) => onChange({ aire_acondicionado })}
          />
          <Opcional
            id="cantidad_duenos"
            label="Dueños anteriores"
            opciones={CANTIDAD_DUENOS}
            valor={valores.cantidad_duenos}
            onElegir={(cantidad_duenos) => onChange({ cantidad_duenos })}
          />
          <Opcional
            id="papeles"
            label="Papeles / Título"
            opciones={PAPELES_OPCIONES}
            valor={valores.papeles}
            onElegir={(papeles) => onChange({ papeles })}
          />
          <Opcional
            id="llaves"
            label="Llaves"
            opciones={LLAVES_OPCIONES}
            valor={valores.llaves}
            onElegir={(llaves) => onChange({ llaves })}
          />
          <Input
            id="color"
            label="Color exterior"
            maxLength={MAX_COLOR}
            autoComplete="off"
            value={valores.color ?? ""}
            onChange={(e) => onChange({ color: e.target.value })}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Opcional
            id="placa_ultimo_digito"
            label="Último dígito de placa (0–9)"
            opciones={DIGITOS_PLACA}
            valor={valores.placa_ultimo_digito}
            onElegir={(placa_ultimo_digito) => onChange({ placa_ultimo_digito })}
          />
          <p className="text-xs text-mute">Por seguridad, nunca ingreses la placa completa.</p>
        </div>

        <fieldset>
          <legend className="mb-2 text-xs font-semibold tracking-wider text-mute uppercase">Condición</legend>
          <div className="grid grid-cols-2 gap-2">
            {CONDICION_TAGS.map(({ value, label }) => {
              const activo = valores.condicion_tags.includes(value);
              return (
                <Chip
                  key={value}
                  selected={activo}
                  aria-pressed={activo}
                  onClick={() =>
                    onChange({
                      condicion_tags: activo
                        ? valores.condicion_tags.filter((t) => t !== value)
                        : [...valores.condicion_tags, value],
                    })
                  }
                >
                  {label}
                </Chip>
              );
            })}
          </div>
        </fieldset>
      </div>
    </details>
  );
}

/** Select que devuelve el valor con su tipo original, o null para "Sin especificar". */
function Opcional<T extends string | number>({
  id,
  label,
  opciones,
  valor,
  onElegir,
}: {
  id: string;
  label: string;
  opciones: readonly { value: T; label: string }[];
  valor: T | null;
  onElegir: (valor: T | null) => void;
}) {
  return (
    <Select
      id={id}
      label={label}
      placeholderOption=""
      options={[{ value: "", label: "Sin especificar" }, ...opciones]}
      value={valor ?? ""}
      onChange={(e) => onElegir(opciones.find((o) => String(o.value) === e.target.value)?.value ?? null)}
    />
  );
}
