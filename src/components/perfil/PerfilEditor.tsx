"use client";

import Image from "next/image";
import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Camera, Trash2 } from "lucide-react";
import { actualizarPerfil } from "@/app/perfil/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { subirImagen, validarImagen } from "@/lib/cloudinary";
import { MAX_BIO, MAX_NOMBRE_PUBLICO } from "@/lib/constants";
import { TRANSFORMACION_AVATAR, TRANSFORMACION_BANNER, cn, urlImagen } from "@/lib/utils";
import { Avatar } from "./Avatar";

const MAX_MB = 5;
const MS_MAX_SUBIDA = 60_000;

interface Campos {
  nombre_publico: string;
  bio: string;
  avatar_url: string | null;
  banner_url: string | null;
}

type CampoImagen = "avatar_url" | "banner_url";

interface PerfilEditorProps {
  inicial: string;
  guardadoInicial: Campos;
  correo: string;
  concesionario: boolean;
}

export function PerfilEditor({ inicial, guardadoInicial, correo, concesionario }: PerfilEditorProps) {
  const [guardado, setGuardado] = useState(guardadoInicial);
  const [campos, setCampos] = useState(guardadoInicial);
  const [subiendo, setSubiendo] = useState<{ campo: CampoImagen; previa: string } | null>(null);
  const [aviso, setAviso] = useState<{ ok: boolean; texto: string } | null>(null);
  const [pendiente, iniciar] = useTransition();

  const sinGuardar =
    campos.nombre_publico.trim() !== guardado.nombre_publico ||
    campos.bio.trim() !== guardado.bio ||
    campos.avatar_url !== guardado.avatar_url ||
    campos.banner_url !== guardado.banner_url;

  function cambiar(cambio: Partial<Campos>) {
    setAviso(null);
    setCampos((previo) => ({ ...previo, ...cambio }));
  }

  async function elegirFoto(campo: CampoImagen, file: File) {
    const rechazo = validarImagen(file, MAX_MB);
    setAviso(rechazo ? { ok: false, texto: rechazo } : null);
    if (rechazo) return;

    const previa = URL.createObjectURL(file);
    const control = new AbortController();
    const limite = setTimeout(() => control.abort(), MS_MAX_SUBIDA);
    setSubiendo({ campo, previa });
    try {
      cambiar({ [campo]: await subirImagen(file, { maxMB: MAX_MB, signal: control.signal }) });
    } catch (err) {
      setAviso({
        ok: false,
        texto: control.signal.aborted
          ? "La foto tardó demasiado en subir. Revisa tu internet y reintenta."
          : err instanceof Error
            ? err.message
            : "No se pudo subir la foto. Reintenta.",
      });
    } finally {
      clearTimeout(limite);
      setSubiendo(null);
      URL.revokeObjectURL(previa);
    }
  }

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (pendiente || subiendo || !sinGuardar) return;
    const envio = { ...campos, nombre_publico: campos.nombre_publico.trim(), bio: campos.bio.trim() };
    setAviso(null);
    iniciar(async () => {
      try {
        const resultado = await actualizarPerfil(envio);
        if (resultado.ok) setGuardado(envio);
        setAviso(resultado.ok ? { ok: true, texto: "Perfil actualizado" } : { ok: false, texto: resultado.error });
      } catch (err) {
        unstable_rethrow(err); // deja pasar el redirect a /login si venció la sesión
        setAviso({ ok: false, texto: "Sin conexión. Reintenta." });
      }
    });
  }

  const foto = (campo: CampoImagen, transformacion: string) =>
    subiendo?.campo === campo ? subiendo.previa : urlImagen(campos[campo], transformacion);
  const banner = foto("banner_url", TRANSFORMACION_BANNER);
  const avatar = foto("avatar_url", TRANSFORMACION_AVATAR);

  return (
    <form onSubmit={guardar} className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="banner-vacio relative h-36 sm:h-48">
        {banner && <Image src={banner} alt="" fill unoptimized className="object-cover" />}
        <BotonesFoto
          nombre="banner"
          tieneFoto={campos.banner_url !== null}
          deshabilitado={subiendo !== null || pendiente}
          onElegir={(file) => elegirFoto("banner_url", file)}
          onQuitar={() => cambiar({ banner_url: null })}
          className="absolute top-3 right-3"
        />
      </div>

      <div className="relative -mt-12 flex items-end justify-between gap-3 px-4">
        <Avatar foto={avatar} inicial={inicial} className="h-24 w-24 border-4 border-ink text-4xl" />
        <BotonesFoto
          nombre="foto de perfil"
          tieneFoto={campos.avatar_url !== null}
          deshabilitado={subiendo !== null || pendiente}
          onElegir={(file) => elegirFoto("avatar_url", file)}
          onQuitar={() => cambiar({ avatar_url: null })}
        />
      </div>

      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0 text-sm break-all text-mute">{correo}</span>
          <span
            className={cn(
              "rounded-lg border px-2 py-1 text-xs font-bold",
              concesionario ? "border-brand/40 text-brand" : "border-line text-fg"
            )}
          >
            {concesionario ? "Concesionario" : "Particular"}
          </span>
        </div>
        <p role="status" className="text-xs text-mute">
          {subiendo ? "Subiendo foto…" : `Fotos JPG, PNG o WebP de hasta ${MAX_MB} MB.`}
        </p>
        <Input
          id="nombre_publico"
          label="Nombre público"
          autoComplete="name"
          maxLength={MAX_NOMBRE_PUBLICO}
          value={campos.nombre_publico}
          onChange={(e) => cambiar({ nombre_publico: e.target.value })}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className="text-xs font-semibold tracking-wider text-mute uppercase">
            Descripción
          </label>
          <textarea
            id="bio"
            rows={3}
            maxLength={MAX_BIO}
            value={campos.bio}
            onChange={(e) => cambiar({ bio: e.target.value })}
            className="w-full resize-none rounded-xl border border-line bg-card-2 p-3.5 text-base text-fg focus:border-brand focus:outline-none sm:text-sm"
          />
          <span className="self-end text-xs text-mute tabular-nums">
            {campos.bio.length}/{MAX_BIO}
          </span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row-reverse sm:items-center sm:justify-end sm:gap-3">
          <p
            role={aviso && !aviso.ok ? "alert" : "status"}
            className={cn("text-sm", aviso ? (aviso.ok ? "text-good" : "text-bad") : "text-brand")}
          >
            {aviso?.texto ?? (sinGuardar ? "Cambios sin guardar" : "")}
          </p>
          <Button type="submit" disabled={pendiente || subiendo !== null || !sinGuardar}>
            {pendiente ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
        <p className="text-xs text-mute">Próximamente podrás compartir tu perfil público.</p>
      </div>
    </form>
  );
}

function BotonesFoto({
  nombre,
  tieneFoto,
  deshabilitado,
  onElegir,
  onQuitar,
  className,
}: {
  nombre: string;
  tieneFoto: boolean;
  deshabilitado: boolean;
  onElegir: (file: File) => void;
  onQuitar: () => void;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const boton =
    "flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-ink/80 text-sm font-bold text-fg active:bg-card-2 disabled:opacity-50";

  return (
    <div className={cn("flex gap-2", className)}>
      {tieneFoto && (
        <button
          type="button"
          aria-label={`Quitar ${nombre}`}
          disabled={deshabilitado}
          onClick={onQuitar}
          className={boton}
        >
          <Trash2 size={18} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        aria-label={`Cambiar ${nombre}`}
        disabled={deshabilitado}
        onClick={() => input.current?.click()}
        className={cn(boton, "px-4")}
      >
        <Camera size={18} aria-hidden="true" />
        Cambiar
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onElegir(file);
          e.target.value = ""; // permite reintentar con el mismo archivo
        }}
      />
    </div>
  );
}
