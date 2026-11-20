import { SAVANTS } from "@/contenu/savants";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export function FicheSavant({ langue, id }: { langue: Langue; id: string }) {
  const s = SAVANTS[id];
  if (!s) return null;
  const t = textes(langue);
  return (
    <article className="carte-ui carte-survol h-full p-6">
      <div className="flex items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emeraude to-nuit text-or-clair shadow-md" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
            <path d="M12 2l2.6 5.4L20 6l-1.4 5.4L22 12l-3.4 1.6L20 18l-5.4-1.4L12 22l-2.6-5.4L4 18l1.4-5.4L2 12l3.4-1.6L4 6l5.4 1.4Z" />
          </svg>
        </span>
        <div className="min-w-0">
          <h3 className="text-xl">{s.nom[langue]}</h3>
          <p lang="ar" dir="rtl" className="font-arabe text-lg text-emeraude">
            {s.nomAr}
          </p>
          <p className="text-sm text-encre-douce">{s.dates[langue]}</p>
        </div>
      </div>
      <p className="mt-4 leading-relaxed text-encre">{s.bio[langue]}</p>
      {s.oeuvres && (
        <p className="mt-3 rounded-2xl bg-sable/70 p-3 text-sm">
          <span className="font-semibold text-emeraude">
            📚 {t.oeuvres}
            {t.deuxPoints}
          </span>{" "}
          {s.oeuvres[langue]}
        </p>
      )}
    </article>
  );
}
