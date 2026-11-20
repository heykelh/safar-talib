"use client";

import { useEffect, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { aujourdhui, dateLocale, useActes } from "@/lib/progression";

export interface IdeeAction {
  id: string; // identifiant stable, ex. "ville:medine:1"
  texte: string;
  nonRelue: boolean;
}

interface Props {
  langue: Langue;
  idees: IdeeAction[];
  titre?: string;
  aide?: string;
  /** Choisit l'idée de départ selon la date (même idée pour tout le monde ce jour-là). */
  selonLaDate?: boolean;
}

export function QueteDuJour({ langue, idees, titre, aide, selonLaDate = false }: Props) {
  const t = textes(langue);
  const { actes, noter } = useActes();
  const [index, setIndex] = useState(0);
  const [cle, setCle] = useState(0);

  useEffect(() => {
    if (!selonLaDate) return;
    let h = 0;
    for (const c of aujourdhui()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    setIndex(h % idees.length);
  }, [selonLaDate, idees.length]);

  const idee = idees[index % idees.length]!;
  const miennes = actes.filter((a) => a.id === idee.id);
  const faitAujourdhui = miennes.some((a) => dateLocale(a.date) === aujourdhui());

  function autreIdee() {
    if (idees.length < 2) return;
    let suivant = Math.floor(Math.random() * idees.length);
    if (suivant === index % idees.length) suivant = (suivant + 1) % idees.length;
    setIndex(suivant);
    setCle((c) => c + 1);
  }

  return (
    <section className="carte-ui relative overflow-hidden p-6" aria-label={titre ?? t.queteTitre}>
      <div className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full bg-emeraude-claire/15 blur-2xl" />
      <p className="pastille bg-emeraude/10 text-emeraude">🌱 {titre ?? t.queteTitre}</p>
      <p key={cle} className="feuille-entree mt-4 text-xl leading-snug font-semibold text-encre">
        {idee.texte}
      </p>
      {idee.nonRelue && <p className="mt-2 text-xs text-encre-douce/80">{t.queteNonRelue}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="bouton bouton-principal" onClick={() => noter(idee.id)} disabled={faitAujourdhui}>
          {faitAujourdhui ? `✓ ${t.notePourAujourdhui}` : t.jeLaiFait}
        </button>
        {idees.length > 1 && (
          <button type="button" className="bouton bouton-doux" onClick={autreIdee}>
            ↻ {t.autreIdee}
          </button>
        )}
      </div>
      <p className="mt-4 text-sm text-encre-douce">
        {aide ?? t.queteDiscret}
        {miennes.length > 0 && ` ${t.foisNote(miennes.length)}`}
      </p>
    </section>
  );
}
