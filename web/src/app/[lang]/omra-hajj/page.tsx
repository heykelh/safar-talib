import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OngletsPelerinage } from "@/components/apprendre/OngletsPelerinage";
import { Passage } from "@/components/coran/Passage";
import { ReglagesCoran } from "@/components/coran/Verset";
import { Monument } from "@/components/Monuments";
import { VERSETS_PELERINAGE } from "@/contenu/pelerinage";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).pelTitre} | Safar at-Talib` };
}

export default async function PagePelerinage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <section className="feuille-entree grid items-center gap-6 md:grid-cols-[1.4fr_1fr]">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl">{t.pelTitre}</h1>
          <p className="text-lg text-encre-douce">{t.pelIntro}</p>
          <p className="rounded-2xl bg-or/10 p-4 text-sm text-[#6e4f0d]">⚠️ {t.pelAvertissement}</p>
        </div>
        <Monument slug="la-mecque" className="mx-auto h-56 w-56 rounded-[2rem] shadow-xl" />
      </section>

      <OngletsPelerinage langue={lang} />

      <section className="space-y-4">
        <h2 className="text-3xl">📖 {t.pelVersets}</h2>
        <div className="sticky top-[68px] z-20 bg-ivoire/85 py-2 backdrop-blur-lg">
          <ReglagesCoran langue={lang} />
        </div>
        {VERSETS_PELERINAGE.map((v) => (
          <Passage key={`${v.s}-${v.d}`} langue={lang} sourate={v.s} debut={v.d} fin={v.f} />
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">📚 {t.ramAllerPlusLoin}</h2>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["bukhari", 25],
              ["bukhari", 26],
              ["muslim", 15],
              ["abudawud", 11],
              ["nasai", 34],
            ] as const
          ).map(([livre, n]) => (
            <Link key={`${livre}-${n}`} href={chemin(lang, `/hadiths/${livre}/${n}/`)} className="bouton bouton-doux text-sm">
              {t.ramChapitre(livre, n)} →
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
