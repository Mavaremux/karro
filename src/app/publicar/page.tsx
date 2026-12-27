import { redirect } from "next/navigation";
import { obtenerLimitesCuenta } from "@/lib/constants";
import { obtenerMiPerfil } from "@/lib/perfil";
import { createClient } from "@/lib/supabase/server";
import { TextoEnfoqueEmpuje } from "@/components/ui/TextoEnfoqueEmpuje";
import { TextoEscrituraLimpia } from "@/components/ui/TextoEscrituraLimpia";
import { Wizard } from "@/components/publicar/Wizard";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Publicar auto | KARRO",
  description: "Publica tu vehículo en venta en menos de 60 segundos.",
};

export default async function PublicarPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/publicar");
  }

  const [{ data: ultimo }, perfil] = await Promise.all([
    // Prellena el WhatsApp con el de su última publicación.
    supabase
      .from("vehiculos")
      .select("whatsapp")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle<{ whatsapp: string }>(),
    obtenerMiPerfil(),
  ]);
  const tipoCuenta = perfil?.tipo ?? "particular";

  return (
    <div className="flex flex-col">
      <div className="border-b border-line bg-card px-4 py-3">
        <h1 className="text-lg font-bold text-fg">
          <TextoEnfoqueEmpuje base="Publicar" extension="auto" />
        </h1>
        <p className="text-xs text-mute">
          <TextoEscrituraLimpia texto="Completa los datos en 3 pasos rápidos" />
        </p>
      </div>
      <Wizard
        initialWhatsapp={ultimo?.whatsapp ?? ""}
        tipoCuenta={tipoCuenta}
        maxFotos={obtenerLimitesCuenta(tipoCuenta).maxFotos}
      />
    </div>
  );
}
