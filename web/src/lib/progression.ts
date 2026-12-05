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
  affichageCoran: "safar-talib:affichage-coran",
  activites: "safar-talib:activites:v1",
  ramadan: "safar-talib:ramadan",
  parcours: "safar-talib:parcours",
  favoris: "safar-talib:favoris",
  compteur: "safar-talib:compteur",
  jariya: "safar-talib:jariya",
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
      if (!actuel.includes(slug)) {
        setTampons([...actuel, slug]);
        noterActivite("ville", slug);
      }
    },
    [setTampons],
  );
  return { tampons, gagner };
}

export function useActes() {
  const [actes, setActes] = useStockage<Acte[]>(CLES.actes, []);
  const noter = useCallback(
    (id: string) => {
      setActes([...lire<Acte[]>(CLES.actes, []), { id, date: new Date().toISOString() }]);
      noterJour("acte");
    },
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
      const nouveaux = refs.filter((r) => !actuel.versets.includes(r));
      setLecture({ versets: [...versets], jours: [...jours] });
      noterJour("lecture");
      for (const r of nouveaux.slice(0, 40)) noterActivite("verset", r);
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
      noterJour("manche");
      return bilan;
    },
    [setBrut],
  );
  const recommencer = useCallback(() => setBrut(etatInitial()), [setBrut]);
  return { etat, enregistrer, recommencer } satisfies { etat: EtatQuete; enregistrer: unknown; recommencer: unknown };
}

/** Réglages d'affichage du Coran, partagés par toute l'application. */
export interface AffichageCoran {
  phonetique: boolean;
  styleFr: boolean; // phonétique « à la française » (sinon translittération savante)
  fr: boolean;
  en: boolean;
  taille: number; // 0 à 4
}

export function affichageParDefaut(langue: "fr" | "en"): AffichageCoran {
  return { phonetique: true, styleFr: langue === "fr", fr: langue === "fr", en: langue === "en", taille: 2 };
}

export function useAffichageCoran(langue: "fr" | "en") {
  const [brut, setBrut] = useStockage<Partial<AffichageCoran> | null>(CLES.affichageCoran, null);
  const affichage = useMemo<AffichageCoran>(() => ({ ...affichageParDefaut(langue), ...(brut ?? {}) }), [brut, langue]);
  const changer = useCallback(
    (modif: Partial<AffichageCoran>) => setBrut({ ...affichageParDefaut(langue), ...(lire<Partial<AffichageCoran> | null>(CLES.affichageCoran, null) ?? {}), ...modif }),
    [langue, setBrut],
  );
  return { affichage, changer };
}

// ---------- Activités : chaque apprentissage rapporte des points à la Quête (score et niveau communs) ----------

export type TypeActivite = "chapitre" | "theme" | "etape" | "ramadan" | "preche" | "verset" | "ville" | "defi" | "invocation" | "dhikr" | "fiche";

/** Points gagnés la première fois qu'une activité est faite (refaire ne rapporte plus). */
export const POINTS_ACTIVITE: Record<TypeActivite, number> = {
  chapitre: 15,
  theme: 5,
  etape: 20,
  ramadan: 10,
  preche: 30,
  verset: 1,
  ville: 25,
  defi: 30,
  invocation: 10,
  dhikr: 15,
  fiche: 5,
};

export interface Activites {
  faites: Partial<Record<TypeActivite, string[]>>;
  points: number;
}

export type TacheJour = "lecture" | "manche" | "acte" | "apprendre";

interface ActivitesStockees extends Activites {
  journal?: Record<string, TacheJour[]>;
}

/** Note une tâche du jour (pour le défi du jour et la série de jours). */
export function noterJour(tache: TacheJour): void {
  const actuel = lire<ActivitesStockees>(CLES.activites, { faites: {}, points: 0 });
  const jour = aujourdhui();
  const journal = { ...(actuel.journal ?? {}) };
  const taches = new Set(journal[jour] ?? []);
  if (taches.has(tache)) return;
  taches.add(tache);
  journal[jour] = [...taches];
  // on garde les 400 derniers jours
  const jours = Object.keys(journal).sort();
  for (const j of jours.slice(0, Math.max(0, jours.length - 400))) delete journal[j];
  ecrire(CLES.activites, { ...actuel, journal });
}

/** Note une activité d'apprentissage ; renvoie les points gagnés (0 si déjà faite). */
export function noterActivite(type: TypeActivite, id: string): number {
  const actuel = lire<ActivitesStockees>(CLES.activites, { faites: {}, points: 0 });
  const deja = actuel.faites[type] ?? [];
  if (deja.includes(id)) return 0;
  const gain = POINTS_ACTIVITE[type];
  ecrire(CLES.activites, { ...actuel, faites: { ...actuel.faites, [type]: [...deja, id] }, points: actuel.points + gain });
  const quete = normaliserEtat(lire<unknown>(CLES.quete, null));
  ecrire(CLES.quete, { ...quete, score: quete.score + gain, depuis: quete.depuis ?? new Date().toISOString() });
  if (type !== "verset" && type !== "ville") noterJour("apprendre");
  return gain;
}

export function useActivite() {
  const [activites] = useStockage<ActivitesStockees>(CLES.activites, { faites: {}, points: 0 });
  const noter = useCallback((type: TypeActivite, id: string) => noterActivite(type, id), []);
  const fait = useCallback((type: TypeActivite, id: string) => (activites.faites[type] ?? []).includes(id), [activites]);
  return { activites, noter, fait };
}

/** Nombre de jours consécutifs d'activité, jusqu'à aujourd'hui (ou hier si rien n'est encore fait aujourd'hui). */
export function serieDeJours(jours: Set<string>): number {
  const d = new Date();
  const cle = (x: Date) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  if (!jours.has(cle(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (jours.has(cle(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Suivi du Ramadan : pour chaque jour (1 à 30), les cases cochées. */
export type CaseRamadan = "jeune" | "tarawih" | "juz" | "sadaqa" | "dua";
export function useRamadan() {
  const [suivi, setSuivi] = useStockage<Record<string, CaseRamadan[]>>(CLES.ramadan, {});
  const basculer = useCallback(
    (jour: number, c: CaseRamadan) => {
      const actuel = lire<Record<string, CaseRamadan[]>>(CLES.ramadan, {});
      const cases = new Set(actuel[jour] ?? []);
      if (cases.has(c)) cases.delete(c);
      else cases.add(c);
      setSuivi({ ...actuel, [jour]: [...cases] });
    },
    [setSuivi],
  );
  const effacer = useCallback(() => setSuivi({}), [setSuivi]);
  return { suivi, basculer, effacer };
}

/** Étapes franchies dans les parcours guidés (Omra, Hajj, prêche). */
export function useParcours() {
  const [etapes, setEtapes] = useStockage<string[]>(CLES.parcours, []);
  const franchir = useCallback(
    (id: string) => {
      const actuel = lire<string[]>(CLES.parcours, []);
      if (!actuel.includes(id)) setEtapes([...actuel, id]);
    },
    [setEtapes],
  );
  const recommencer = useCallback((prefixe: string) => setEtapes(lire<string[]>(CLES.parcours, []).filter((e) => !e.startsWith(prefixe))), [setEtapes]);
  return { etapes, franchir, recommencer };
}

/** Invocations mises en favori. */
export function useFavoris() {
  const [favoris, setFavoris] = useStockage<string[]>(CLES.favoris, []);
  const basculer = useCallback(
    (id: string) => {
      const actuel = lire<string[]>(CLES.favoris, []);
      setFavoris(actuel.includes(id) ? actuel.filter((x) => x !== id) : [...actuel, id]);
    },
    [setFavoris],
  );
  return { favoris, basculer };
}

/** Compteur de dhikr : total par formule, et total du jour. */
export interface Compteurs {
  total: Record<string, number>;
  jour: { date: string; n: number };
}
export function useCompteurDhikr() {
  const [c, setC] = useStockage<Compteurs>(CLES.compteur, { total: {}, jour: { date: "", n: 0 } });
  const ajouter = useCallback(
    (id: string) => {
      const actuel = lire<Compteurs>(CLES.compteur, { total: {}, jour: { date: "", n: 0 } });
      const jour = aujourdhui();
      setC({
        total: { ...actuel.total, [id]: (actuel.total[id] ?? 0) + 1 },
        jour: { date: jour, n: actuel.jour.date === jour ? actuel.jour.n + 1 : 1 },
      });
    },
    [setC],
  );
  return { compteurs: c, ajouter };
}

/** Sadaqa jariya : intentions et actions notées par la personne (privé). */
export interface ActionJariya {
  id: string;
  type: string;
  note: string;
  date: string;
}
export function useJariya() {
  const [actions, setActions] = useStockage<ActionJariya[]>(CLES.jariya, []);
  const ajouter = useCallback(
    (type: string, note: string) => {
      const actuel = lire<ActionJariya[]>(CLES.jariya, []);
      setActions([...actuel, { id: `${Date.now()}`, type, note: note.slice(0, 200), date: new Date().toISOString() }]);
      noterJour("acte");
    },
    [setActions],
  );
  const retirer = useCallback((id: string) => setActions(lire<ActionJariya[]>(CLES.jariya, []).filter((a) => a.id !== id)), [setActions]);
  return { actions, ajouter, retirer };
}
