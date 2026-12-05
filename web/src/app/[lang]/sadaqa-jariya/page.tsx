import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HadithsTheme } from "@/components/hadiths/HadithsTheme";
import { GuidePuits, IdeesEtCarnet } from "@/components/jariya/Jariya";
import { SOURCES_PUITS } from "@/contenu/puits";
import theme from "@/data/themes/jariya.json";
import { estLangue } from "@/i18n/langues";

const T = {
  fr: {
    titre: "Sadaqa jariya",
    surtitre: "L'aumône qui continue",
    intro: "Certaines bonnes actions continuent de porter leurs fruits après la mort. Ici, tu découvres les textes, des idées concrètes pour en faire le plus possible, et un guide pour comprendre comment se construit un puits.",
    hadithsTitre: "Ce que disent les hadiths",
    hadithsIntro: "Ouvre chaque hadith pour lire le texte complet en arabe et sa traduction, avec les jugements des savants quand la source les donne.",
    ideesTitre: "Des idées pour en faire plus",
    ideesIntro: "Choisis une idée, fais-la, puis note-la dans ton carnet privé. Une petite action régulière vaut mieux qu'une grande action oubliée.",
    puitsTitre: "Construire un puits, étape par étape",
    puitsIntro: "Donner de l'eau est l'une des aumônes les plus citées. Ce guide explique comment un puits est construit pour durer, afin que tu saches quoi demander à une association ou à une équipe sur place.",
    avertissement: "Ce guide est un résumé pédagogique tiré des sources ci-dessous ; il n'a pas encore été relu par un spécialiste. Il ne remplace ni une étude hydrogéologique, ni des puisatiers qualifiés, ni les règles du pays concerné. Vérifie toujours par toi-même, et Allah sait mieux.",
    sources: "Sources du guide",
  },
  en: {
    titre: "Sadaqa jariya",
    surtitre: "Charity that keeps flowing",
    intro: "Some good deeds keep bearing fruit after death. Here you will find the texts, concrete ideas to do as much as possible, and a guide to understand how a well is built.",
    hadithsTitre: "What the hadiths say",
    hadithsIntro: "Open each hadith to read the full Arabic text and its translation, with scholars' gradings when the source gives them.",
    ideesTitre: "Ideas to do more",
    ideesIntro: "Pick an idea, do it, then log it in your private notebook. A small regular deed is better than a big forgotten one.",
    puitsTitre: "Building a well, step by step",
    puitsIntro: "Giving water is one of the most cited forms of charity. This guide explains how a well is built to last, so you know what to ask a charity or a local team.",
    avertissement: "This guide is an educational summary of the sources below; it has not yet been reviewed by a specialist. It does not replace a hydrogeological survey, qualified well diggers or the rules of the country concerned. Always check for yourself, and Allah knows best.",
    sources: "Guide sources",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${T[lang].titre} | Safar at-Talib` };
}

export default async function PageJariya({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = T[lang];
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-8">
      <section className="feuille-entree relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1d6fa5] to-[#0f3f62] p-7 text-white shadow-2xl sm:p-10">
        <div className="pointer-events-none absolute -top-6 right-6 text-[8rem] leading-none select-none" aria-hidden>
          💧
        </div>
        <p className="pastille bg-white/15 text-white">{t.surtitre}</p>
        <h1 className="mt-3 max-w-xl text-4xl md:text-5xl">{t.titre}</h1>
        <p className="mt-3 max-w-2xl text-white/85">{t.intro}</p>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">📜 {t.hadithsTitre}</h2>
        <p className="text-encre-douce">{t.hadithsIntro}</p>
        <HadithsTheme langue={lang} hadiths={theme.hadiths} theme="jariya" />
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">🌱 {t.ideesTitre}</h2>
        <p className="text-encre-douce">{t.ideesIntro}</p>
        <IdeesEtCarnet langue={lang} />
      </section>

      <section id="puits" className="space-y-4">
        <h2 className="text-3xl">🚰 {t.puitsTitre}</h2>
        <p className="text-encre-douce">{t.puitsIntro}</p>
        <GuidePuits langue={lang} />
        <p className="rounded-2xl bg-sable p-4 text-sm">ℹ️ {t.avertissement}</p>
        <details className="carte-ui p-5">
          <summary className="cursor-pointer font-semibold">📚 {t.sources}</summary>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
            {SOURCES_PUITS.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-emeraude underline">
                  {s.titre}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
