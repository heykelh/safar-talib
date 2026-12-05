import Link from "next/link";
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
import { PlanificateurRappels } from "@/components/Rappels";
import { chemin, LANGUES, estLangue } from "@/i18n/langues";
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
            <nav className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-encre-douce">
              <Link href={chemin(lang, "/charte/")} className="hover:text-emeraude">
                {textes(lang).menuCharte}
              </Link>
              <Link href={chemin(lang, "/hadiths/")} className="hover:text-emeraude">
                {textes(lang).bibTitre}
              </Link>
              <Link href={chemin(lang, "/ramadan/")} className="hover:text-emeraude">
                {textes(lang).ramTitre}
              </Link>
              <Link href={chemin(lang, "/omra-hajj/")} className="hover:text-emeraude">
                {textes(lang).pelTitre}
              </Link>
              <Link href={chemin(lang, "/invocations/")} className="hover:text-emeraude">
                {textes(lang).invTitre}
              </Link>
              <Link href={chemin(lang, "/sadaqa-jariya/")} className="hover:text-emeraude">
                Sadaqa jariya
              </Link>
              <Link href={chemin(lang, "/medecine-prophetique/")} className="hover:text-emeraude">
                {lang === "fr" ? "Médecine prophétique" : "Prophetic medicine"}
              </Link>
              <Link href={chemin(lang, "/rappels/")} className="hover:text-emeraude">
                {textes(lang).rapTitre}
              </Link>
            </nav>
          </div>
        </footer>
        <BarreOnglets langue={lang} />
        <PlanificateurRappels langue={lang} />
      </body>
    </html>
  );
}
