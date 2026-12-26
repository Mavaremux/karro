"use client";

import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  AIRE_ACONDICIONADO,
  CANTIDAD_DUENOS,
  CONDICION_TAGS,
  ESTADO_CAUCHOS,
  LLAVES_OPCIONES,
  MAX_COLOR,
  PAPELES_OPCIONES,
} from "@/lib/constants";
import type { Errores } from "@/lib/validators";
import type { EspecificacionesExtra } from "@/types/vehiculo";

interface Props {
  valores: EspecificacionesExtra;
  onChange: (cambio: Partial<EspecificacionesExtra>) => void;
  errores: Errores;
}

/** Lo usan Publicar y Editar. */
export function CamposEspecificacionesExtra({ valores, onChange, errores }: Props) {
  return (
    <section
      aria-labelledby="detalles-confianza"
      className="flex flex-col gap-4 rounded-xl border border-line p-3.5"
    >
      <h2 id="detalles-confianza" className="text-sm font-bold text-fg">
        Detalles de confianza
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Obligatorio
          id="estado_cauchos"
          label="Estado de los cauchos *"
          error={errores.estado_cauchos}
          opciones={ESTADO_CAUCHOS}
          valor={valores.estado_cauchos}
          onElegir={(estado_cauchos) => onChange({ estado_cauchos })}
        />
        <Obligatorio
          id="aire_acondicionado"
          label="Aire acondicionado *"
          error={errores.aire_acondicionado}
          opciones={AIRE_ACONDICIONADO}
          valor={valores.aire_acondicionado}
          onElegir={(aire_acondicionado) => onChange({ aire_acondicionado })}
        />
        <Obligatorio
          id="cantidad_duenos"
          label="Dueños anteriores *"
          error={errores.cantidad_duenos}
          opciones={CANTIDAD_DUENOS}
          valor={valores.cantidad_duenos}
          onElegir={(cantidad_duenos) => onChange({ cantidad_duenos })}
        />
        <Obligatorio
          id="papeles"
          label="Papeles / Título *"
          error={errores.papeles}
          opciones={PAPELES_OPCIONES}
          valor={valores.papeles}
          onElegir={(papeles) => onChange({ papeles })}
        />
        <Obligatorio
          id="llaves"
          label="Llaves *"
          error={errores.llaves}
          opciones={LLAVES_OPCIONES}
          valor={valores.llaves}
          onElegir={(llaves) => onChange({ llaves })}
        />
        <Input
          id="color"
          label="Color exterior *"
          required
          error={errores.color}
          maxLength={MAX_COLOR}
          autoComplete="off"
          value={valores.color ?? ""}
          onChange={(e) => onChange({ color: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-line pt-4">
        <h3 className="text-sm font-bold text-fg">
          Más detalles <span className="font-normal text-mute">(opcional)</span>
        </h3>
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
        <Input
          id="placa_ultimo_digito"
          label="Último carácter de la placa"
          type="text"
          maxLength={1}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
          placeholder="Ej. 8 o D"
          className="uppercase placeholder:normal-case"
          error={errores.placa_ultimo_digito}
          hint="Solo el último carácter (letra o número). Por seguridad, nunca ingreses la placa completa."
          value={valores.placa_ultimo_digito ?? ""}
          onChange={(e) => onChange({ placa_ultimo_digito: e.target.value.toUpperCase() })}
        />
      </div>
    </section>
  );
}

/** Select que devuelve el valor con su tipo original (llaves es número). */
function Obligatorio<T extends string | number>({
  id,
  label,
  error,
  opciones,
  valor,
  onElegir,
}: {
  id: string;
  label: string;
  error?: string;
  opciones: readonly { value: T; label: string }[];
  valor: T | null;
  onElegir: (valor: T | null) => void;
}) {
  return (
    <Select
      id={id}
      label={label}
      required
      error={error}
      options={opciones}
      value={valor ?? ""}
      onChange={(e) => onElegir(opciones.find((o) => String(o.value) === e.target.value)?.value ?? null)}
    />
  );
}
