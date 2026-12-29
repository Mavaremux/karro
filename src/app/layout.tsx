import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";
import { Preloader } from "@/components/ui/Preloader";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

// Titular de la portada. Variable: un solo archivo cubre todos los pesos.
const archivo = Archivo({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-display",
  display: "swap",
});

const DESCRIPCION =
  "Marketplace automotriz para Venezuela. Compra y vende autos rápido desde tu celular.";

// La imagen al compartir sale de opengraph-image.png; la ficha de cada auto pone la suya.
export const metadata: Metadata = {
  title: "KARRO",
  description: DESCRIPCION,
  openGraph: {
    title: "KARRO · Tu próximo carro, sin rodeos",
    description: DESCRIPCION,
    siteName: "KARRO",
    locale: "es_VE",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Necesario para que env(safe-area-inset-*) tenga valor en iPhone.
  viewportFit: "cover",
  themeColor: "#0A0A0B",
};

// Corre antes del primer pintado: al recargar en la misma pestaña, la cortina no llega a verse.
const PRELOADER_UNA_VEZ = `try{var k="karro_preloader_seen";if(sessionStorage.getItem(k))document.documentElement.dataset.preloaderVisto="";else sessionStorage.setItem(k,"1")}catch(e){}`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      // El script de abajo puede añadir data-preloader-visto antes de hidratar.
      suppressHydrationWarning
      className={`${inter.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-fg font-sans">
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_UNA_VEZ }} />
        <Preloader />
        <Header />
        <main className="flex-1">{children}</main>
        {/* El Footer reserva el espacio de la BottomNav fija. */}
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
