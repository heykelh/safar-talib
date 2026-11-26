import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SuiviRamadan } from "@/components/apprendre/SuiviRamadan";
import { Passage } from "@/components/coran/Passage";
import { ReglagesCoran } from "@/components/coran/Verset";
import { HadithsTheme } from "@/components/hadiths/HadithsTheme";
import theme from "@/data/themes/ramadan.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).ramTitre} | Safar at-Talib` };
}

const CHAPITRES = [
  ["bukhari", 30],
  ["bukhari", 31],
  ["bukhari", 32],
  ["muslim", 13],
  ["abudawud", 14],
  ["tirmidhi", 8],
] as const;

export default async function PageRamadan({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <section className="ciel-etoile feuille-entree relative overflow-hidden rounded-[2rem] p-7 text-white shadow-2xl sm:p-10">
        <div className="pointer-events-none absolute -top-10 right-6 text-[9rem] leading-none opacity-90 select-none" aria-hidden>
          🌙
        </div>
        <p className="pastille bg-or text-nuit">{t.ramSurtitre}</p>
        <h1 className="mt-3 max-w-xl text-4xl md:text-5xl">{t.ramTitre}</h1>
        <p className="mt-3 max-w-2xl text-white/85">{t.ramIntro}</p>
        <p className="mt-3 max-w-2xl text-sm text-white/70">🌒 {t.ramDate}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">📅 {t.ramSuiviTitre}</h2>
        <p className="text-encre-douce">{t.ramSuiviIntro}</p>
        <SuiviRamadan langue={lang} />
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">📖 {t.ramVersetsTitre}</h2>
        <div className="sticky top-[68px] z-20 bg-ivoire/85 py-2 backdrop-blur-lg">
          <ReglagesCoran langue={lang} />
        </div>
        <Passage langue={lang} sourate={2} debut={183} fin={187} titre={t.ramVersetsJeune} />
        <Passage langue={lang} sourate={97} debut={1} fin={5} titre={t.ramVersetsQadr} />
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">📜 {t.ramHadithsTitre}</h2>
        <p className="text-encre-douce">{t.ramHadithsIntro}</p>
        <HadithsTheme langue={lang} hadiths={theme.hadiths} theme="ramadan" />
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="carte-ui space-y-2 p-6">
          <h2 className="text-2xl">🕌 {t.ramTarawihTitre}</h2>
          <p className="text-encre-douce">{t.ramTarawihTexte}</p>
          <p className="text-sm text-encre-douce">{t.ramTarawihDivergence}</p>
        </div>
        <div className="carte-ui space-y-2 p-6">
          <h2 className="text-2xl">✨ {t.ramQadrTitre}</h2>
          <p className="text-encre-douce">{t.ramQadrTexte}</p>
        </div>
        <div className="carte-ui space-y-2 p-6">
          <h2 className="text-2xl">🤝 {t.ramFitrTitre}</h2>
          <p className="text-encre-douce">{t.ramFitrTexte}</p>
        </div>
        <div className="carte-ui space-y-2 p-6">
          <h2 className="text-2xl">🧭 {t.ramQueteTitre}</h2>
          <p className="text-encre-douce">{t.ramQueteTexte}</p>
          <Link href={chemin(lang, "/quete/")} className="bouton bouton-or">
            {t.jeuJouer} →
          </Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl">📚 {t.ramAllerPlusLoin}</h2>
        <div className="flex flex-wrap gap-2">
          {CHAPITRES.map(([livre, n]) => (
            <Link key={`${livre}-${n}`} href={chemin(lang, `/hadiths/${livre}/${n}/`)} className="bouton bouton-doux text-sm">
              {t.ramChapitre(livre, n)} →
            </Link>
          ))}
        </div>
      </section>
      <p className="text-xs text-encre-douce">⚠️ {t.contenuNonRelu} {t.aucuneFatwa}</p>
    </div>
  );
}
