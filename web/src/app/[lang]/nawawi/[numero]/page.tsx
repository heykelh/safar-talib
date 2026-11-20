import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheSavant } from "@/components/FicheSavant";
import { QueteDuJour } from "@/components/QueteDuJour";
import { QuizTrou } from "@/components/QuizTrou";
import { lienSignalement } from "@/config";
import { VILLES } from "@/contenu/villes";
import { chemin, estLangue, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { hadithParNumero, nawawi, type StatutRelecture } from "@/lib/contenu";
import { reserveDeMots } from "@/lib/quiz";

export const dynamicParams = false;

export function generateStaticParams() {
  return nawawi.hadiths.map((h) => ({ numero: String(h.numero) }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; numero: string }> }) {
  const { lang, numero } = await params;
  if (!estLangue(lang)) return {};
  const t = textes(lang);
  return { title: `${t.hadith(Number(numero))}${t.deuxPoints} an-Nawawi | Safar at-Talib` };
}

const reserves: Record<Langue, string[]> = {
  fr: reserveDeMots(nawawi.hadiths.flatMap((h) => (h.textes ? [h.textes.fr] : [])), "fr"),
  en: reserveDeMots(nawawi.hadiths.flatMap((h) => (h.textes ? [h.textes.en] : [])), "en"),
};

export default async function PageHadith({ params }: { params: Promise<{ lang: string; numero: string }> }) {
  const { lang, numero } = await params;
  if (!estLangue(lang)) notFound();
  const n = Number(numero);
  const h = hadithParNumero(n);
  if (!h) notFound();
  const t = textes(lang);
  const libelle: Record<StatutRelecture, string> = { non_relu: t.statutNonRelu, valide: t.statutValide, a_corriger: t.statutACorriger };
  const relectureTraduction = lang === "fr" ? h.relecture.traduction_fr : h.relecture.traduction_en;
  const total = nawawi.hadiths.length;
  const signalement = lienSignalement(`Signalement : Nawawi, hadith ${n} (${lang})`, `/${lang}/nawawi/${n}/`);

  // Idées de bonnes actions : la quête propre à ce hadith d'abord, puis celles de Médine
  const medine = VILLES.find((v) => v.slug === "medine")!;
  const idees = [
    ...(h.quete ? [{ id: `nawawi:${n}`, texte: h.quete[lang], nonRelue: h.quete.statut !== "valide" }] : []),
    ...medine.quetes.map((q, k) => ({ id: `ville:medine:${k}`, texte: q[lang], nonRelue: true })),
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <nav className="flex items-center justify-between text-sm font-semibold">
        <Link href={chemin(lang, "/nawawi/")} className="text-encre-douce hover:text-emeraude">
          ← {t.nawawiTitre}
        </Link>
        <span className="flex gap-2">
          {n > 1 && (
            <Link href={chemin(lang, `/nawawi/${n - 1}/`)} className="bouton bouton-doux px-3 py-1.5">
              ← {n - 1}
            </Link>
          )}
          {n < total && (
            <Link href={chemin(lang, `/nawawi/${n + 1}/`)} className="bouton bouton-doux px-3 py-1.5">
              {n + 1} →
            </Link>
          )}
        </span>
      </nav>

      <div className="flex items-center gap-3">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-emeraude to-nuit font-pixel text-2xl text-or-clair shadow-md">{n}</span>
        <h1 className="text-4xl">{t.hadith(n)}</h1>
      </div>

      {h.en_correction || !h.textes ? (
        <p className="carte-ui p-6">{t.enCorrection}</p>
      ) : (
        <>
          <section className="motif overflow-hidden rounded-3xl border border-or/25 bg-[#fffdf8] p-6 shadow-sm" lang="ar" dir="rtl">
            <p className="texte-arabe text-encre">{h.textes.ar}</p>
          </section>

          <section className="carte-ui p-6">
            <p className="text-lg leading-relaxed">{h.textes[lang]}</p>
            <p className="mt-4 rounded-2xl bg-sable/70 p-3 text-sm text-encre-douce">{t.noteNawawi}</p>
          </section>

          <details className="group">
            <summary className="bouton bouton-doux cursor-pointer list-none">👤 {t.quiEst}</summary>
            <div className="mt-3">
              <FicheSavant langue={lang} id="nawawi" />
            </div>
          </details>

          <QuizTrou langue={lang} numero={n} texte={h.textes[lang]} reserve={reserves[lang]} />
        </>
      )}

      <QueteDuJour langue={lang} idees={idees} />

      <section className="carte-ui p-6 text-sm" aria-labelledby="titre-source">
        <h2 id="titre-source" className="text-lg">
          {t.dOuVient}
        </h2>
        <ul className="mt-3 space-y-1 text-encre-douce">
          <li>
            {t.arabe}
            {t.deuxPoints}{" "}
            <a href={h.sources.ar.url} className="font-semibold text-emeraude underline" target="_blank" rel="noopener noreferrer">
              {h.sources.ar.edition}
            </a>{" "}
            ({libelle[h.relecture.texte_ar.statut]})
          </li>
          <li>
            {t.traduction}
            {t.deuxPoints}{" "}
            <a href={h.sources[lang].url} className="font-semibold text-emeraude underline" target="_blank" rel="noopener noreferrer">
              {h.sources[lang].edition}
            </a>{" "}
            ({libelle[relectureTraduction.statut]})
          </li>
          <li>
            {t.depotOrigine}
            {t.deuxPoints}{" "}
            <a href={nawawi.depot_source} className="font-semibold text-emeraude underline" target="_blank" rel="noopener noreferrer">
              hadith-api
            </a>
            , {t.version} {h.commit.slice(0, 7)}, {nawawi.licence_source}
          </li>
        </ul>
        <p className="mt-3">
          {t.traductionRemarque}{" "}
          <a href={signalement} className="font-semibold text-corail underline" target="_blank" rel="noopener noreferrer">
            {t.signaler}
          </a>
        </p>
      </section>
    </div>
  );
}
