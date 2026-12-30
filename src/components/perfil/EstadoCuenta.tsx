import { EstadisticasVendedor } from "@/components/autos/EstadisticasVendedor";
import { InsigniaConcesionario } from "@/components/autos/InsigniaConcesionario";
import { ModalConcesionarios } from "@/components/layout/ModalConcesionarios";
import { estadoCuenta, type EstadoCuentaConcesionario } from "@/lib/concesionario-estado";
import { obtenerLimitesCuenta } from "@/lib/constants";
import type { Estadisticas, MiConcesionario, Perfil } from "@/types/vehiculo";
import { EstadoVerificacion } from "./EstadoVerificacion";

const BOTON: Record<EstadoCuentaConcesionario, string> = {
  sin_solicitud: "Solicitar cuenta de concesionario",
  incompleta: "Completar solicitud",
  en_revision: "Ver mi solicitud",
  rechazada: "Corregir y reenviar",
  aprobada: "Datos del negocio",
  desactivada: "KARRO para concesionarios",
  sin_datos: "Enviar datos del negocio",
};

interface Props {
  tipo: Perfil["tipo"];
  /** null: sin datos todavía. undefined: no se pudieron leer. */
  negocio: MiConcesionario | null | undefined;
  /** null: no se pudieron leer. */
  estadisticas: Estadisticas | null;
}

export function EstadoCuenta({ tipo, negocio, estadisticas }: Props) {
  const { maxFotos, cuotaDiaria } = obtenerLimitesCuenta(tipo);
  const concesionario = tipo === "concesionario";
  const estado = negocio === undefined ? null : estadoCuenta(tipo, negocio?.verificacion ?? null);

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-fg">Tu cuenta</h2>
        {concesionario ? (
          <InsigniaConcesionario tipo={tipo} verificado={negocio?.verificacion === "aprobada"} />
        ) : (
          <span className="rounded-lg border border-line px-2 py-1 text-xs font-bold text-fg">Particular</span>
        )}
      </div>
      <p className="text-sm text-mute tabular-nums">
        {maxFotos} fotos por auto · {cuotaDiaria} publicaciones cada 24&nbsp;h
      </p>
      {estadisticas && <EstadisticasVendedor {...estadisticas} />}
      {estado && estado !== "sin_solicitud" && (
        <EstadoVerificacion estado={estado} motivo={negocio?.motivo_rechazo ?? null} />
      )}
      <ModalConcesionarios className="flex min-h-[44px] items-center justify-center rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2">
        {estado ? BOTON[estado] : "KARRO para concesionarios"}
      </ModalConcesionarios>
    </section>
  );
}
