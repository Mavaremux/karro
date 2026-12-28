"use client";

import dynamic from "next/dynamic";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import type { AccionPendiente } from "@/types/vehiculo";

// Se descarga al abrir el modal: ver la ficha no debe cargar el cliente de Supabase.
const LoginForm = dynamic(() => import("@/app/login/LoginForm").then((m) => m.LoginForm), {
  loading: () => <Skeleton className="h-96" />,
});

interface VehicleAuthModalProps {
  /** null: cerrado. */
  accion: AccionPendiente | null;
  onCerrar: () => void;
  vehiculo: { id: string; nombre: string };
  google: boolean;
}

/** Mismo formulario de /login. Al entrar vuelve a este auto con la acción pendiente en la URL. */
export function VehicleAuthModal({ accion, onCerrar, vehiculo, google }: VehicleAuthModalProps) {
  return (
    <Modal abierto={accion !== null} onCerrar={onCerrar} titulo="Inicia sesión para continuar">
      <LoginForm
        destino={`/autos/${vehiculo.id}?accion=${accion}`}
        aviso={null}
        google={google}
        modoInicial="entrar"
        ayudaEntrar={
          accion === "guardar"
            ? `Para guardar el ${vehiculo.nombre}. Volverás a este mismo auto.`
            : `Para contactar al vendedor del ${vehiculo.nombre}. Volverás a este mismo auto.`
        }
      />
    </Modal>
  );
}
