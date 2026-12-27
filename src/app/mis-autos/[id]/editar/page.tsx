import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { EditarForm, type AutoEditable } from "@/components/autos/EditarForm";
import { obtenerLimitesCuenta } from "@/lib/constants";
import { obtenerMiPerfil } from "@/lib/perfil";
import { createClient, getUsuario } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Editar auto | KARRO",
};

export default async function EditarPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const user = await getUsuario();
  if (!user) redirect(`/login?next=/mis-autos/${id}/editar`);

  const supabase = await createClient();
  const [{ data, error }, perfil] = await Promise.all([
    supabase
      .from("vehiculos")
      .select("id, marca, modelo, anio, precio_usd, km, transmision, combustible, ciudad, descripcion, whatsapp, imagenes, estado_cauchos, aire_acondicionado, cantidad_duenos, papeles, llaves, color, placa_ultimo_digito, condicion_tags")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle<AutoEditable>(),
    obtenerMiPerfil(),
  ]);
  const tipoCuenta = perfil?.tipo ?? "particular";

  if (error) throw new Error(`Editar: ${error.code} ${error.message}`);
  if (!data) notFound();

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 py-4">
      <div>
        <h1 className="text-xl font-bold text-fg">Editar auto</h1>
        <p className="text-sm break-words text-mute">
          {data.marca} {data.modelo} {data.anio}
        </p>
      </div>
      <EditarForm auto={data} tipoCuenta={tipoCuenta} maxFotos={obtenerLimitesCuenta(tipoCuenta).maxFotos} />
    </div>
  );
}
