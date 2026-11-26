// Recherche dans un texte arabe sans dépendre de l'ordre des signes (voyelles, shadda) :
// on compare les lettres, les signes pouvant varier d'un encodage à l'autre.

const SIGNE = /[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/;

export function sansSignes(texte: string): string {
  return [...texte].filter((c) => !SIGNE.test(c)).join("");
}

/** Position [début, fin[ du motif dans le texte, en ignorant les signes ; null si absent. */
export function trouverArabe(texte: string, motif: string, depuis = 0, dernier = false): [number, number] | null {
  const lettres = [...sansSignes(motif)].filter((c) => c !== " ");
  if (lettres.length === 0) return null;
  const echappe = (c: string) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const signes = "[\\u064B-\\u065F\\u0670\\u06D6-\\u06ED\\u0640]*";
  const source = lettres.map(echappe).join(`${signes}\\s*`) + signes;
  const re = new RegExp(source, "gu");
  re.lastIndex = depuis;
  let m: RegExpExecArray | null;
  let trouve: [number, number] | null = null;
  while ((m = re.exec(texte))) {
    trouve = [m.index, m.index + m[0].length];
    if (!dernier) break;
  }
  return trouve;
}
