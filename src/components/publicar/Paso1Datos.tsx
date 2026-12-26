import { MARCAS, CIUDADES, TRANSMISIONES, COMBUSTIBLES, ANIO_MIN, ANIO_MAX } from "@/lib/constants";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { CamposEspecificacionesExtra } from "@/components/autos/CamposEspecificacionesExtra";
import type { EspecificacionesExtra } from "@/types/vehiculo";

export interface DatosVehiculoPaso1 {
  marca: string;
  modelo: string;
  anio: number;
  precio_usd: number;
  km: number | undefined;
  transmision: "manual" | "automatica" | undefined;
  combustible: "gasolina" | "diesel" | "hibrido" | "electrico" | "gas" | undefined;
  ciudad: string;
}

interface Paso1Props {
  datos: Partial<DatosVehiculoPaso1>;
  onChange: (nuevosDatos: Partial<DatosVehiculoPaso1>) => void;
  extras: EspecificacionesExtra;
  onExtras: (cambio: Partial<EspecificacionesExtra>) => void;
  onSiguiente: () => void;
}

export function Paso1Datos({ datos, onChange, extras, onExtras, onSiguiente }: Paso1Props) {
  // Lista de años disponibles desde el máximo hacia atrás hasta 1950
  const anios = Array.from(
    { length: ANIO_MAX - ANIO_MIN + 1 },
    (_, i) => ANIO_MAX - i
  );

  const valido =
    Boolean(datos.marca) &&
    Boolean(datos.modelo?.trim()) &&
    Boolean(datos.anio && datos.anio >= 1950 && datos.anio <= 2100) &&
    Boolean(datos.precio_usd && datos.precio_usd > 0) &&
    Boolean(datos.ciudad);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Marca */}
        <Select
          id="marca"
          label="Marca *"
          options={MARCAS}
          value={datos.marca || ""}
          onChange={(e) => onChange({ marca: e.target.value })}
        />

        {/* Modelo */}
        <Input
          id="modelo"
          label="Modelo *"
          placeholder="Ej: Corolla, Yaris, Hilux"
          value={datos.modelo || ""}
          onChange={(e) => onChange({ modelo: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Año */}
        <Select
          id="anio"
          label="Año *"
          options={anios.map((a) => ({ value: a, label: String(a) }))}
          value={datos.anio || ""}
          onChange={(e) => onChange({ anio: Number(e.target.value) })}
        />

        {/* Precio en USD */}
        <Input
          id="precio"
          label="Precio (USD) *"
          type="number"
          inputMode="numeric"
          min="1"
          placeholder="Ej: 6500"
          value={datos.precio_usd || ""}
          onChange={(e) =>
            onChange({
              precio_usd: e.target.value ? Number(e.target.value) : undefined,
            })
          }
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Kilometraje */}
        <Input
          id="km"
          label="Kilometraje"
          type="number"
          inputMode="numeric"
          min="0"
          placeholder="Ej: 85000"
          value={datos.km !== undefined ? datos.km : ""}
          onChange={(e) =>
            onChange({
              km: e.target.value !== "" ? Number(e.target.value) : undefined,
            })
          }
        />

        {/* Ciudad */}
        <Select
          id="ciudad"
          label="Ciudad *"
          options={CIUDADES}
          value={datos.ciudad || ""}
          onChange={(e) => onChange({ ciudad: e.target.value })}
        />
      </div>

      {/* Transmisión con Chips */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-mute">
          Transmisión
        </label>
        <div className="grid grid-cols-2 gap-2">
          {TRANSMISIONES.map((t) => (
            <Chip
              key={t.value}
              selected={datos.transmision === t.value}
              onClick={() =>
                onChange({
                  transmision:
                    datos.transmision === t.value ? undefined : t.value,
                })
              }
            >
              {t.label}
            </Chip>
          ))}
        </div>
      </div>

      {/* Combustible con Chips */}
      <div className="flex flex-col gap-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-mute">
          Combustible
        </label>
        <div className="grid grid-cols-3 gap-2">
          {COMBUSTIBLES.map((c) => (
            <Chip
              key={c.value}
              selected={datos.combustible === c.value}
              onClick={() =>
                onChange({
                  combustible:
                    datos.combustible === c.value ? undefined : c.value,
                })
              }
            >
              {c.label}
            </Chip>
          ))}
        </div>
      </div>

      <CamposEspecificacionesExtra valores={extras} onChange={onExtras} />

      {/* Botón Siguiente */}
      <Button
        className="mt-3 w-full"
        size="lg"
        disabled={!valido}
        onClick={onSiguiente}
      >
        Continuar a Fotos
      </Button>
    </div>
  );
}
