import Link from "next/link";
import { notFound } from "next/navigation";
import { Apparition } from "@/components/Apparition";
import { FicheSavant } from "@/components/FicheSavant";
import { Monument } from "@/components/Monuments";
import { QueteDuJour } from "@/components/QueteDuJour";
import { QuizVille } from "@/components/QuizVille";
import { NOMS_MONUMENTS } from "@/contenu/monuments";
import { VILLES, villeParSlug } from "@/contenu/villes";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export const dynamicParams = false;

export function generateStaticParams() {
  return VILLES.map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const v = villeParSlug(slug);
  if (!v || !estLangue(lang)) return {};
  return { title: `${v.nom[lang]} | Safar at-Talib`, description: v.accroche[lang] };
}

/** Mélange les réponses (toujours dans le même ordre pour une question donnée). */
function melanger<T>(elements: T[], graine: string): T[] {
  let h = 0;
  for (const c of graine) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const copie = [...elements];
  for (let i = copie.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [copie[i], copie[j]] = [copie[j]!, copie[i]!];
  }
  return copie;
}

export default async function PageVille({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const v = villeParSlug(slug);
  if (!v || !estLangue(lang)) notFound();
  const t = textes(lang);
  const i = VILLES.indexOf(v);
  const precedente = VILLES[i - 1];
  const suivante = VILLES[i + 1];
  const monument = NOMS_MONUMENTS[v.slug]?.[lang] ?? "";

  return (
    <>
      {/* En-tête : le monument phare */}
      <section className="ciel-etoile relative overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pt-8 pb-16 md:grid-cols-[1fr_1.1fr] md:pb-24">
          <div className="feuille-entree order-2 md:order-1">
            <Link href={chemin(lang)} className="text-sm text-white/70 hover:text-white">
              ← {t.retourCarte}
            </Link>
            <p className="mt-4 pastille bg-white/10 text-or-clair">{t.etape(i + 1, VILLES.length)}</p>
            <h1 className="mt-3 text-5xl md:text-6xl">{v.nom[lang]}</h1>
            <p lang="ar" dir="rtl" className="text-left font-arabe text-4xl text-or-clair">
              {v.nomAr}
            </p>
            <p className="mt-4 text-xl text-white/85">{v.accroche[lang]}</p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-or/90 px-4 py-1.5 text-sm font-bold text-nuit">
              {t.science}
              {t.deuxPoints} {v.science[lang]}
            </p>
          </div>
          <figure className="order-1 mx-auto w-full max-w-[15rem] md:order-2 md:max-w-none">
            <div className="flotte overflow-hidden rounded-[2.5rem] border-4 border-white/15 shadow-2xl">
              <Monument slug={v.slug} className="aspect-square w-full" titre={monument} />
            </div>
            <figcaption className="mt-3 text-center text-sm text-white/70">
              {t.monumentPhare}
              {t.deuxPoints} {monument}
            </figcaption>
          </figure>
        </div>
        <svg viewBox="0 0 1440 60" className="absolute -bottom-px left-0 w-full text-ivoire" preserveAspectRatio="none" aria-hidden>
          <path d="M0,40 C240,10 480,60 720,35 C960,10 1200,55 1440,30 L1440,60 L0,60 Z" fill="currentColor" />
        </svg>
      </section>

      <div className="mx-auto max-w-4xl space-y-10 px-4 py-10">
        <Apparition>
          <section className="space-y-4" aria-labelledby="titre-histoire">
            <h2 id="titre-histoire" className="text-3xl">
              {t.histoire}
            </h2>
            {v.histoire.map((p, j) => (
              <p key={j} className="text-lg leading-relaxed text-encre">
                {p[lang]}
              </p>
            ))}
          </section>
        </Apparition>

        <Apparition>
          <aside className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-or-clair/60 to-sable p-6">
            <p className="font-pixel text-lg text-[#8a6412]">💡 {t.leSavaisTu}</p>
            <p className="mt-2 text-lg">{v.leSavaisTu[lang]}</p>
          </aside>
        </Apparition>

        {v.savants.length > 0 && (
          <section className="space-y-4" aria-labelledby="titre-savants">
            <Apparition>
              <h2 id="titre-savants" className="text-3xl">
                {t.savants}
              </h2>
            </Apparition>
            <div className="grid gap-4 md:grid-cols-2">
              {v.savants.map((id, k) => (
                <Apparition key={id} delai={k * 120}>
                  <FicheSavant langue={lang} id={id} />
                </Apparition>
              ))}
            </div>
          </section>
        )}

        {v.lien && (
          <Apparition>
            <Link href={chemin(lang, v.lien.chemin)} className="carte-ui carte-survol flex items-center justify-between gap-4 p-6">
              <span>
                <span className="block text-sm font-semibold text-emeraude">📜 {t.allerPlusLoin}</span>
                <span className="block font-pixel text-2xl">{v.lien.libelle[lang]}</span>
              </span>
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-emeraude text-xl text-white">→</span>
            </Link>
          </Apparition>
        )}

        <Apparition>
          <QuizVille
            langue={lang}
            slug={v.slug}
            nom={v.nom[lang]}
            nomAr={v.nomAr}
            questions={v.quiz.map((q, k) => {
              const ordre = melanger(
                q.choix.map((_, n) => n),
                `${v.slug}-${k}`,
              );
              return { question: q.question[lang], choix: ordre.map((n) => q.choix[n]![lang]), bonne: ordre.indexOf(q.bonne), explication: q.explication[lang] };
            })}
          />
        </Apparition>

        <Apparition>
          <QueteDuJour langue={lang} idees={v.quetes.map((q, k) => ({ id: `ville:${v.slug}:${k}`, texte: q[lang], nonRelue: true }))} />
        </Apparition>

        <p className="text-sm text-encre-douce">{t.contenuNonRelu}</p>

        <nav className="grid gap-3 sm:grid-cols-2">
          {precedente ? (
            <Link href={chemin(lang, `/ville/${precedente.slug}/`)} className="carte-ui carte-survol flex items-center gap-3 p-3">
              <Monument slug={precedente.slug} className="h-14 w-14 rounded-xl" />
              <span>
                <span className="block text-xs text-encre-douce">←</span>
                <span className="font-semibold">{precedente.nom[lang]}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {suivante && (
            <Link href={chemin(lang, `/ville/${suivante.slug}/`)} className="carte-ui carte-survol flex items-center justify-end gap-3 p-3 text-right">
              <span>
                <span className="block text-xs text-encre-douce">→</span>
                <span className="font-semibold">{suivante.nom[lang]}</span>
              </span>
              <Monument slug={suivante.slug} className="h-14 w-14 rounded-xl" />
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
