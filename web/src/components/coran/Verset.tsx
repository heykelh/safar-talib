"use client";

import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useAffichageCoran, type AffichageCoran } from "@/lib/progression";

export interface VersetDonnees {
  v: number;
  ar: string;
  pf: string; // phonétique à la française
  pe: string; // translittération savante
  fr: string;
  en: string;
}

export const TAILLES_ARABE = ["1.45rem", "1.7rem", "2rem", "2.4rem", "2.8rem"];
const chiffresArabes = (n: number) => n.toLocaleString("ar-EG");

/** Un verset : arabe, phonétique, français et anglais, selon les réglages de la personne. */
export function Verset({ verset, affichage, reference }: { verset: VersetDonnees; affichage: AffichageCoran; reference?: string }) {
  return (
    <div className="border-b border-sable-fonce/60 pb-4 last:border-0 last:pb-0">
      <p lang="ar" dir="rtl" className="texte-coran text-right" style={{ fontSize: TAILLES_ARABE[affichage.taille] }}>
        {verset.ar}{" "}
        <span className="mx-1 inline-grid h-9 w-9 place-items-center rounded-full border-2 border-or/60 align-middle font-arabe text-base text-[#8a6412]">{chiffresArabes(verset.v)}</span>
      </p>
      {affichage.phonetique && (
        <p className="mt-2 text-[1rem] leading-relaxed font-medium text-emeraude italic">{affichage.styleFr ? verset.pf : verset.pe}</p>
      )}
      {affichage.fr && (
        <p className="mt-2 text-[0.98rem] leading-relaxed text-encre-douce" lang="fr">
          <span className="mr-2 font-semibold text-emeraude">{reference ?? verset.v}.</span>
          {verset.fr}
        </p>
      )}
      {affichage.en && (
        <p className="mt-2 text-[0.98rem] leading-relaxed text-encre-douce" lang="en">
          {!affichage.fr && <span className="mr-2 font-semibold text-emeraude">{reference ?? verset.v}.</span>}
          {affichage.fr && <span className="mr-2 text-xs font-bold text-encre-douce/70">EN</span>}
          {verset.en}
        </p>
      )}
    </div>
  );
}

function Interrupteur({ actif, onClick, children }: { actif: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition active:scale-95 ${actif ? "bg-emeraude text-white shadow-sm" : "bg-encre/5 text-encre-douce hover:bg-encre/10"}`}
    >
      {actif ? "✓ " : ""}
      {children}
    </button>
  );
}

/** Barre de réglages : phonétique, traductions, taille du texte arabe. */
export function ReglagesCoran({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const { affichage, changer } = useAffichageCoran(langue);
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-white/70 p-2 ring-1 ring-encre/5" role="group" aria-label={t.affReglages}>
      <Interrupteur actif={affichage.phonetique} onClick={() => changer({ phonetique: !affichage.phonetique })}>
        {t.affPhonetique}
      </Interrupteur>
      {affichage.phonetique && (
        <button type="button" onClick={() => changer({ styleFr: !affichage.styleFr })} className="rounded-full px-2 py-1 text-xs font-semibold text-emeraude underline decoration-dotted underline-offset-4" title={t.aidePhonetique}>
          {affichage.styleFr ? t.affStyleFr : t.affStyleSavant} ⇄
        </button>
      )}
      <Interrupteur actif={affichage.fr} onClick={() => changer({ fr: !affichage.fr })}>
        {t.affFrancais}
      </Interrupteur>
      <Interrupteur actif={affichage.en} onClick={() => changer({ en: !affichage.en })}>
        {t.affAnglais}
      </Interrupteur>
      <div className="ml-auto flex items-center gap-1">
        <button type="button" aria-label={t.tailleMoins} className="bouton bouton-doux h-9 w-9 p-0 text-sm" onClick={() => changer({ taille: Math.max(0, affichage.taille - 1) })}>
          A−
        </button>
        <button type="button" aria-label={t.taillePlus} className="bouton bouton-doux h-9 w-9 p-0 text-base" onClick={() => changer({ taille: Math.min(TAILLES_ARABE.length - 1, affichage.taille + 1) })}>
          A+
        </button>
      </div>
    </div>
  );
}

/** Chargement des sourates (fichiers statiques), mis en cache pendant la visite. */
const cache = new Map<number, Promise<VersetDonnees[]>>();
export function chargerSourate(n: number): Promise<VersetDonnees[]> {
  if (!cache.has(n)) {
    cache.set(
      n,
      fetch(`/coran/sourates/${n}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json() as Promise<{ versets: VersetDonnees[] }>;
        })
        .then((d) => d.versets)
        .catch((e) => {
          cache.delete(n);
          throw e;
        }),
    );
  }
  return cache.get(n)!;
}
