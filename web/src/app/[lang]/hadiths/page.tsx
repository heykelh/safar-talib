import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import bibliotheque from "@/data/bibliotheque.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).bibTitre} | Safar at-Talib` };
}

const STYLES = ["from-emeraude to-[#0b4f4a]", "from-[#b07f1c] to-[#6e4f0d]", "from-[#2479b8] to-[#154c74]", "from-[#7a58b0] to-[#432d6b]", "from-[#c25e33] to-[#7c3416]", "from-[#2f8f5b] to-[#1c5e3a]", "from-nuit-claire to-nuit", "from-[#a3476b] to-[#6b2440]"];

export default async function PageBibliotheque({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section className="feuille-entree space-y-3">
        <h1 className="text-4xl md:text-5xl">📚 {t.bibTitre}</h1>
        <p className="max-w-3xl text-lg text-encre-douce">{t.bibIntro}</p>
      </section>

      <Link href={chemin(lang, "/nawawi/")} className="ciel-etoile group block overflow-hidden rounded-[2rem] p-6 text-white shadow-xl transition hover:-translate-y-1 sm:p-8">
        <p className="pastille bg-or text-nuit">{t.bibPourCommencer}</p>
        <p className="mt-3 font-pixel text-3xl">{t.nawawiTitre}</p>
        <p className="mt-1 max-w-2xl text-white/80">{t.bibNawawiAide}</p>
        <span className="mt-4 inline-flex items-center gap-1 font-bold text-or-clair">
          {t.ouvrir} <span className="transition group-hover:translate-x-1">→</span>
        </span>
      </Link>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {bibliotheque.livres.map((l, i) => (
          <Link key={l.id} href={chemin(lang, `/hadiths/${l.id}/`)} className="carte-ui carte-survol group overflow-hidden">
            <div className={`bg-gradient-to-br ${STYLES[i % STYLES.length]} px-5 py-5 text-white`}>
              <p className="font-pixel text-2xl leading-tight">{l.nom[lang]}</p>
              <p className="mt-1 text-sm text-white/80">{l.auteur[lang]}</p>
            </div>
            <div className="space-y-2 px-5 py-4 text-sm text-encre-douce">
              <p>
                <span className="font-bold text-encre">{l.nb.toLocaleString(lang)}</span> {t.bibHadiths} · <span className="font-bold text-encre">{l.sections.length}</span> {t.bibChapitres}
              </p>
              <p className="flex flex-wrap gap-1">
                {l.langues.map((c) => (
                  <span key={c} className="pastille bg-encre/5 text-encre-douce">
                    {c === "ara" ? "العربية" : c === "eng" ? "English" : "Français"}
                  </span>
                ))}
              </p>
              <span className="inline-flex items-center gap-1 font-bold text-emeraude">
                {t.ouvrir} <span className="transition group-hover:translate-x-1">→</span>
              </span>
            </div>
          </Link>
        ))}
      </section>

      <section className="carte-ui space-y-2 p-6 text-sm text-encre-douce">
        <p className="font-semibold text-encre">🔒 {t.bibCommentVerifie}</p>
        <p>{t.bibCommentVerifieTexte}</p>
        <p>⚠️ {t.bibAvertTraductions}</p>
        <p>{t.bibAvertDegres}</p>
      </section>
    </div>
  );
}
