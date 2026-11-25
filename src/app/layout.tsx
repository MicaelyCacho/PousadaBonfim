import type { Metadata, Viewport } from "next";
import "./globals.css";
import Cabecalho from "@/components/Cabecalho";

export const metadata: Metadata = {
  title: "Pousada — Reservas",
  description: "Gestão de reservas da pousada",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Cabecalho />
        <main className="mx-auto w-full max-w-5xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
