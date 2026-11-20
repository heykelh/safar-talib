"use client";

import { useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

/** Partage natif sur mobile ; copie du lien ailleurs. */
export function Partager({ langue, className = "bouton bouton-or", libelle }: { langue: Langue; className?: string; libelle?: string }) {
  const t = textes(langue);
  const [copie, setCopie] = useState(false);

  async function partager() {
    const url = `${window.location.origin}/${langue}/`;
    const donnees = { title: t.nomApp, text: t.partagerTexte, url };
    try {
      if (navigator.share) {
        await navigator.share(donnees);
        return;
      }
      await navigator.clipboard.writeText(`${t.partagerTexte} ${url}`);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2500);
    } catch {
      // partage annulé par la personne : rien à faire
    }
  }

  return (
    <button type="button" className={className} onClick={partager}>
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14" />
      </svg>
      {copie ? t.lienCopie : (libelle ?? t.partager)}
    </button>
  );
}
