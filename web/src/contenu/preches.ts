// Prêches courts à retenir (section Prêche). Contenu éditorial, à faire relire par le comité.
// Les versets viennent du texte vérifié du Coran, les hadiths du thème « preches » (texte de la source).
// Les phrases de liaison sont rédigées par l'équipe : elles ne citent ni verset ni hadith.

import type { Bilingue } from "@/i18n/langues";

export type Bloc =
  | { type: "texte"; titre: Bilingue; texte: Bilingue }
  | { type: "verset"; titre: Bilingue; s: number; d: number; f: number }
  | { type: "hadith"; titre: Bilingue; ref: string };

export interface Preche {
  id: string;
  icone: string;
  titre: Bilingue;
  blocs: Bloc[];
}

export const PRECHES: Preche[] = [
  {
    id: "intention",
    icone: "💎",
    titre: { fr: "La sincérité de l'intention", en: "Sincerity of intention" },
    blocs: [
      {
        type: "texte",
        titre: { fr: "Ouverture", en: "Opening" },
        texte: {
          fr: "Louange à Allah. Chers frères et sœurs, chaque action commence dans le cœur. Avant de prier, de jeûner ou d'aider quelqu'un, posons-nous une question simple : pour qui est-ce que je le fais ?",
          en: "Praise be to Allah. Dear brothers and sisters, every deed begins in the heart. Before we pray, fast or help someone, let us ask ourselves a simple question: who am I doing this for?",
        },
      },
      { type: "verset", titre: { fr: "Le verset récité", en: "The verse recited" }, s: 98, d: 5, f: 5 },
      { type: "hadith", titre: { fr: "Le hadith cité", en: "The hadith quoted" }, ref: "bukhari:1" },
      {
        type: "texte",
        titre: { fr: "Le conseil", en: "The advice" },
        texte: {
          fr: "Renouvelons notre intention chaque jour, même pour les gestes les plus simples : un sourire, un repas partagé, un travail bien fait. Une petite action sincère peut peser lourd.",
          en: "Let us renew our intention every day, even for the simplest acts: a smile, a shared meal, a job well done. A small sincere deed can weigh a great deal.",
        },
      },
    ],
  },
  {
    id: "ramadan",
    icone: "🌙",
    titre: { fr: "Accueillir le mois de Ramadan", en: "Welcoming the month of Ramadan" },
    blocs: [
      {
        type: "texte",
        titre: { fr: "Ouverture", en: "Opening" },
        texte: {
          fr: "Louange à Allah qui nous fait vivre un nouveau Ramadan. Ce mois est une occasion de se rapprocher de Lui, de lire Son Livre et de prendre soin des autres.",
          en: "Praise be to Allah who lets us live another Ramadan. This month is a chance to draw closer to Him, to read His Book and to care for others.",
        },
      },
      { type: "verset", titre: { fr: "Le verset récité", en: "The verse recited" }, s: 2, d: 183, f: 183 },
      { type: "hadith", titre: { fr: "Le premier hadith", en: "The first hadith" }, ref: "bukhari:1901" },
      { type: "hadith", titre: { fr: "Le second hadith", en: "The second hadith" }, ref: "bukhari:1903" },
      {
        type: "texte",
        titre: { fr: "Le conseil", en: "The advice" },
        texte: {
          fr: "Fixons-nous un objectif réaliste : une page de Coran par jour, une aumône même petite, et une langue qui ne blesse personne.",
          en: "Let us set a realistic goal: a page of Qur'an a day, a charity however small, and a tongue that hurts no one.",
        },
      },
    ],
  },
  {
    id: "vendredi",
    icone: "🕌",
    titre: { fr: "Le vendredi, un jour à part", en: "Friday, a special day" },
    blocs: [
      {
        type: "texte",
        titre: { fr: "Ouverture", en: "Opening" },
        texte: {
          fr: "Louange à Allah. Le vendredi est le jour où la communauté se retrouve. Préparons-le comme on prépare un rendez-vous important.",
          en: "Praise be to Allah. Friday is the day the community gathers. Let us prepare for it as we would for an important appointment.",
        },
      },
      { type: "verset", titre: { fr: "Les versets récités", en: "The verses recited" }, s: 62, d: 9, f: 10 },
      { type: "hadith", titre: { fr: "Le premier hadith", en: "The first hadith" }, ref: "bukhari:881" },
      { type: "hadith", titre: { fr: "Le second hadith", en: "The second hadith" }, ref: "muslim:1988" },
      {
        type: "texte",
        titre: { fr: "Le conseil", en: "The advice" },
        texte: {
          fr: "Venons tôt, propres et parfumés, posons le téléphone, écoutons le sermon et gardons un peu de temps pour les invocations.",
          en: "Let us come early, clean and fragrant, put our phones away, listen to the sermon and keep some time for supplication.",
        },
      },
    ],
  },
];

/** Structure habituelle du sermon du vendredi (éléments que l'on retrouve le plus souvent). */
export const STRUCTURE_KHUTBA: { icone: string; titre: Bilingue; texte: Bilingue }[] = [
  { icone: "🤲", titre: { fr: "La louange d'Allah", en: "Praising Allah" }, texte: { fr: "L'imam ouvre en louant Allah, souvent avec la formule enseignée par le Prophète ﷺ (le sermon du besoin).", en: "The imam opens by praising Allah, often with the formula taught by the Prophet ﷺ (the sermon of need)." } },
  { icone: "☝️", titre: { fr: "L'attestation de foi", en: "The testimony of faith" }, texte: { fr: "Il atteste qu'il n'y a de divinité qu'Allah et que Muhammad ﷺ est Son serviteur et Son messager.", en: "He testifies that there is no deity but Allah and that Muhammad ﷺ is His servant and messenger." } },
  { icone: "💚", titre: { fr: "La prière sur le Prophète ﷺ", en: "Blessings on the Prophet ﷺ" }, texte: { fr: "Il demande à Allah de bénir le Prophète ﷺ.", en: "He asks Allah to bless the Prophet ﷺ." } },
  { icone: "📖", titre: { fr: "L'appel à la piété et des versets", en: "A call to piety and verses" }, texte: { fr: "Il rappelle la crainte d'Allah (taqwa) et récite des versets du Coran.", en: "He reminds of the consciousness of Allah (taqwa) and recites verses of the Qur'an." } },
  { icone: "💡", titre: { fr: "Le sujet du jour", en: "The topic of the day" }, texte: { fr: "Il développe un thème utile pour la vie des gens, avec des preuves tirées du Coran et de la Sunna.", en: "He develops a topic useful for people's lives, with evidence from the Qur'an and the Sunnah." } },
  { icone: "🪑", titre: { fr: "Une courte pause assise", en: "A short pause, seated" }, texte: { fr: "Il s'assoit un instant entre les deux sermons.", en: "He sits briefly between the two sermons." } },
  { icone: "🌿", titre: { fr: "Le second sermon et les invocations", en: "The second sermon and supplications" }, texte: { fr: "Il reprend brièvement, puis invoque Allah pour les croyants.", en: "He speaks briefly again, then supplicates for the believers." } },
];
