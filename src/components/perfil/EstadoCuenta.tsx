import { EstadisticasVendedor } from "@/components/autos/EstadisticasVendedor";
import { InsigniaConcesionario } from "@/components/autos/InsigniaConcesionario";
import { ModalConcesionarios } from "@/components/layout/ModalConcesionarios";
import { obtenerLimitesCuenta } from "@/lib/constants";
import type { Estadisticas, Perfil } from "@/types/vehiculo";
import { ProgresoVerificado } from "./ProgresoVerificado";

interface Props {
  tipo: Perfil["tipo"];
  verificado: boolean;
  /** null: no se pudieron leer. */
  estadisticas: Estadisticas | null;
}

export function EstadoCuenta({ tipo, verificado, estadisticas }: Props) {
  const { maxFotos, cuotaDiaria } = obtenerLimitesCuenta(tipo);
  const concesionario = tipo === "concesionario";

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-line bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-fg">Tu cuenta</h2>
        {concesionario ? (
          <InsigniaConcesionario tipo={tipo} verificado={verificado} />
        ) : (
          <span className="rounded-lg border border-line px-2 py-1 text-xs font-bold text-fg">Particular</span>
        )}
      </div>
      <p className="text-sm text-mute tabular-nums">
        {maxFotos} fotos por auto · {cuotaDiaria} publicaciones cada 24&nbsp;h
      </p>
      {estadisticas && <EstadisticasVendedor {...estadisticas} />}
      {concesionario
        ? estadisticas && <ProgresoVerificado vendidos={estadisticas.vendidos_total} />
        : (
          <ModalConcesionarios className="flex min-h-[44px] items-center justify-center rounded-xl border border-line text-sm font-bold text-fg active:bg-card-2">
            Solicitar cuenta de concesionario
          </ModalConcesionarios>
        )}
    </section>
  );
}
