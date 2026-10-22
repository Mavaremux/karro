import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Mis autos requiere sesión activa
export default async function MisAutosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card-2">
        <span className="text-3xl">🗂️</span>
      </div>
      <h1 className="text-2xl font-bold text-fg">Mis autos</h1>
      <p className="text-sm text-mute">
        Gestiona tus publicaciones y marca autos como vendidos.
        <br />
        Próximamente en la Fase 6.
      </p>
    </div>
  );
}
