// Assemble les données de la Quête pour l'application (les tests les assemblent eux-mêmes).
import coran from "@/data/coran.json";
import { nawawi } from "@/lib/contenu";
import { reserveDeMots } from "@/lib/quiz";
import { VILLES } from "@/contenu/villes";
import type { DonneesQuete } from "./generateurs.ts";

export function preparerDonnees(): DonneesQuete {
  const hadiths = nawawi.hadiths
    .filter((h) => h.textes && !h.en_correction)
    .map((h) => ({
      numero: h.numero,
      textes: { fr: h.textes!.fr, en: h.textes!.en },
      relu: h.relecture.traduction_fr.statut === "valide" && h.relecture.traduction_en.statut === "valide",
    }));
  return {
    sourates: coran.sourates.map((s) => ({ n: s.n, nom: s.nom, nomAr: s.nomAr, versets: s.versets })),
    hadiths,
    reserves: {
      fr: reserveDeMots(hadiths.map((h) => h.textes.fr), "fr"),
      en: reserveDeMots(hadiths.map((h) => h.textes.en), "en"),
    },
    villes: VILLES.map((v) => ({ slug: v.slug, nom: v.nom, quiz: v.quiz })),
  };
}

let cache: DonneesQuete | null = null;
export function donneesQuete(): DonneesQuete {
  return (cache ??= preparerDonnees());
}
