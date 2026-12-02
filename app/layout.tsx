import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "Déposez votre CV — SIPEN 2026 | Hybride",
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
    <html lang="fr" className="h-full overflow-hidden">
      <body className="h-dvh max-h-dvh overflow-hidden bg-[#F5F6F3] text-[#080808] antialiased">
        {children}
        <Toaster
          position="top-center"
          richColors
          closeButton
          toastOptions={{
            duration: 4500,
            style: {
              borderRadius: "18px",
              background: "rgba(255, 255, 255, 0.88)",
              backdropFilter: "blur(24px) saturate(180%)",
              WebkitBackdropFilter: "blur(24px) saturate(180%)",
              border: "1px solid rgba(255, 255, 255, 0.9)",
              boxShadow:
                "0 16px 40px -16px rgba(8, 8, 8, 0.2), 0 0 0 1px rgba(8, 8, 8, 0.05)",
              color: "#080808",
              fontSize: "13px",
              fontWeight: 500,
            },
          }}
        />
      </body>
    </html>
  );
}
