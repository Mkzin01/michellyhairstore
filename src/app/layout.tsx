import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Instrument_Sans } from "next/font/google";
import { salao } from "@/lib/salao";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const marca = Bodoni_Moda({ subsets: ["latin"], variable: "--font-marca", display: "swap" });
const corpo = Instrument_Sans({ subsets: ["latin"], variable: "--font-corpo", display: "swap" });

const titulo = `${salao.nome} | Produtos Truss`;
const descricao =
  `Escolhe os teus produtos Truss, envia o pedido por WhatsApp e levanta no salão, na ${salao.localidade}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: titulo, template: `%s | ${salao.nome}` },
  description: descricao,
  openGraph: {
    type: "website", locale: "pt_PT", siteName: salao.nome,
    title: titulo, description: descricao,
    images: [{ url: "/partilha.png", width: 1200, height: 630, alt: titulo }],
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-PT" className={`${marca.variable} ${corpo.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
