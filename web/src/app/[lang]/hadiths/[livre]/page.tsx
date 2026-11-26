import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheSavant } from "@/components/FicheSavant";
import bibliotheque from "@/data/bibliotheque.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

const SAVANTS: Record<string, string> = { bukhari: "bukhari", malik: "malik" };

export function generateStaticParams() {
  return bibliotheque.livres.map((l) => ({ livre: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; livre: string }> }): Promise<Metadata> {
  const { lang, livre } = await params;
  const l = bibliotheque.livres.find((x) => x.id === livre);
  if (!estLangue(lang) || !l) return {};
  return { title: `${l.nom[lang]} | Safar at-Talib` };
}

export default async function PageLivre({ params }: { params: Promise<{ lang: string; livre: string }> }) {
  const { lang, livre } = await params;
  const l = bibliotheque.livres.find((x) => x.id === livre);
  if (!estLangue(lang) || !l) notFound();
  const t = textes(lang);
  const sahih = l.id === "bukhari" || l.id === "muslim";
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <Link href={chemin(lang, "/hadiths/")} className="text-sm font-semibold text-encre-douce hover:text-emeraude">
        ← {t.bibTitre}
      </Link>
      <section className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-start">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl">{l.nom[lang]}</h1>
          <p className="text-lg text-encre-douce">{l.auteur[lang]}</p>
          <p className="text-encre-douce">
            {l.nb.toLocaleString(lang)} {t.bibHadiths} · {l.sections.length} {t.bibChapitres}
          </p>
          {sahih && <p className="rounded-2xl bg-emeraude/10 p-4 text-sm text-emeraude">{t.bibNoteSahih}</p>}
          {!sahih && l.id !== "qudsi" && <p className="rounded-2xl bg-or/10 p-4 text-sm text-[#6e4f0d]">{t.bibNoteSunan}</p>}
          {!l.langues.includes("fra") && lang === "fr" && <p className="text-sm text-encre-douce">ℹ️ {t.bibPasDeFrancais}</p>}
        </div>
        {SAVANTS[l.id] && <FicheSavant langue={lang} id={SAVANTS[l.id]!} />}
      </section>
      <section>
        <h2 className="text-2xl">{t.bibSommaire}</h2>
        <p className="mt-1 text-sm text-encre-douce">{t.bibTitresAnglais}</p>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2">
          {l.sections.map((s) => (
            <li key={s.n}>
              <Link href={chemin(lang, `/hadiths/${l.id}/${s.n}/`)} className="group flex items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-encre/5 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-emeraude/30">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sable font-pixel text-lg text-[#8a6412]">{s.n}</span>
                <span className="flex-1">
                  <span className="block font-semibold leading-snug">{s.titre || t.bibSansTitre}</span>
                  <span className="text-xs text-encre-douce">
                    {s.nb} {t.bibHadiths} · {s.premier}
                    {s.dernier !== s.premier ? ` → ${s.dernier}` : ""}
                  </span>
                </span>
                <span className="text-emeraude transition group-hover:translate-x-1">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
