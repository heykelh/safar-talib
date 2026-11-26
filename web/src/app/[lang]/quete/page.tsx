import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JeuQuete } from "@/components/quete/JeuQuete";
import { estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  const t = textes(lang);
  return { title: `${t.jeuTitre} | ${t.nomApp}`, description: t.jeuAccueilTexte };
}

export default async function PageQuete({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <section className="feuille-entree">
        <h1 className="text-4xl md:text-5xl">🧭 {t.jeuTitre}</h1>
        <p className="mt-2 max-w-3xl text-encre-douce">{t.jeuIntro}</p>
      </section>
      <JeuQuete langue={lang} />
    </div>
  );
}
