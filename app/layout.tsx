import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Déposez votre CV — SIPEN 2026",
  description:
    "Portail candidat SIPEN 2026 — Salon International des Professionnels de l'Économie Numérique. Déposez votre CV en un clic et accédez à des opportunités uniques.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#080808",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full overflow-hidden bg-[#FAFAFA] text-[#080808] antialiased">
        {children}
      </body>
    </html>
  );
}
