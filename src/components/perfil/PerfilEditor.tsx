"use client";

import Image from "next/image";
import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Camera } from "lucide-react";
import { actualizarPerfil } from "@/app/perfil/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { subirImagen, validarImagen } from "@/lib/cloudinary";
import { MAX_BIO, MAX_NOMBRE_PUBLICO } from "@/lib/constants";
import type { MiPerfil } from "@/lib/perfil";
import { TRANSFORMACION_AVATAR, TRANSFORMACION_BANNER, urlImagen } from "@/lib/utils";
import { Avatar } from "./Avatar";

const MAX_MB = 5;

type CampoImagen = "avatar_url" | "banner_url";

/** Las acciones redirigen a /login si venció la sesión: ese error debe seguir su curso. */
function mensaje(err: unknown): string {
  unstable_rethrow(err);
  return err instanceof Error && err.message ? err.message : "Sin conexión. Reintenta.";
}

/** Sube a Cloudinary y guarda la URL en el perfil. La vista previa aparece al instante. */
function useImagenPerfil(
  campo: CampoImagen,
  guardada: string | null,
  transformacion: string,
  avisar: (e: string | null) => void
) {
  const [previa, setPrevia] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);

  async function elegir(file: File | undefined) {
    if (!file || subiendo) return;
    const rechazo = validarImagen(file, MAX_MB);
    avisar(rechazo);
    if (rechazo) return;

    const local = URL.createObjectURL(file);
    setPrevia(local);
    setSubiendo(true);
    try {
      const url = await subirImagen(file, { maxMB: MAX_MB });
      const fallo = await actualizarPerfil({ [campo]: url });
      if (fallo) throw new Error(fallo);
      setPrevia(urlImagen(url, transformacion));
    } catch (err) {
      setPrevia(null); // vuelve a la foto que sigue guardada
      avisar(mensaje(err));
    } finally {
      setSubiendo(false);
      URL.revokeObjectURL(local);
    }
  }

  return { src: previa ?? urlImagen(guardada, transformacion), subiendo, elegir };
}

export function PerfilEditor({ perfil, inicial }: { perfil: MiPerfil; inicial: string }) {
  const [nombre, setNombre] = useState(perfil.nombre_publico ?? "");
  const [bio, setBio] = useState(perfil.bio ?? "");
  const [error, setError] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const [guardado, setGuardado] = useState(false);
  const [pendiente, iniciar] = useTransition();

  const banner = useImagenPerfil(
    "banner_url",
    perfil.banner_url,
    TRANSFORMACION_BANNER,
    setErrorFoto
  );
  const avatar = useImagenPerfil(
    "avatar_url",
    perfil.avatar_url,
    TRANSFORMACION_AVATAR,
    setErrorFoto
  );

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (pendiente) return;
    setError(null);
    setGuardado(false);
    iniciar(async () => {
      try {
        const fallo = await actualizarPerfil({ nombre_publico: nombre, bio });
        setError(fallo);
        setGuardado(!fallo);
      } catch (err) {
        unstable_rethrow(err);
        setError("Sin conexión. Reintenta.");
      }
    });
  }

  return (
    <section aria-label="Editar perfil" className="overflow-hidden rounded-2xl border border-line bg-card">
      <div className="relative aspect-[3/1] bg-card-2">
        {banner.src && <Image src={banner.src} alt="" fill unoptimized className="object-cover" />}
        <BotonFoto
          etiqueta="Cambiar banner"
          subiendo={banner.subiendo}
          onElegir={banner.elegir}
          className="absolute right-3 bottom-3 px-4"
        >
          {banner.subiendo ? "Subiendo…" : "Banner"}
        </BotonFoto>
      </div>

      <div className="relative -mt-12 ml-4 h-24 w-24">
        <Avatar foto={avatar.src} inicial={inicial} className="h-24 w-24 border-4 border-card text-4xl" />
        <BotonFoto
          etiqueta="Cambiar foto de perfil"
          subiendo={avatar.subiendo}
          onElegir={avatar.elegir}
          className="absolute -right-3 -bottom-2 w-11 justify-center"
        />
      </div>

      <form onSubmit={guardar} className="flex flex-col gap-4 p-4">
        <p role="status" className="text-xs text-mute">
          {avatar.subiendo ? "Subiendo tu foto…" : `Fotos JPG, PNG o WebP de hasta ${MAX_MB} MB.`}
        </p>
        {errorFoto && (
          <p role="alert" className="text-sm text-bad">
            {errorFoto}
          </p>
        )}
        <Input
          id="nombre_publico"
          label="Nombre público"
          autoComplete="name"
          maxLength={MAX_NOMBRE_PUBLICO}
          value={nombre}
          onChange={(e) => {
            setNombre(e.target.value);
            setGuardado(false);
          }}
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="bio" className="text-xs font-semibold tracking-wider text-mute uppercase">
            Descripción
          </label>
          <textarea
            id="bio"
            rows={3}
            maxLength={MAX_BIO}
            value={bio}
            onChange={(e) => {
              setBio(e.target.value);
              setGuardado(false);
            }}
            className="w-full resize-none rounded-xl border border-line bg-card-2 p-3.5 text-base text-fg focus:border-brand focus:outline-none sm:text-sm"
          />
          <span className="self-end text-xs text-mute tabular-nums">
            {bio.length}/{MAX_BIO}
          </span>
        </div>
        {error && (
          <p role="alert" className="text-sm text-bad">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pendiente}>
            {pendiente ? "Guardando…" : "Guardar cambios"}
          </Button>
          <span role="status" className="text-sm text-good">
            {guardado && "Cambios guardados"}
          </span>
        </div>
      </form>
    </section>
  );
}

function BotonFoto({
  etiqueta,
  subiendo,
  onElegir,
  className,
  children,
}: {
  etiqueta: string;
  subiendo: boolean;
  onElegir: (file: File | undefined) => void;
  className: string;
  children?: React.ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);

  return (
    <>
      <button
        type="button"
        aria-label={etiqueta}
        disabled={subiendo}
        onClick={() => input.current?.click()}
        className={`flex h-11 items-center gap-2 rounded-full border border-line bg-ink/80 text-sm font-bold text-fg active:bg-card-2 disabled:opacity-60 ${className}`}
      >
        <Camera size={18} aria-hidden="true" />
        {children}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        aria-label={etiqueta}
        className="hidden"
        onChange={(e) => {
          onElegir(e.target.files?.[0]);
          e.target.value = ""; // permite reintentar con el mismo archivo
        }}
      />
    </>
  );
}
