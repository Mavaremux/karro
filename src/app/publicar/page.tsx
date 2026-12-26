import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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

  // Pre-cargar WhatsApp del perfil si el usuario ya lo configuró previamente
  const { data: perfil } = await supabase
    .from("perfiles")
    .select("whatsapp")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <div className="flex flex-col">
      <div className="border-b border-line bg-card px-4 py-3">
        <h1 className="text-lg font-bold text-fg">Publicar auto</h1>
        <p className="text-xs text-mute">
          Completa los datos en 3 pasos rápidos
        </p>
      </div>
      <Wizard initialWhatsapp={perfil?.whatsapp || ""} />
    </div>
  );
}
