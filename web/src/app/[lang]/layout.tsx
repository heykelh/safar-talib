import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource/pixelify-sans/400.css";
import "@fontsource/pixelify-sans/700.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/amiri-quran/400.css";
import "../globals.css";
import { Avertissement } from "@/components/Avertissement";
import { BarreOnglets, EnTete } from "@/components/EnTete";
import { LANGUES, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

export const viewport: Viewport = {
  themeColor: "#0c1b2e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  const t = textes(lang);
  return {
    title: `${t.nomApp}${t.deuxPoints} ${t.sousTitre}`,
    description: t.description,
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icone.svg", apple: "/icone-192.png" },
    appleWebApp: { capable: true, title: t.nomApp, statusBarStyle: "black-translucent" },
    openGraph: { title: t.nomApp, description: t.description, type: "website" },
  };
}

export default async function LayoutLangue({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  return (
    <html lang={lang}>
      <body className="pb-20 md:pb-0">
        <EnTete langue={lang} />
        <main>{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-10">
          <div className="border-t border-encre/10 pt-6">
            <Avertissement langue={lang} compact />
          </div>
        </footer>
        <BarreOnglets langue={lang} />
      </body>
    </html>
  );
}
