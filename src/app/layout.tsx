import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { BottomNav } from "@/components/layout/BottomNav";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "KARRO",
  description: "Marketplace automotriz para Venezuela. Compra y vende autos rápido desde tu celular.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Necesario para que env(safe-area-inset-*) tenga valor en iPhone.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-ink text-fg font-sans">
        <Header />
        {/* Espacio para que el contenido no quede detrás de la BottomNav fija */}
        <main className="flex-1 pb-[calc(var(--nav-alto)+1rem)]">{children}</main>
        <BottomNav />
      </body>
    </html>
  );
}
