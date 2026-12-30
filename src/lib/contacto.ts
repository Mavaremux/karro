import { DISPONIBILIDAD, FORMAS_PAGO } from "@/lib/constants";
import type { PurchaseIntentPayload } from "@/types/vehiculo";

/** Lo que el comprador envía por WhatsApp. Es el único uso de sus datos: KARRO no los guarda. */
export function redactarMensaje(
  auto: string,
  { nombre, pagos, ciudad, disponibilidad }: PurchaseIntentPayload
): string {
  const formas = FORMAS_PAGO.filter((f) => pagos.includes(f.value)).map((f) => f.label);
  const cuando = DISPONIBILIDAD.find((d) => d.value === disponibilidad)?.label.toLowerCase();
  return [
    `Hola, soy ${nombre}. Vi tu ${auto} en KARRO y me interesa comprarlo. ¿Sigue disponible?`,
    formas.length > 0 && `Forma de pago: ${formas.join(", ")}.`,
    ciudad && `Estoy en ${ciudad}.`,
    cuando && `Puedo ir a revisarlo con un mecánico ${cuando}.`,
  ]
    .filter(Boolean)
    .join("\n");
}
