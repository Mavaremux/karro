import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";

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

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ink text-fg font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        {/* El Footer reserva el espacio de la BottomNav fija. */}
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}
