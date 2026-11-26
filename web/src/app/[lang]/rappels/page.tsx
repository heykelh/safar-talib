import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Rappels } from "@/components/Rappels";
import { VILLES } from "@/contenu/villes";
import { estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { nawawi } from "@/lib/contenu";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).rapTitre} | Safar at-Talib` };
}

export default async function PageRappels({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  const idees = [...VILLES.flatMap((v) => v.quetes.map((q) => q[lang])), ...nawawi.hadiths.flatMap((h) => (h.quete ? [h.quete[lang]] : []))];
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <section className="feuille-entree space-y-2">
        <h1 className="text-4xl md:text-5xl">🔔 {t.rapTitre}</h1>
        <p className="text-lg text-encre-douce">{t.rapIntro}</p>
      </section>
      <Rappels langue={lang} idees={idees} />
    </div>
  );
}
