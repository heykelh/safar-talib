// Parcours guidés de la 'umra et du Hajj (contenu éditorial, à faire relire par le comité).
// On s'en tient aux étapes sur lesquelles les écoles s'accordent dans les grandes lignes.
// Les détails (obligations, oublis, compensations, cas des femmes, des malades...) varient selon les
// écoles : l'application ne tranche pas et renvoie vers les savants.

import type { Bilingue } from "@/i18n/langues";

export type Jeu = "tawaf" | "sai" | "talbiya" | "jamarat";

export interface Etape {
  id: string;
  icone: string;
  titre: Bilingue;
  quand?: Bilingue;
  resume: Bilingue;
  points: Bilingue[];
  jeu?: Jeu;
  versets?: { s: number; d: number; f: number }[];
  hadiths?: string[]; // références des hadiths du thème « hajj »
}

export const OMRA: Etape[] = [
  {
    id: "omra:ihram",
    icone: "🤍",
    titre: { fr: "L'entrée en état sacré (ihram)", en: "Entering the sacred state (ihram)" },
    quand: { fr: "Au miqat, avant d'entrer dans le périmètre sacré", en: "At the miqat, before entering the sacred zone" },
    resume: {
      fr: "On se purifie, on revêt la tenue de l'ihram, on formule l'intention de la 'umra puis on récite la talbiya.",
      en: "Purify yourself, put on the ihram clothing, make the intention for 'umra, then recite the talbiya.",
    },
    points: [
      { fr: "Pour les hommes : deux pièces de tissu, généralement blanches, sans couture ajustée ; la tête reste découverte.", en: "For men: two pieces of cloth, usually white, without fitted stitching; the head stays uncovered." },
      { fr: "Pour les femmes : leurs vêtements habituels, amples et couvrants.", en: "For women: their usual clothing, loose and covering." },
      { fr: "En état d'ihram, on évite notamment le parfum, la coupe des cheveux et des ongles, et les rapports conjugaux.", en: "In ihram, one avoids in particular perfume, cutting hair or nails, and marital relations." },
    ],
    jeu: "talbiya",
    hadiths: ["bukhari:1524", "bukhari:1549"],
  },
  {
    id: "omra:tawaf",
    icone: "🕋",
    titre: { fr: "Le tawaf : sept tours de la Ka'ba", en: "Tawaf: seven circuits of the Ka'ba" },
    resume: {
      fr: "On fait sept tours autour de la Ka'ba, en la gardant à sa gauche, en commençant et en terminant au niveau de la pierre noire.",
      en: "Walk seven circuits around the Ka'ba, keeping it on your left, starting and ending level with the Black Stone.",
    },
    points: [
      { fr: "On invoque Allah et on Le rappelle librement, dans la langue que l'on veut.", en: "Remember Allah and make du'a freely, in any language." },
      { fr: "On peut saluer la pierre noire de loin d'un geste de la main quand la foule empêche d'en approcher.", en: "You may salute the Black Stone from a distance with your hand when the crowd prevents approaching it." },
    ],
    jeu: "tawaf",
    hadiths: ["bukhari:1603", "bukhari:1597"],
  },
  {
    id: "omra:priere",
    icone: "🤲",
    titre: { fr: "Deux unités de prière près du maqam Ibrahim", en: "Two units of prayer near Maqam Ibrahim" },
    resume: {
      fr: "Après le tawaf, on prie deux rak'at, derrière le maqam Ibrahim si possible, sinon ailleurs dans la mosquée. Puis on boit de l'eau de Zamzam.",
      en: "After tawaf, pray two rak'ahs, behind Maqam Ibrahim if possible, otherwise elsewhere in the mosque. Then drink Zamzam water.",
    },
    points: [{ fr: "Le maqam Ibrahim est cité dans le Coran comme lieu de prière.", en: "Maqam Ibrahim is mentioned in the Qur'an as a place of prayer." }],
    versets: [{ s: 2, d: 125, f: 125 }],
  },
  {
    id: "omra:sai",
    icone: "⛰️",
    titre: { fr: "Le sa'i entre Safa et Marwa", en: "Sa'i between Safa and Marwa" },
    resume: {
      fr: "On parcourt sept fois la distance entre les collines de Safa et de Marwa, en commençant à Safa et en terminant à Marwa.",
      en: "Walk seven times between the hills of Safa and Marwa, starting at Safa and ending at Marwa.",
    },
    points: [
      { fr: "L'aller de Safa à Marwa compte pour un trajet, le retour pour un deuxième.", en: "Going from Safa to Marwa counts as one lap, coming back as a second." },
      { fr: "On y rappelle la patience de Hajar, la mère d'Isma'il.", en: "It recalls the patience of Hajar, the mother of Isma'il." },
    ],
    jeu: "sai",
    versets: [{ s: 2, d: 158, f: 158 }],
  },
  {
    id: "omra:cheveux",
    icone: "✂️",
    titre: { fr: "Raser ou raccourcir les cheveux", en: "Shaving or shortening the hair" },
    resume: {
      fr: "Les hommes se rasent la tête ou raccourcissent leurs cheveux ; les femmes coupent une petite mèche. La 'umra est alors terminée.",
      en: "Men shave their head or shorten their hair; women cut a small lock. The 'umra is then complete.",
    },
    points: [{ fr: "Les interdits de l'ihram sont alors levés.", en: "The restrictions of ihram are then lifted." }],
    hadiths: ["bukhari:1773"],
  },
];

export const HAJJ: Etape[] = [
  {
    id: "hajj:8",
    icone: "⛺",
    titre: { fr: "Le jour de tarwiya : Mina", en: "The day of tarwiya: Mina" },
    quand: { fr: "8 Dhoul-Hijja", en: "8 Dhul-Hijja" },
    resume: {
      fr: "Les pèlerins sont en état d'ihram (ceux qui avaient fait la 'umra le remettent pour le Hajj) et se rendent à Mina, où ils prient et passent la nuit.",
      en: "Pilgrims are in ihram (those who did 'umra put it on again for Hajj) and go to Mina, where they pray and spend the night.",
    },
    points: [
      { fr: "Il existe trois façons d'accomplir le Hajj (tamattu', qiran, ifrad) ; elles se distinguent par le lien avec la 'umra.", en: "There are three ways of performing Hajj (tamattu', qiran, ifrad); they differ in how they relate to 'umra." },
    ],
    jeu: "talbiya",
  },
  {
    id: "hajj:9",
    icone: "🏔️",
    titre: { fr: "La station à 'Arafat", en: "Standing at 'Arafat" },
    quand: { fr: "9 Dhoul-Hijja", en: "9 Dhul-Hijja" },
    resume: {
      fr: "Le moment le plus important du Hajj : on se tient à 'Arafat jusqu'au coucher du soleil, en invocations et en rappel d'Allah. Puis on part pour Muzdalifa, où l'on passe la nuit.",
      en: "The most important moment of Hajj: stand at 'Arafat until sunset, in supplication and remembrance of Allah. Then leave for Muzdalifa and spend the night there.",
    },
    points: [
      { fr: "Pour ceux qui ne sont pas au pèlerinage, le jour de 'Arafa est un jour d'invocations et de bonnes actions.", en: "For those not on pilgrimage, the day of 'Arafa is a day of supplication and good deeds." },
      { fr: "À Muzdalifa, beaucoup ramassent les petits cailloux pour la lapidation.", en: "At Muzdalifa, many gather the small pebbles for the stoning." },
    ],
    hadiths: ["nasai:3016", "muslim:2951"],
  },
  {
    id: "hajj:10",
    icone: "🐑",
    titre: { fr: "Le jour du sacrifice (Aïd al-Adha)", en: "The day of sacrifice (Eid al-Adha)" },
    quand: { fr: "10 Dhoul-Hijja", en: "10 Dhul-Hijja" },
    resume: {
      fr: "On lance sept cailloux sur la grande stèle (jamrat al-'aqaba), on offre le sacrifice pour ceux qui le doivent, on se rase ou on raccourcit les cheveux, puis on accomplit le tawaf al-ifada.",
      en: "Throw seven pebbles at the large pillar (jamrat al-'aqaba), offer the sacrifice for those required to, shave or shorten the hair, then perform tawaf al-ifada.",
    },
    points: [{ fr: "L'ordre de ces actes et leurs détails sont expliqués par les savants ; renseigne-toi avant le départ.", en: "The order of these acts and their details are explained by scholars; learn them before you leave." }],
    jeu: "jamarat",
  },
  {
    id: "hajj:tachriq",
    icone: "🪨",
    titre: { fr: "Les jours de tachriq à Mina", en: "The days of tashriq at Mina" },
    quand: { fr: "11, 12 (et 13) Dhoul-Hijja", en: "11, 12 (and 13) Dhul-Hijja" },
    resume: {
      fr: "On reste à Mina et, chaque jour, on lance des cailloux sur les trois stèles, de la plus petite à la plus grande.",
      en: "Stay at Mina and, each day, throw pebbles at the three pillars, from the smallest to the largest.",
    },
    points: [{ fr: "Ce sont des jours de rappel d'Allah, de repas et de partage.", en: "These are days of remembering Allah, of eating and sharing." }],
    jeu: "jamarat",
  },
  {
    id: "hajj:adieu",
    icone: "🕋",
    titre: { fr: "Le tawaf d'adieu", en: "The farewell tawaf" },
    resume: {
      fr: "Avant de quitter La Mecque, on fait un dernier tawaf autour de la Ka'ba.",
      en: "Before leaving Mecca, perform a last tawaf around the Ka'ba.",
    },
    points: [{ fr: "Le pèlerin rentre chez lui en espérant un Hajj accepté (mabrur).", en: "The pilgrim returns home hoping for an accepted Hajj (mabrur)." }],
    jeu: "tawaf",
    hadiths: ["bukhari:1521"],
  },
];

export const VERSETS_PELERINAGE = [
  { s: 3, d: 96, f: 97 },
  { s: 22, d: 27, f: 27 },
  { s: 2, d: 196, f: 197 },
];
