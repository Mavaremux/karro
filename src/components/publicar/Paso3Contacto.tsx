import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

interface Paso3Props {
  whatsapp: string;
  descripcion: string;
  onChange: (campo: { whatsapp?: string; descripcion?: string }) => void;
  onSubmit: () => void;
  onAtras: () => void;
  cargando: boolean;
}

export function Paso3Contacto({
  whatsapp,
  descripcion,
  onChange,
  onSubmit,
  onAtras,
  cargando,
}: Paso3Props) {
  const whatsappValido = whatsapp.trim().length >= 7;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <Input
          id="whatsapp"
          label="Número de WhatsApp *"
          type="tel"
          inputMode="tel"
          placeholder="Ej: +58 412 1234567"
          value={whatsapp}
          hint="Los compradores te contactarán directamente a este número."
          onChange={(e) => onChange({ whatsapp: e.target.value })}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="descripcion"
          className="text-xs font-semibold uppercase tracking-wider text-mute"
        >
          Descripción (opcional)
        </label>
        <textarea
          id="descripcion"
          rows={4}
          maxLength={500}
          placeholder="Mantenimiento al día, cauchos nuevos, aire acondicionado, detalles…"
          value={descripcion}
          onChange={(e) => onChange({ descripcion: e.target.value })}
          className="w-full resize-none rounded-xl border border-line bg-card-2 p-3.5 text-base sm:text-sm text-fg placeholder:text-mute/60 focus:border-brand focus:outline-none"
        />
        <div className="text-right text-[11px] text-mute">
          {descripcion.length}/500
        </div>
      </div>

      {/* Acciones */}
      <div className="flex gap-3 pt-2">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={onAtras}
          disabled={cargando}
        >
          Atrás
        </Button>
        <Button
          className="flex-1"
          size="lg"
          disabled={!whatsappValido || cargando}
          isLoading={cargando}
          onClick={onSubmit}
        >
          Publicar Auto
        </Button>
      </div>
    </div>
  );
}
