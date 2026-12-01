import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { ReactNode } from "react";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { ThumbnailHost } from "@/features/keyboard/thumbnails/ThumbnailHost";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "KeyForge — Custom keyboards, layer by layer", template: "%s · KeyForge" },
  description: "Configure a custom 75% gasket-mount keyboard in 3D: keycaps, switches, plate, PCB, foams, gaskets and case.",
};

export const viewport: Viewport = { themeColor: "#f6f4ef" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-screen">
        <DemoBanner />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
        <ThumbnailHost />
      </body>
    </html>
  );
}
