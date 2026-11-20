"use client";

// Progression, tampons et actes : enregistrés UNIQUEMENT sur l'appareil (localStorage).
// Aucun serveur, aucun compte, aucun classement : les bonnes actions restent entre la personne et son Seigneur.

import { useCallback, useEffect, useMemo, useState } from "react";
import { etatInitial, normaliserEtat, terminerManche, type BilanManche, type EtatQuete, type Reponse } from "./quete/moteur.ts";

const EVENEMENT = "safar-talib:maj";
const CLES = {
  appris: "safar-talib:appris:nawawi",
  tampons: "safar-talib:tampons",
  actes: "safar-talib:actes:v2",
  position: "safar-talib:position",
  lecture: "safar-talib:lecture",
  quete: "safar-talib:quete:v1",
} as const;

export interface Acte {
  id: string; // ex. "ville:medine" ou "nawawi:12"
  date: string;
}

function lire<T>(cle: string, defaut: T): T {
  try {
    const brut = window.localStorage.getItem(cle);
    return brut ? (JSON.parse(brut) as T) : defaut;
  } catch {
    return defaut;
  }
}

function ecrire(cle: string, valeur: unknown): void {
  try {
    window.localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Stockage indisponible (navigation privée, quota) : on continue sans enregistrer.
  }
  window.dispatchEvent(new CustomEvent(EVENEMENT, { detail: cle }));
}

/** Valeur stockée, synchronisée entre tous les composants de la page. */
function useStockage<T>(cle: string, defaut: T): [T, (valeur: T) => void] {
  const [valeur, setValeur] = useState<T>(defaut);
  useEffect(() => {
    const relire = () => setValeur(lire(cle, defaut));
    relire();
    window.addEventListener(EVENEMENT, relire);
    window.addEventListener("storage", relire);
    return () => {
      window.removeEventListener(EVENEMENT, relire);
      window.removeEventListener("storage", relire);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);
  const changer = useCallback((nouvelle: T) => ecrire(cle, nouvelle), [cle]);
  return [valeur, changer];
}

export function useAppris() {
  const [appris, setAppris] = useStockage<number[]>(CLES.appris, []);
  const marquer = useCallback(
    (numero: number) => {
      const actuel = lire<number[]>(CLES.appris, []);
      if (!actuel.includes(numero)) setAppris([...actuel, numero].sort((a, b) => a - b));
    },
    [setAppris],
  );
  return { appris, marquer };
}

export function useTampons() {
  const [tampons, setTampons] = useStockage<string[]>(CLES.tampons, []);
  const gagner = useCallback(
    (slug: string) => {
      const actuel = lire<string[]>(CLES.tampons, []);
      if (!actuel.includes(slug)) setTampons([...actuel, slug]);
    },
    [setTampons],
  );
  return { tampons, gagner };
}

export function useActes() {
  const [actes, setActes] = useStockage<Acte[]>(CLES.actes, []);
  const noter = useCallback(
    (id: string) => setActes([...lire<Acte[]>(CLES.actes, []), { id, date: new Date().toISOString() }]),
    [setActes],
  );
  return { actes, noter };
}

export interface Lecture {
  versets: string[]; // références « sourate:verset » déjà lues (sans doublon)
  jours: string[]; // jours où au moins un passage a été lu
}

/** Versets lus sur cet appareil, pour un encouragement discret (aucun classement). */
export function useLecture() {
  const [lecture, setLecture] = useStockage<Lecture>(CLES.lecture, { versets: [], jours: [] });
  const marquerLus = useCallback(
    (refs: string[]) => {
      const actuel = lire<Lecture>(CLES.lecture, { versets: [], jours: [] });
      const versets = new Set(actuel.versets);
      refs.forEach((r) => versets.add(r));
      const jours = new Set(actuel.jours);
      jours.add(aujourdhui());
      setLecture({ versets: [...versets], jours: [...jours] });
    },
    [setLecture],
  );
  return { lecture, marquerLus };
}

export function usePosition(depart: string) {
  return useStockage<string>(CLES.position, depart);
}

/** Date du jour au format AAAA-MM-JJ, dans le fuseau de l'appareil. */
export function aujourdhui(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dateLocale(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** La Quête : score sans limite, enregistré sur l'appareil, remis à zéro à la demande. */
export function useQuete() {
  const [brut, setBrut] = useStockage<unknown>(CLES.quete, null);
  const etat = useMemo(() => normaliserEtat(brut), [brut]);
  const enregistrer = useCallback(
    (reponses: Reponse[]): BilanManche => {
      const bilan = terminerManche(normaliserEtat(lire<unknown>(CLES.quete, null)), reponses);
      setBrut(bilan.etat);
      return bilan;
    },
    [setBrut],
  );
  const recommencer = useCallback(() => setBrut(etatInitial()), [setBrut]);
  return { etat, enregistrer, recommencer } satisfies { etat: EtatQuete; enregistrer: unknown; recommencer: unknown };
}
