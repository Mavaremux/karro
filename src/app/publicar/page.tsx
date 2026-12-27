import { redirect } from "next/navigation";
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

  // Prellena el WhatsApp con el de su última publicación.
  const { data: ultimo } = await supabase
    .from("vehiculos")
    .select("whatsapp")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<{ whatsapp: string }>();

  return (
    <div className="flex flex-col">
      <div className="border-b border-line bg-card px-4 py-3">
        <h1 className="text-lg font-bold text-fg">
          <TextoEnfoqueEmpuje base="Publicar" extension="auto" delayExtensionMs={300} />
        </h1>
        <p className="text-xs text-mute">
          <TextoEscrituraLimpia texto="Completa los datos en 3 pasos rápidos" maxMs={800} />
        </p>
      </div>
      <Wizard initialWhatsapp={ultimo?.whatsapp ?? ""} />
    </div>
  );
}
