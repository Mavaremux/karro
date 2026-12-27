import Link from "next/link";
import { ActivarEnViewport } from "@/components/ui/ActivarEnViewport";
import { TextoEnfoqueEmpuje } from "@/components/ui/TextoEnfoqueEmpuje";

export function CierrePublicar() {
  return (
    // overflow-x-clip: antes de abrirse, la extensión sobresale en pantallas angostas.
    <section className="overflow-x-clip border-t border-white/10 px-4 py-16 text-center">
      <ActivarEnViewport>
        <h2 className="text-3xl font-bold tracking-tight text-fg lg:text-5xl">
          <TextoEnfoqueEmpuje base="Publica tu carro" extension="gratis." extensionClassName="text-brand" />
        </h2>
      </ActivarEnViewport>
      <p className="mt-3 text-sm text-mute">Tres pasos desde el teléfono. Los compradores te escriben a ti.</p>
      <Link
        href="/publicar"
        className="mt-6 inline-flex min-h-[48px] items-center rounded-xl bg-brand px-8 font-bold text-black hover:bg-brand-hover active:bg-brand-hover"
      >
        Publicar mi carro
      </Link>
    </section>
  );
}
