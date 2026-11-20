export const LANGUES = ["fr", "en"] as const;
export type Langue = (typeof LANGUES)[number];

/** Un texte dans les deux langues de l'application. */
export type Bilingue = Record<Langue, string>;

export function estLangue(valeur: string): valeur is Langue {
  return (LANGUES as readonly string[]).includes(valeur);
}

export function autreLangue(langue: Langue): Langue {
  return langue === "fr" ? "en" : "fr";
}

/** Chemin préfixé par la langue : chemin("fr", "/carnet/") => "/fr/carnet/" */
export function chemin(langue: Langue, suite = "/"): string {
  return `/${langue}${suite.startsWith("/") ? suite : `/${suite}`}`;
}
