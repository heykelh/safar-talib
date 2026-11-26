import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LecteurChapitre } from "@/components/hadiths/LecteurChapitre";
import bibliotheque from "@/data/bibliotheque.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export function generateStaticParams() {
  return bibliotheque.livres.flatMap((l) => l.sections.map((s) => ({ livre: l.id, chapitre: String(s.n) })));
}

function trouver(livre: string, chapitre: string) {
  const l = bibliotheque.livres.find((x) => x.id === livre);
  const s = l?.sections.find((x) => String(x.n) === chapitre);
  return l && s ? { l, s } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; livre: string; chapitre: string }> }): Promise<Metadata> {
  const { lang, livre, chapitre } = await params;
  const r = trouver(livre, chapitre);
  if (!estLangue(lang) || !r) return {};
  return { title: `${r.l.nom[lang]} ${chapitre}. ${r.s.titre} | Safar at-Talib` };
}

export default async function PageChapitre({ params }: { params: Promise<{ lang: string; livre: string; chapitre: string }> }) {
  const { lang, livre, chapitre } = await params;
  const r = trouver(livre, chapitre);
  if (!estLangue(lang) || !r) notFound();
  const t = textes(lang);
  const { l, s } = r;
  const i = l.sections.findIndex((x) => x.n === s.n);
  const precedent = l.sections[i - 1];
  const suivant = l.sections[i + 1];
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link href={chemin(lang, `/hadiths/${l.id}/`)} className="text-sm font-semibold text-encre-douce hover:text-emeraude">
        ← {l.nom[lang]}
      </Link>
      <header className="feuille-entree space-y-2">
        <p className="pastille bg-sable text-[#8a6412]">
          {t.bibChapitre} {s.n} · {s.nb} {t.bibHadiths}
        </p>
        <h1 className="text-3xl md:text-4xl">{s.titre || t.bibSansTitre}</h1>
      </header>
      <LecteurChapitre langue={lang} livre={l.id} section={s.n} />
      <nav className="flex flex-wrap justify-between gap-3 pt-4">
        {precedent ? (
          <Link href={chemin(lang, `/hadiths/${l.id}/${precedent.n}/`)} className="bouton bouton-doux">
            ← {precedent.titre || precedent.n}
          </Link>
        ) : (
          <span />
        )}
        {suivant && (
          <Link href={chemin(lang, `/hadiths/${l.id}/${suivant.n}/`)} className="bouton bouton-principal">
            {suivant.titre || suivant.n} →
          </Link>
        )}
      </nav>
    </div>
  );
}
