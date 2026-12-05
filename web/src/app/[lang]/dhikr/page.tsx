import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Compteur, Memoriser, QuizSituations } from "@/components/invocations/Dhikr";
import { estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).dhikrTitre} | Safar at-Talib` };
}

export default async function PageDhikr({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-8">
      <section className="feuille-entree space-y-2">
        <h1 className="text-4xl md:text-5xl">📿 {t.dhikrTitre}</h1>
        <p className="max-w-3xl text-lg text-encre-douce">{t.dhikrIntro}</p>
      </section>
      <section className="space-y-4">
        <h2 className="text-3xl">🔢 {t.dhikrCompteur}</h2>
        <Compteur langue={lang} />
      </section>
      <section className="space-y-4">
        <h2 className="text-3xl">🧠 {t.dhikrMemoriser}</h2>
        <p className="text-encre-douce">{t.dhikrMemoriserIntro}</p>
        <Memoriser langue={lang} />
      </section>
      <section className="space-y-4">
        <h2 className="text-3xl">❓ {t.dhikrQuiz}</h2>
        <p className="text-encre-douce">{t.dhikrQuizIntro}</p>
        <QuizSituations langue={lang} />
      </section>
    </div>
  );
}
