"use client";

import Link from "next/link";
import { useState } from "react";
import index from "@/data/coran.json";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useActivite, useRamadan, type CaseRamadan } from "@/lib/progression";
import { Confettis } from "../Confettis";

const CASES: { id: CaseRamadan; icone: string }[] = [
  { id: "jeune", icone: "🌙" },
  { id: "tarawih", icone: "🕌" },
  { id: "juz", icone: "📖" },
  { id: "sadaqa", icone: "🤝" },
  { id: "dua", icone: "🤲" },
];

const JUZ = index.juz as [number, number, number, number][];
const nom = (s: number) => index.sourates[s - 1]!.nom;

/** Suivi privé des 30 jours de Ramadan, avec le plan de lecture d'un juz' par jour. */
export function SuiviRamadan({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const { suivi, basculer, effacer } = useRamadan();
  const { noter } = useActivite();
  const [jour, setJour] = useState(1);
  const [fete, setFete] = useState(0);
  const [confirmer, setConfirmer] = useState(false);
  const cochees = suivi[jour] ?? [];
  const juz = JUZ[jour - 1]!;
  const joursComplets = Object.values(suivi).filter((c) => c.length >= 3).length;

  function cocher(c: CaseRamadan) {
    const avant = cochees.length;
    basculer(jour, c);
    if (!cochees.includes(c) && avant + 1 >= 3) {
      if (noter("ramadan", `jour-${jour}`) > 0) setFete((f) => f + 1);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-10">
        {Array.from({ length: 30 }, (_, i) => {
          const n = i + 1;
          const nb = (suivi[n] ?? []).length;
          const actif = n === jour;
          const nuit = n >= 21 && n % 2 === 1;
          return (
            <button
              key={n}
              type="button"
              onClick={() => setJour(n)}
              aria-pressed={actif}
              className={`relative aspect-square rounded-xl text-sm font-bold transition active:scale-95 ${actif ? "bg-emeraude text-white shadow-lg ring-2 ring-or" : nb >= 3 ? "bg-emeraude/80 text-white" : nb > 0 ? "bg-emeraude/20 text-emeraude" : "bg-white text-encre-douce ring-1 ring-encre/5 hover:ring-emeraude/30"}`}
              title={t.ramJour(n)}
            >
              {n}
              {nuit && <span className="absolute -top-1 -right-1 text-xs">✨</span>}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-encre-douce">✨ {t.ramNuitsImpaires}</p>

      <div key={jour} className="monte relative overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-encre/5">
        {fete > 0 && <Confettis key={fete} nombre={24} />}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-2xl">{t.ramJour(jour)}</h3>
          <p className="text-sm text-encre-douce">{t.ramJoursComplets(joursComplets)}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {CASES.map((c) => {
            const ok = cochees.includes(c.id);
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={ok}
                onClick={() => cocher(c.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl px-3 py-3 text-sm font-semibold transition active:scale-95 ${ok ? "bg-emeraude text-white shadow-md" : "bg-sable/60 text-encre hover:bg-sable"}`}
              >
                <span className={`text-2xl ${ok ? "pop" : ""}`}>{ok ? "✓" : c.icone}</span>
                {t.ramCases[c.id]}
              </button>
            );
          })}
        </div>
        <div className="mt-5 rounded-2xl bg-sable/50 p-4">
          <p className="text-sm font-bold text-[#8a6412]">
            📖 {t.ramJuzDuJour(jour)}
          </p>
          <p className="mt-1">
            {t.ramDe} {nom(juz[0])} ({juz[0]}:{juz[1]}) {t.ramA} {nom(juz[2])} ({juz[2]}:{juz[3]})
          </p>
          <Link href={chemin(langue, `/coran/${juz[0]}/`)} className="bouton bouton-principal mt-3">
            {t.ramLireJuz} →
          </Link>
        </div>
      </div>
      <p className="text-xs text-encre-douce">
        🔒 {t.ramPrive}{" "}
        {!confirmer ? (
          <button type="button" className="underline" onClick={() => setConfirmer(true)}>
            {t.ramEffacer}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="font-bold text-[#b0472f] underline"
              onClick={() => {
                effacer();
                setConfirmer(false);
              }}
            >
              {t.jeuConfirmer}
            </button>{" "}
            <button type="button" className="underline" onClick={() => setConfirmer(false)}>
              {t.jeuAnnuler}
            </button>
          </>
        )}
      </p>
    </div>
  );
}
