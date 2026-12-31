import type { VehicleDetail } from "@/types/vehiculo";
import { KitAcciones } from "./KitAcciones";

/** Lo que haría un consignador en redes, para que lo publique el propio dueño. */
export function KitVenta({ auto }: { auto: VehicleDetail }) {
  return (
    <section id="kit-venta" aria-labelledby="kit-titulo" className="scroll-mt-28 border-t border-line py-8">
      <h2 id="kit-titulo" className="text-xl font-bold text-fg">
        Kit de venta
      </h2>
      <p className="mt-1 mb-5 text-sm text-mute">KARRO no te cobra comisión.</p>
      <KitAcciones auto={auto} />
    </section>
  );
}
