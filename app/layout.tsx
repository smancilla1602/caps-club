import type { Metadata } from "next";
import { Syne, Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";

const displayFont = Syne({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["700", "800"],
});

const sansFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
});

const serifFont = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "CAPS-CLUB — Edición Curada & Apartados",
  description:
    "Gorras seleccionadas con entrega en caja rígida. Aparta con $150 MXN por transferencia y liquida al recibir.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${displayFont.variable} ${sansFont.variable} ${serifFont.variable} scroll-smooth`}
    >
      <body className="min-h-screen bg-[#080808] font-sans text-[#F4F4F0] antialiased selection:bg-[#F4F4F0] selection:text-[#080808]">
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
