"use client";

import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { actualizarVehiculo } from "@/app/mis-autos/actions";
import { AvisoFotosConcesionario } from "@/components/publicar/AvisoFotosConcesionario";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { CIUDADES, COMBUSTIBLES, TRANSMISIONES } from "@/lib/constants";
import { enfocarPrimerError } from "@/lib/utils";
import { edicionSchema, erroresPorCampo } from "@/lib/validators";
import type { EspecificacionesExtra, Perfil, Vehiculo } from "@/types/vehiculo";
import { CamposEspecificacionesExtra } from "./CamposEspecificacionesExtra";
import { OrdenadorFotos } from "./OrdenadorFotos";

export type AutoEditable = Pick<
  Vehiculo,
  | "id"
  | "marca"
  | "modelo"
  | "anio"
  | "precio_usd"
  | "km"
  | "transmision"
  | "combustible"
  | "ciudad"
  | "descripcion"
  | "whatsapp"
  | "imagenes"
> &
  EspecificacionesExtra;

const SIN_ESPECIFICAR = { value: "", label: "Sin especificar" };

interface Props {
  auto: AutoEditable;
  tipoCuenta: Perfil["tipo"];
  maxFotos: number;
}

export function EditarForm({ auto, tipoCuenta, maxFotos }: Props) {
  const [campos, setCampos] = useState({
    precio: String(auto.precio_usd),
    km: auto.km === null ? "" : String(auto.km),
    transmision: auto.transmision ?? "",
    combustible: auto.combustible ?? "",
    ciudad: auto.ciudad,
    whatsapp: auto.whatsapp,
    descripcion: auto.descripcion ?? "",
  });
  const [extras, setExtras] = useState<EspecificacionesExtra>({
    estado_cauchos: auto.estado_cauchos,
    aire_acondicionado: auto.aire_acondicionado,
    cantidad_duenos: auto.cantidad_duenos,
    papeles: auto.papeles,
    llaves: auto.llaves,
    color: auto.color,
    placa_ultimo_digito: auto.placa_ultimo_digito,
    condicion_tags: auto.condicion_tags,
  });
  const [fotos, setFotos] = useState(auto.imagenes);
  const [subiendo, setSubiendo] = useState(false);
  const fotosCambiadas = fotos.length !== auto.imagenes.length || fotos.some((url, i) => url !== auto.imagenes[i]);
  const [intentado, setIntentado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  const cambiar =
    (clave: keyof typeof campos) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setCampos((previo) => ({ ...previo, [clave]: e.target.value }));

  const datos = {
    precio_usd: campos.precio ? Number(campos.precio) : undefined,
    km: campos.km ? Number(campos.km) : undefined,
    transmision: campos.transmision || undefined,
    combustible: campos.combustible || undefined,
    ciudad: campos.ciudad,
    whatsapp: campos.whatsapp,
    descripcion: campos.descripcion,
    ...extras,
    imagenes: fotosCambiadas ? fotos : undefined,
  };
  // Los errores aparecen al primer intento y desde ahí se corrigen en vivo.
  const { success: valido, error: invalido } = edicionSchema.safeParse(datos);
  const errores = intentado ? erroresPorCampo(invalido) : {};
  const mensaje =
    error ??
    (intentado && !valido
      ? (errores.imagenes ?? errores.descripcion ?? "Revisa los campos marcados en rojo.")
      : null);

  function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pendiente || subiendo) return;
    setError(null);
    if (!valido) {
      setIntentado(true);
      enfocarPrimerError(e.currentTarget);
      return;
    }
    iniciar(async () => {
      try {
        // Si todo sale bien, la acción redirige a la ficha con los datos nuevos.
        setError(await actualizarVehiculo(auto.id, datos));
      } catch (err) {
        unstable_rethrow(err);
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-line bg-card p-4">
      {/* Fuera del <form>: el aviso abre un modal con su propio formulario. */}
      <div className="flex flex-col gap-1">
        <OrdenadorFotos
          fotos={fotos}
          onChange={setFotos}
          cambiado={fotosCambiadas}
          maxFotos={maxFotos}
          onSubiendo={setSubiendo}
        />
        <AvisoFotosConcesionario tipoCuenta={tipoCuenta} fotos={fotos.length} />
      </div>
      <form noValidate onSubmit={guardar} className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4">
        <Input
          id="precio"
          error={errores.precio_usd}
          label="Precio (USD) *"
          type="number"
          inputMode="numeric"
          min="1"
          required
          value={campos.precio}
          onChange={cambiar("precio")}
        />
        <Input
          id="km"
          error={errores.km}
          label="Kilometraje"
          type="number"
          inputMode="numeric"
          min="0"
          value={campos.km}
          onChange={cambiar("km")}
        />
        <Select
          id="transmision"
          label="Transmisión"
          placeholderOption=""
          options={[SIN_ESPECIFICAR, ...TRANSMISIONES]}
          value={campos.transmision}
          onChange={cambiar("transmision")}
        />
        <Select
          id="combustible"
          label="Combustible"
          placeholderOption=""
          options={[SIN_ESPECIFICAR, ...COMBUSTIBLES]}
          value={campos.combustible}
          onChange={cambiar("combustible")}
        />
      </div>
      <Select
        id="ciudad"
        error={errores.ciudad}
        label="Ciudad *"
        required
        options={CIUDADES}
        value={campos.ciudad}
        onChange={cambiar("ciudad")}
      />
      <Input
        id="whatsapp"
        error={errores.whatsapp}
        label="WhatsApp *"
        type="tel"
        inputMode="tel"
        required
        value={campos.whatsapp}
        onChange={cambiar("whatsapp")}
      />
      <CamposEspecificacionesExtra
        valores={extras}
        errores={errores}
        onChange={(cambio) => setExtras((previo) => ({ ...previo, ...cambio }))}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="descripcion" className="text-xs font-semibold tracking-wider text-mute uppercase">
          Descripción
        </label>
        <textarea
          id="descripcion"
          rows={4}
          maxLength={500}
          value={campos.descripcion}
          onChange={cambiar("descripcion")}
          className="w-full resize-none rounded-xl border border-line bg-card-2 p-3.5 text-base text-fg focus:border-brand focus:outline-none sm:text-sm"
        />
        <span className="text-right text-xs text-mute tabular-nums">{campos.descripcion.length}/500</span>
      </div>
      {mensaje && (
        <p role="alert" className="rounded-xl border border-bad/30 bg-bad/10 p-3.5 text-sm text-bad">
          {mensaje}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/mis-autos"
          className="flex min-h-[48px] items-center justify-center rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2"
        >
          Cancelar
        </Link>
        <Button type="submit" size="lg" className="px-2 text-sm whitespace-nowrap" disabled={pendiente || subiendo}>
          {pendiente ? "Guardando…" : subiendo ? "Subiendo fotos…" : "Guardar cambios"}
        </Button>
      </div>
      </form>
    </div>
  );
}
