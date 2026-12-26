"use client";

import { Button } from "@/components/ui/Button";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto flex max-w-sm flex-col items-center gap-4 px-6 py-24 text-center">
      <h1 className="text-xl font-bold text-fg">Algo falló</h1>
      <p className="text-sm text-mute">No pudimos cargar esta pantalla. Revisa tu conexión.</p>
      <Button size="lg" onClick={() => retry()}>
        Reintentar
      </Button>
    </div>
  );
}
