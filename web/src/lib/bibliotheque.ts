// Lecture des grands recueils de hadiths : chaque chapitre est lu sur le CDN de la source, au commit
// épinglé, puis son empreinte est recalculée et comparée à celle du pipeline (pipeline/bibliotheque.py).
// Un texte dont l'empreinte ne correspond pas n'est jamais affiché.

export interface Degre {
  name: string;
  grade: string;
}

export interface HadithSource {
  hadithnumber: number;
  arabicnumber?: number;
  text: string;
  grades?: Degre[];
  reference?: { book: number; hadith: number };
}

export type CodeLangue = "ara" | "eng" | "fra";

/** Même calcul que pipeline/bibliotheque.py : lignes « numéro TAB texte TAB degrés ». */
export function texteEmpreinte(hadiths: HadithSource[]): string {
  return hadiths.map((h) => `${String(h.hadithnumber)}\t${h.text}\t${(h.grades ?? []).map((g) => `${g.name}=${g.grade}`).join("|")}`).join("\n");
}

export async function sha256(texte: string): Promise<string> {
  const octets = new TextEncoder().encode(texte);
  const hache = await crypto.subtle.digest("SHA-256", octets);
  return [...new Uint8Array(hache)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export class EmpreinteInvalide extends Error {}

/** Charge un chapitre dans une langue, en essayant chaque CDN, et vérifie son empreinte. */
export async function chargerChapitre(modeles: string[], livre: string, langue: CodeLangue, section: number, attendue: string): Promise<HadithSource[]> {
  let derniereErreur: unknown = null;
  for (const modele of modeles) {
    const url = modele.replace("{edition}", `${langue}-${livre}`).replace("{section}", String(section));
    try {
      const reponse = await fetch(url);
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      const donnees = (await reponse.json()) as { hadiths: HadithSource[] };
      const calculee = await sha256(texteEmpreinte(donnees.hadiths));
      if (calculee !== attendue) throw new EmpreinteInvalide(`${livre} ${langue} ${section}`);
      return donnees.hadiths;
    } catch (e) {
      derniereErreur = e;
    }
  }
  throw derniereErreur;
}
