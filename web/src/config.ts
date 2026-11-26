// Réglages généraux de l'application.

// Adresse du dépôt public : sert au lien « Signaler une erreur ».
// À adapter si le dépôt porte un autre nom.
export const DEPOT_URL = "https://github.com/heykelh/safar-talib";

export function lienSignalement(titre: string, contexte: string): string {
  const corps = [
    "Merci de prendre le temps de signaler une erreur. Qu'Allah te récompense.",
    "",
    `Page concernée : ${contexte}`,
    "",
    "Ce qui ne va pas :",
    "",
    "Source ou référence qui le montre (livre, page, numéro, lien) :",
    "",
  ].join("\n");
  const params = new URLSearchParams({ title: titre, body: corps, labels: "signalement" });
  return `${DEPOT_URL}/issues/new?${params.toString()}`;
}
