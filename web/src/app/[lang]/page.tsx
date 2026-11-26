import Link from "next/link";
import { notFound } from "next/navigation";
import { Apparition } from "@/components/Apparition";
import { Avertissement } from "@/components/Avertissement";
import { CarteVoyage } from "@/components/CarteVoyage";
import { DefiDuJour } from "@/components/DefiDuJour";
import { LecteurCoran } from "@/components/LecteurCoran";
import { ListeVilles } from "@/components/ListeVilles";
import { Monument } from "@/components/Monuments";
import { Partager } from "@/components/Partager";
import { QueteDuJour } from "@/components/QueteDuJour";
import { SAVANTS } from "@/contenu/savants";
import { VILLES, villesPourCarte } from "@/contenu/villes";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { nawawi } from "@/lib/contenu";

export default async function Accueil({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  const villes = villesPourCarte(lang);

  // Idées de bonnes actions : les quêtes des villes et celles des hadiths
  const idees = [
    ...VILLES.flatMap((v) => v.quetes.map((q, i) => ({ id: `ville:${v.slug}:${i}`, texte: q[lang], nonRelue: true }))),
    ...nawawi.hadiths.flatMap((h) => (h.quete ? [{ id: `nawawi:${h.numero}`, texte: h.quete[lang], nonRelue: h.quete.statut !== "valide" }] : [])),
  ];
  const stats = [
    { n: VILLES.length, l: t.statVilles },
    { n: Object.keys(SAVANTS).length, l: t.statSavants },
    { n: nawawi.hadiths.length, l: t.statHadiths },
    { n: 114, l: t.statSourates },
  ];

  return (
    <>
      {/* Bandeau d'accueil */}
      <section className="ciel-etoile relative overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-20 md:grid-cols-[1.15fr_1fr] md:pt-20 md:pb-28">
          <div className="feuille-entree">
            <p lang="ar" dir="rtl" className="text-left font-arabe text-3xl text-or-clair md:text-4xl">
              {t.heroSurtitre}
            </p>
            <h1 className="mt-3 text-4xl leading-tight md:text-6xl">
              <span className="degrade-or">{t.sousTitre}</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">{t.heroIntro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#carte" className="bouton bouton-or px-6 py-3 text-base">
                {t.commencer} →
              </a>
              <a href="#lecture" className="bouton bouton-clair px-6 py-3 text-base">
                📖 {t.lireCoran}
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-4 gap-4">
              {stats.map((s) => (
                <div key={s.l}>
                  <dt className="sr-only">{s.l}</dt>
                  <dd className="font-pixel text-3xl text-or-clair">{s.n}</dd>
                  <dd className="text-xs text-white/60">{s.l}</dd>
                </div>
              ))}
            </dl>
          </div>
          {/* Mosaïque flottante des monuments */}
          <div className="relative mx-auto hidden h-[420px] w-full max-w-md md:block" aria-hidden>
            {[
              { slug: "la-mecque", c: "top-0 left-8 h-44 w-44", d: "0s" },
              { slug: "jerusalem", c: "top-10 right-0 h-36 w-36", d: "1.2s" },
              { slug: "tombouctou", c: "bottom-6 left-0 h-36 w-36", d: "2.1s" },
              { slug: "cordoue", c: "bottom-0 right-10 h-40 w-40", d: "0.7s" },
              { slug: "boukhara", c: "top-1/2 left-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2", d: "1.6s" },
            ].map((m) => (
              <div key={m.slug} className={`absolute ${m.c}`}>
                <div className="flotte h-full w-full overflow-hidden rounded-[2rem] border-4 border-white/15 shadow-2xl" style={{ animationDelay: m.d }}>
                  <Monument slug={m.slug} className="h-full w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <svg viewBox="0 0 1440 60" className="absolute -bottom-px left-0 w-full text-ivoire" preserveAspectRatio="none" aria-hidden>
          <path d="M0,40 C240,10 480,60 720,35 C960,10 1200,55 1440,30 L1440,60 L0,60 Z" fill="currentColor" />
        </svg>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-10 md:space-y-24">
        {/* La carte */}
        <section id="carte" className="scroll-mt-20 space-y-5">
          <Apparition>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-3xl md:text-4xl">{t.carteTitre}</h2>
                <p className="mt-1 text-encre-douce">{t.carteSousTitre}</p>
              </div>
            </div>
          </Apparition>
          <Apparition delai={100}>
            <CarteVoyage langue={lang} villes={villes} />
          </Apparition>
        </section>

        {/* Défi du jour */}
        <Apparition>
          <DefiDuJour langue={lang} />
        </Apparition>

        {/* Lecture du jour et bonne action */}
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Apparition>
            <div id="lecture" className="scroll-mt-20 space-y-4">
              <div>
                <h2 className="text-3xl">📖 {t.lectureTitre}</h2>
                <p className="mt-1 text-encre-douce">{t.lectureIntro}</p>
              </div>
              <LecteurCoran langue={lang} mode="jour" />
            </div>
          </Apparition>
          <div className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <Apparition delai={150}>
              <div id="bonne-action" className="scroll-mt-24">
                <QueteDuJour langue={lang} idees={idees} titre={t.bonneActionTitre} aide={t.bonneActionAide} selonLaDate />
              </div>
            </Apparition>
            <Apparition delai={250}>
              <div className="carte-sombre relative overflow-hidden p-6">
                <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-emeraude-claire/25 blur-3xl" />
                <h2 className="text-2xl">✨ {t.partagerTitre}</h2>
                <p className="mt-2 text-white/75">{t.partagerIntro}</p>
                <Partager langue={lang} className="bouton bouton-or mt-4" />
              </div>
            </Apparition>
          </div>
        </section>

        {/* La Quête */}
        <Apparition>
          <Link href={chemin(lang, "/quete/")} className="ciel-etoile group relative block overflow-hidden rounded-[2rem] p-7 text-white shadow-2xl transition hover:-translate-y-1 sm:p-10">
            <div className="pointer-events-none absolute -top-16 -right-10 h-64 w-64 rounded-full bg-or/25 blur-3xl" />
            <div className="relative grid items-center gap-6 md:grid-cols-[1fr_auto]">
              <div>
                <p className="pastille bg-or text-nuit">🧭 {t.menuQuete}</p>
                <h2 className="mt-3 text-3xl md:text-4xl">
                  <span className="degrade-or">{t.jeuAccueilTitre}</span>
                </h2>
                <p className="mt-2 max-w-xl text-white/80">{t.jeuAccueilTexte}</p>
                <span className="bouton bouton-or mt-5 px-6 py-3 text-base">
                  {t.jeuAccueilBouton} <span className="transition group-hover:translate-x-1">→</span>
                </span>
              </div>
              <div className="hidden grid-cols-3 gap-3 md:grid" aria-hidden>
                {["📖", "📜", "🌴", "🕌", "🏛️", "💚"].map((e, i) => (
                  <span key={e} className="flotte grid h-20 w-20 place-items-center rounded-3xl bg-white/10 text-4xl ring-1 ring-white/15" style={{ animationDelay: `${i * 0.4}s` }}>
                    {e}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        </Apparition>

        {/* Les villes */}
        <section className="space-y-6">
          <Apparition>
            <h2 className="text-3xl md:text-4xl">{t.listeVilles}</h2>
          </Apparition>
          <Apparition delai={100}>
            <ListeVilles langue={lang} villes={villes} />
          </Apparition>
        </section>

        <Apparition>
          <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
            <Avertissement langue={lang} />
            <Link href={chemin(lang, "/carnet/")} className="bouton bouton-principal justify-self-start px-6 py-3">
              📔 {t.carnetTitre} →
            </Link>
          </div>
        </Apparition>
      </div>
    </>
  );
}
