"use client";

import Link from "next/link";
import { HAJJ, OMRA } from "@/contenu/pelerinage";
import { PRECHES } from "@/contenu/preches";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { serieDeJours, useActivite, useLecture, useParcours, useRamadan } from "@/lib/progression";

/** Résumé privé de tout ce qui a été appris dans l'application (aucun classement). */
export function MesApprentissages({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const { activites } = useActivite();
  const { etapes } = useParcours();
  const { suivi } = useRamadan();
  const { lecture } = useLecture();
  const journal = (activites as { journal?: Record<string, string[]> }).journal ?? {};
  const serie = serieDeJours(new Set([...Object.keys(journal), ...lecture.jours]));
  const nb = (type: string) => (activites.faites as Record<string, string[] | undefined>)[type]?.length ?? 0;
  const lignes = [
    { icone: "🔥", libelle: t.mesSerie, valeur: t.defiSerie(serie), href: "/" },
    { icone: "📖", libelle: t.mesVersets, valeur: String(lecture.versets.length), href: "/coran/" },
    { icone: "📚", libelle: t.mesChapitres, valeur: String(nb("chapitre")), href: "/hadiths/" },
    { icone: "📜", libelle: t.mesHadithsThemes, valeur: String(nb("theme")), href: "/apprendre/" },
    { icone: "🕋", libelle: t.pelOmra, valeur: `${OMRA.filter((e) => etapes.includes(e.id)).length}/${OMRA.length}`, href: "/omra-hajj/" },
    { icone: "🏔️", libelle: t.pelHajj, valeur: `${HAJJ.filter((e) => etapes.includes(e.id)).length}/${HAJJ.length}`, href: "/omra-hajj/" },
    { icone: "🌙", libelle: t.mesRamadan, valeur: `${Object.values(suivi).filter((c) => c.length >= 3).length}/30`, href: "/ramadan/" },
    { icone: "🎙️", libelle: t.mesPreches, valeur: `${PRECHES.filter((p) => (activites.faites.preche ?? []).includes(p.id)).length}/${PRECHES.length}`, href: "/preche/" },
    { icone: "🤲", libelle: t.invTitre, valeur: String(nb("invocation")), href: "/invocations/" },
    { icone: "📿", libelle: t.dhikrTitre, valeur: String(nb("dhikr")), href: "/dhikr/" },
    { icone: "🌿", libelle: t.appMedecineTitre, valeur: String((activites.faites.fiche ?? []).filter((f) => f.startsWith("medecine:")).length), href: "/medecine-prophetique/" },
    { icone: "🎯", libelle: t.mesDefis, valeur: String(nb("defi")), href: "/" },
  ];
  return (
    <section className="space-y-3">
      <h2 className="text-2xl">🎓 {t.mesTitre}</h2>
      <p className="text-sm text-encre-douce">{t.mesIntro(activites.points)}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {lignes.map((l) => (
          <Link key={l.libelle} href={chemin(langue, l.href)} className="carte-ui carte-survol p-4">
            <span className="text-2xl">{l.icone}</span>
            <p className="mt-1 font-pixel text-2xl text-emeraude">{l.valeur}</p>
            <p className="text-xs text-encre-douce">{l.libelle}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
