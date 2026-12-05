"use client";

import { useState } from "react";
import bibliotheque from "@/data/bibliotheque.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useActivite } from "@/lib/progression";
import { CarteHadith } from "./CarteHadith";

export interface HadithTheme {
  ref: string;
  livre: string;
  numero: string;
  chapitre: number;
  ar: string;
  fr: string;
  en: string;
  degres: { name: string; grade: string }[];
  sujet: { fr: string; en: string };
  id?: string;
  categorie?: string;
  repetitions?: number;
  extrait?: { ar: string; fr: string; en: string };
}

/** Sélection de hadiths sur un thème : on ouvre chaque hadith comme une carte à découvrir. */
export function HadithsTheme({ langue, hadiths, theme }: { langue: Langue; hadiths: HadithTheme[]; theme: string }) {
  const t = textes(langue);
  const [ouvert, setOuvert] = useState<string | null>(hadiths[0]?.ref ?? null);
  const { noter, fait } = useActivite();
  const lus = hadiths.filter((h) => fait("theme", `${theme}:${h.ref}`)).length;
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-encre/8">
          <div className="h-full rounded-full bg-gradient-to-r from-emeraude to-emeraude-claire transition-all duration-700" style={{ width: `${(lus / hadiths.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold text-encre-douce">
          {lus}/{hadiths.length} {t.themeLus}
        </span>
      </div>
      {hadiths.map((h, i) => {
        const livre = bibliotheque.livres.find((l) => l.id === h.livre)!;
        const estOuvert = ouvert === h.ref;
        const lu = fait("theme", `${theme}:${h.ref}`);
        return (
          <div key={h.ref}>
            <button
              type="button"
              aria-expanded={estOuvert}
              onClick={() => {
                setOuvert(estOuvert ? null : h.ref);
                if (!estOuvert) noter("theme", `${theme}:${h.ref}`);
              }}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${estOuvert ? "bg-emeraude text-white shadow-lg" : "bg-white ring-1 ring-encre/5 hover:-translate-y-0.5 hover:shadow-md"}`}
            >
              <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl font-pixel ${estOuvert ? "bg-white/15" : lu ? "bg-emeraude/10 text-emeraude" : "bg-sable text-[#8a6412]"}`}>{lu && !estOuvert ? "✓" : i + 1}</span>
              <span className="flex-1 font-semibold">{h.sujet[langue]}</span>
              <span className={`text-xs ${estOuvert ? "text-white/80" : "text-encre-douce"}`}>
                {livre.nom[langue]} {h.numero}
              </span>
            </button>
            {estOuvert && (
              <div className="monte mt-2">
                <CarteHadith
                  langue={langue}
                  hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }}
                  reference={`${livre.nom[langue]} ${h.numero}`}
                  traducteurConnu={langue === "en" && !!(livre.traducteurs as Record<string, string>).eng}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
