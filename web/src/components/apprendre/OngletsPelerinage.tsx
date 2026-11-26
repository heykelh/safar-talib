"use client";

import { useState } from "react";
import { HAJJ, OMRA } from "@/contenu/pelerinage";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { Parcours } from "./Parcours";

export function OngletsPelerinage({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [onglet, setOnglet] = useState<"omra" | "hajj">("omra");
  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-2xl bg-encre/5 p-1" role="tablist">
        {(["omra", "hajj"] as const).map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={onglet === o}
            onClick={() => setOnglet(o)}
            className={`rounded-xl px-5 py-2.5 font-bold transition ${onglet === o ? "bg-white text-emeraude shadow" : "text-encre-douce hover:text-encre"}`}
          >
            {o === "omra" ? `🕋 ${t.pelOmra}` : `🏔️ ${t.pelHajj}`}
          </button>
        ))}
      </div>
      <p className="max-w-3xl text-encre-douce">{onglet === "omra" ? t.pelOmraIntro : t.pelHajjIntro}</p>
      {onglet === "omra" ? <Parcours key="omra" langue={langue} etapes={OMRA} prefixe="omra:" /> : <Parcours key="hajj" langue={langue} etapes={HAJJ} prefixe="hajj:" />}
    </div>
  );
}
