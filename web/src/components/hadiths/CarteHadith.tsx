"use client";

import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import type { Degre } from "@/lib/bibliotheque";

export interface HadithAffiche {
  numero: string;
  ar: string;
  fr: string;
  en: string;
  degres: Degre[];
}

const COULEURS_DEGRE: [RegExp, string][] = [
  [/sahih/i, "bg-emeraude/10 text-emeraude ring-emeraude/30"],
  [/hasan/i, "bg-[#2479b8]/10 text-[#1f6fa8] ring-[#2479b8]/30"],
  [/da.?if|daeef|weak/i, "bg-corail/10 text-[#b0472f] ring-corail/30"],
  [/mawdu|fabricat|munkar/i, "bg-encre/10 text-encre ring-encre/20"],
];

export function PastilleDegre({ degre }: { degre: Degre }) {
  const style = COULEURS_DEGRE.find(([r]) => r.test(degre.grade))?.[1] ?? "bg-encre/5 text-encre-douce ring-encre/10";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${style}`}>
      {degre.grade}
      <span className="font-normal opacity-75">· {degre.name}</span>
    </span>
  );
}

/** Un hadith : texte arabe, traduction(s), degrés donnés nommément par les savants (s'il y en a dans la source). */
export function CarteHadith({
  langue,
  hadith,
  titre,
  reference,
  traducteurConnu,
  lienSource,
  surligne,
}: {
  langue: Langue;
  hadith: HadithAffiche;
  titre?: string;
  reference: string;
  traducteurConnu: boolean;
  lienSource?: string;
  surligne?: string;
}) {
  const t = textes(langue);
  const traduction = langue === "fr" ? hadith.fr || hadith.en : hadith.en;
  const repli = langue === "fr" && !hadith.fr && !!hadith.en;
  const marquer = (texte: string) => {
    if (!surligne || surligne.length < 3) return texte;
    const i = texte.toLowerCase().indexOf(surligne.toLowerCase());
    if (i < 0) return texte;
    return (
      <>
        {texte.slice(0, i)}
        <mark className="rounded bg-or/40 px-0.5">{texte.slice(i, i + surligne.length)}</mark>
        {texte.slice(i + surligne.length)}
      </>
    );
  };
  return (
    <article className="carte-ui overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-or/15 bg-sable/50 px-5 py-2.5">
        <p className="text-sm font-bold text-[#8a6412]">
          {titre ? `${titre} · ` : ""}
          {reference}
        </p>
        {lienSource && (
          <a href={lienSource} target="_blank" rel="noreferrer" className="text-xs font-semibold text-emeraude underline-offset-4 hover:underline">
            {t.bibSourceLien} ↗
          </a>
        )}
      </header>
      <div className="space-y-3 px-5 py-4">
        {hadith.ar.trim() && (
          <p lang="ar" dir="rtl" className="font-arabe text-[1.35rem] leading-[2.1] text-encre">
            {hadith.ar}
          </p>
        )}
        {traduction.trim() ? (
          <p className="leading-relaxed text-encre-douce" lang={repli || langue === "en" ? "en" : "fr"}>
            {marquer(traduction)}
          </p>
        ) : (
          <p className="text-sm text-encre-douce italic">{t.bibSansTraduction}</p>
        )}
        {(repli || !traducteurConnu) && traduction.trim() && (
          <p className="text-xs text-encre-douce/80">⚠️ {repli ? t.bibRepliAnglais : t.bibTraducteurInconnu}</p>
        )}
        {hadith.degres.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-encre-douce">{t.bibDegres}</span>
            {hadith.degres.map((d) => (
              <PastilleDegre key={`${d.name}-${d.grade}`} degre={d} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
