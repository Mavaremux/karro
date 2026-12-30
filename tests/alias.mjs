// Resuelve "@/…" y las rutas sin extensión como lo hace Next, para probar módulos reales de src/.
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";

registerHooks({
  resolve(ruta, contexto, siguiente) {
    if (!ruta.startsWith("@/")) return siguiente(ruta, contexto);
    const base = new URL(`../src/${ruta.slice(2)}`, import.meta.url);
    const archivo = [".ts", ".tsx", "/index.ts"].map((ext) => new URL(base.href + ext)).find((u) => existsSync(u));
    return siguiente((archivo ?? base).href, contexto);
  },
});
