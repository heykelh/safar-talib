import Link from "next/link";
import { notFound } from "next/navigation";
import { LecteurCoran } from "@/components/LecteurCoran";
import index from "@/data/coran.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).toutLeCoran} | Safar at-Talib` };
}

export default async function PageCoran({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8">
      <section className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <h1 className="text-4xl md:text-5xl">📖 {t.lectureTitre}</h1>
          <p className="text-lg text-encre-douce">{t.lectureIntro}</p>
          <LecteurCoran langue={lang} mode="jour" />
        </div>
        <aside className="carte-sombre motif h-fit p-6 lg:sticky lg:top-24">
          <h2 className="text-2xl">{t.toutLeCoran}</h2>
          <p className="mt-2 text-white/75">{t.toutLeCoranIntro}</p>
          <p className="mt-4 text-sm text-white/60">{t.sourceCoran}.</p>
        </aside>
      </section>

      <section className="space-y-4">
        <h2 className="text-3xl">{t.toutLeCoran}</h2>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {index.sourates.map((s) => (
            <li key={s.n}>
              <Link href={chemin(lang, `/coran/${s.n}/`)} className="carte-ui carte-survol flex items-center gap-3 p-4">
                <span className="grid h-11 w-11 shrink-0 rotate-45 place-items-center rounded-xl border-2 border-or/50 bg-or/10">
                  <span className="-rotate-45 font-pixel text-sm text-[#8a6412]">{s.n}</span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{s.nom}</span>
                  <span className="block text-xs text-encre-douce">
                    {lang === "en" && s.nomEn !== s.nom ? `${s.nomEn} · ` : ""}
                    {t.versets(s.versets)} · {t.revelation[s.revelation] ?? s.revelation}
                  </span>
                </span>
                <span lang="ar" dir="rtl" className="font-arabe text-lg text-emeraude">
                  {s.nomAr.replace(/^سُوْرَةُ\s*/, "")}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
