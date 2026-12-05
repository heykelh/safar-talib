import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ListeInvocations } from "@/components/invocations/Invocations";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).invTitre} | Safar at-Talib` };
}

export default async function PageInvocations({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <section className="feuille-entree grid gap-4 md:grid-cols-[1.5fr_1fr] md:items-end">
        <div className="space-y-2">
          <h1 className="text-4xl md:text-5xl">🤲 {t.invTitre}</h1>
          <p className="text-lg text-encre-douce">{t.invIntro}</p>
        </div>
        <Link href={chemin(lang, "/dhikr/")} className="ciel-etoile group block rounded-3xl p-5 text-white shadow-lg transition hover:-translate-y-1">
          <p className="font-pixel text-xl">📿 {t.dhikrTitre}</p>
          <p className="text-sm text-white/80">{t.invVersDhikr}</p>
        </Link>
      </section>
      <ListeInvocations langue={lang} />
      <p className="text-xs text-encre-douce">ℹ️ {t.invSourceNote}</p>
    </div>
  );
}
