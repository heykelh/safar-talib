import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JeuImam, RetenirPreche } from "@/components/apprendre/Preche";
import { ReglagesCoran } from "@/components/coran/Verset";
import { HadithsTheme } from "@/components/hadiths/HadithsTheme";
import { STRUCTURE_KHUTBA } from "@/contenu/preches";
import theme from "@/data/themes/khutba.json";
import { estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).prechTitre} | Safar at-Talib` };
}

export default async function PagePreche({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <section className="feuille-entree space-y-3">
        <h1 className="text-4xl md:text-5xl">🎙️ {t.prechTitre}</h1>
        <p className="max-w-3xl text-lg text-encre-douce">{t.prechIntro}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">🧱 {t.prechStructure}</h2>
        <p className="text-sm text-encre-douce">{t.prechStructureNote}</p>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STRUCTURE_KHUTBA.map((s, i) => (
            <li key={i} className="monte carte-ui p-4" style={{ animationDelay: `${i * 60}ms` }}>
              <p className="text-3xl">{s.icone}</p>
              <p className="mt-1 font-bold">
                {i + 1}. {s.titre[lang]}
              </p>
              <p className="mt-1 text-sm text-encre-douce">{s.texte[lang]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">🎙️ {t.imamTitre}</h2>
        <p className="text-encre-douce">{t.imamIntro}</p>
        <div className="sticky top-[68px] z-20 bg-ivoire/85 py-2 backdrop-blur-lg">
          <ReglagesCoran langue={lang} />
        </div>
        <JeuImam langue={lang} />
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">🧠 {t.prechRetenirTitre}</h2>
        <p className="text-encre-douce">{t.prechRetenirIntro}</p>
        <RetenirPreche langue={lang} />
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">📜 {t.prechHadithsTitre}</h2>
        <HadithsTheme langue={lang} hadiths={theme.hadiths} theme="khutba" />
      </section>
      <p className="text-xs text-encre-douce">⚠️ {t.contenuNonRelu} {t.aucuneFatwa}</p>
    </div>
  );
}
