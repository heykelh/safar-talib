"use client";

import { useMemo, useState } from "react";
import { CATEGORIES_INVOCATIONS, INVOCATIONS_CORAN } from "@/contenu/invocations";
import bibliotheque from "@/data/bibliotheque.json";
import theme from "@/data/themes/invocations.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useActivite, useFavoris } from "@/lib/progression";
import { Passage } from "../coran/Passage";
import { ReglagesCoran } from "../coran/Verset";
import { CarteHadith, PastilleDegre } from "../hadiths/CarteHadith";
import type { HadithTheme } from "../hadiths/HadithsTheme";

export const INVOCATIONS = theme.hadiths as HadithTheme[];
const livre = (id: string) => bibliotheque.livres.find((l) => l.id === id)!;

/** Une invocation : situation, texte arabe, phonétique, et le hadith source avec sa traduction. */
export function CarteInvocation({ langue, h }: { langue: Langue; h: HadithTheme }) {
  const t = textes(langue);
  const { favoris, basculer } = useFavoris();
  const { noter } = useActivite();
  const [source, setSource] = useState(false);
  const id = h.id ?? h.ref;
  const fav = favoris.includes(id);
  const l = livre(h.livre);
  return (
    <article id={id} className="carte-ui scroll-mt-28 overflow-hidden">
      <header className="flex items-start gap-3 border-b border-or/15 bg-sable/50 px-5 py-3">
        <h3 className="flex-1 text-lg leading-snug" style={{ fontFamily: "inherit", fontWeight: 700 }}>
          {h.sujet[langue]}
        </h3>
        <button type="button" onClick={() => basculer(id)} aria-pressed={fav} title={t.invFavori} className={`text-2xl transition active:scale-90 ${fav ? "text-or" : "text-encre/20 hover:text-or/60"}`}>
          {fav ? "★" : "☆"}
        </button>
      </header>
      <div className="space-y-3 px-5 py-4">
        {h.extrait ? (
          <>
            <p lang="ar" dir="rtl" className="font-arabe text-[1.7rem] leading-[2.1] text-encre">
              {h.extrait.ar}
            </p>
            <p className="font-medium text-emeraude italic">{langue === "fr" ? h.extrait.fr : h.extrait.en}</p>
          </>
        ) : (
          <p className="text-sm text-encre-douce">{t.invPasExtrait}</p>
        )}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-encre-douce">
            {l.nom[langue]} {h.numero}
          </span>
          {h.degres.map((d) => (
            <PastilleDegre key={`${d.name}${d.grade}`} degre={d} />
          ))}
        </div>
        <button
          type="button"
          className="text-sm font-semibold text-emeraude underline-offset-4 hover:underline"
          aria-expanded={source}
          onClick={() => {
            setSource(!source);
            if (!source) noter("invocation", id);
          }}
        >
          {source ? t.invMasquerSource : t.invVoirSource} ▾
        </button>
        {source && (
          <div className="monte">
            <CarteHadith langue={langue} hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }} reference={`${l.nom[langue]} ${h.numero}`} traducteurConnu={langue === "en" && !!(l.traducteurs as Record<string, string>).eng} />
          </div>
        )}
      </div>
    </article>
  );
}

export function ListeInvocations({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [categorie, setCategorie] = useState<string>("tout");
  const [recherche, setRecherche] = useState("");
  const { favoris } = useFavoris();

  const liste = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return INVOCATIONS.filter((h) => {
      if (categorie === "favoris") return favoris.includes(h.id ?? h.ref);
      if (categorie !== "tout" && h.categorie !== categorie) return false;
      if (q.length >= 2) return h.sujet[langue].toLowerCase().includes(q) || (h.extrait?.[langue] ?? "").toLowerCase().includes(q) || h.en.toLowerCase().includes(q) || h.fr.toLowerCase().includes(q);
      return true;
    });
  }, [categorie, recherche, favoris, langue]);

  const montrerCoran = (categorie === "tout" || categorie === "coran") && recherche.trim().length < 2;

  return (
    <div className="space-y-5">
      <div className="sticky top-[68px] z-20 -mx-1 space-y-2 bg-ivoire/90 px-1 py-2 backdrop-blur-lg">
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder={t.invRechercher}
          className="w-full rounded-2xl border border-encre/10 bg-white px-4 py-3 shadow-sm outline-none focus:border-emeraude focus:ring-2 focus:ring-emeraude/20"
        />
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          {[{ id: "tout", icone: "✨", nom: { fr: "Tout", en: "All" } }, { id: "favoris", icone: "★", nom: { fr: "Mes favoris", en: "My favourites" } }, ...CATEGORIES_INVOCATIONS].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategorie(c.id)}
              aria-pressed={categorie === c.id}
              className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition ${categorie === c.id ? "bg-emeraude text-white shadow" : "bg-white text-encre-douce ring-1 ring-encre/10 hover:ring-emeraude/40"}`}
            >
              {c.icone} {c.nom[langue]}
            </button>
          ))}
        </div>
      </div>
      {categorie === "favoris" && liste.length === 0 && <p className="rounded-2xl bg-or/10 p-4 text-sm">☆ {t.invFavorisVide}</p>}
      {categorie !== "coran" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {liste.map((h) => (
            <CarteInvocation key={h.id ?? h.ref} langue={langue} h={h} />
          ))}
        </div>
      )}
      {montrerCoran && (
        <section className="space-y-4">
          <h2 className="text-2xl">📖 {CATEGORIES_INVOCATIONS.find((c) => c.id === "coran")!.nom[langue]}</h2>
          <ReglagesCoran langue={langue} />
          {INVOCATIONS_CORAN.map((c) => (
            <Passage key={c.id} langue={langue} sourate={c.s} debut={c.d} fin={c.f} titre={c.sujet[langue]} />
          ))}
        </section>
      )}
    </div>
  );
}
