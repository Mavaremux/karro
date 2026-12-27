import { MIN_VENTAS_CONCESIONARIO_VERIFICADO as META } from "@/lib/constants";

export function ProgresoVerificado({ vendidos }: { vendidos: number }) {
  return (
    <p className="text-sm text-fg tabular-nums">
      {vendidos >= META
        ? "Insignia verificada activa."
        : `Llevas ${vendidos} de ${META} ventas para obtener Concesionario verificado.`}
    </p>
  );
}
