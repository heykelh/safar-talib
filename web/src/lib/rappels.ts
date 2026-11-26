// Rappels sur smartphone (dhikr, bonne action, vendredi, Quête).
// Dans l'application mobile (Capacitor), ce sont des notifications locales programmées sur le téléphone :
// aucun serveur, aucune donnée envoyée. Sur le site web, les rappels ne sont pas disponibles.

import type { Langue } from "@/i18n/langues";

export interface Horaire {
  actif: boolean;
  heure: string; // « HH:MM »
}

export interface ReglagesRappels {
  matin: Horaire;
  soir: Horaire;
  action: Horaire;
  quete: Horaire;
  vendredi: boolean;
  langue: Langue;
  idees: string[]; // idées de bonnes actions, dans la langue choisie
}

export const CLE_RAPPELS = "safar-talib:rappels";

export function reglagesParDefaut(langue: Langue): ReglagesRappels {
  return {
    matin: { actif: true, heure: "07:30" },
    soir: { actif: true, heure: "18:30" },
    action: { actif: true, heure: "12:30" },
    quete: { actif: false, heure: "20:30" },
    vendredi: true,
    langue,
    idees: [],
  };
}

const TEXTES = {
  fr: {
    matin: ["☀️ Dhikr du matin", "Une minute pour te rappeler d'Allah : SubhanAllah, al-hamdu lillah, Allahu akbar."],
    soir: ["🌙 Dhikr du soir", "Avant la nuit, prends un instant pour le rappel d'Allah et l'invocation."],
    action: "💚 Bonne action du jour",
    vendredi: ["🕌 C'est vendredi", "Lave-toi, viens tôt à la prière et écoute bien le sermon."],
    quete: ["🧭 Ta Quête t'attend", "Une petite manche pour garder ta série de jours ?"],
  },
  en: {
    matin: ["☀️ Morning dhikr", "A minute to remember Allah: SubhanAllah, al-hamdu lillah, Allahu akbar."],
    soir: ["🌙 Evening dhikr", "Before nightfall, take a moment for remembrance and supplication."],
    action: "💚 Good deed of the day",
    vendredi: ["🕌 It's Friday", "Have a bath, come early to the prayer and listen well to the sermon."],
    quete: ["🧭 Your Quest awaits", "A short round to keep your day streak going?"],
  },
} as const;

const ID = { matin: 101, soir: 102, vendredi: 103, quete: 104, actions: 200 };
const NB_ACTIONS = 30;

async function plugin() {
  const { Capacitor } = await import("@capacitor/core");
  if (!Capacitor.isNativePlatform()) return null;
  const { LocalNotifications } = await import("@capacitor/local-notifications");
  return LocalNotifications;
}

export async function estApplicationMobile(): Promise<boolean> {
  const { Capacitor } = await import("@capacitor/core");
  return Capacitor.isNativePlatform();
}

export async function demanderPermission(): Promise<boolean> {
  const ln = await plugin();
  if (!ln) return false;
  const statut = await ln.requestPermissions();
  return statut.display === "granted";
}

const heureMinute = (h: string) => {
  const [a, b] = h.split(":").map(Number);
  return { hour: a ?? 8, minute: b ?? 0 };
};

/** Annule puis reprogramme tous les rappels selon les réglages. */
export async function programmer(r: ReglagesRappels): Promise<number> {
  const ln = await plugin();
  if (!ln) return 0;
  const t = TEXTES[r.langue];
  const tous = [ID.matin, ID.soir, ID.vendredi, ID.quete, ...Array.from({ length: NB_ACTIONS }, (_, i) => ID.actions + i)];
  await ln.cancel({ notifications: tous.map((id) => ({ id })) });
  const notifications: Parameters<typeof ln.schedule>[0]["notifications"] = [];
  if (r.matin.actif) notifications.push({ id: ID.matin, title: t.matin[0], body: t.matin[1], schedule: { on: heureMinute(r.matin.heure), allowWhileIdle: true } });
  if (r.soir.actif) notifications.push({ id: ID.soir, title: t.soir[0], body: t.soir[1], schedule: { on: heureMinute(r.soir.heure), allowWhileIdle: true } });
  if (r.quete.actif) notifications.push({ id: ID.quete, title: t.quete[0], body: t.quete[1], schedule: { on: heureMinute(r.quete.heure), allowWhileIdle: true } });
  if (r.vendredi) notifications.push({ id: ID.vendredi, title: t.vendredi[0], body: t.vendredi[1], schedule: { on: { weekday: 6, hour: 9, minute: 0 }, allowWhileIdle: true } });
  if (r.action.actif && r.idees.length > 0) {
    // Une idée différente chaque jour pendant 30 jours ; la série est reprogrammée à chaque ouverture de l'appli.
    const { hour, minute } = heureMinute(r.action.heure);
    const depart = new Date();
    const decalage = Math.floor(depart.getTime() / 86400000);
    for (let i = 0; i < NB_ACTIONS; i++) {
      const quand = new Date(depart.getFullYear(), depart.getMonth(), depart.getDate() + i, hour, minute);
      if (quand.getTime() <= Date.now()) continue;
      notifications.push({ id: ID.actions + i, title: t.action, body: r.idees[(decalage + i) % r.idees.length]!, schedule: { at: quand, allowWhileIdle: true } });
    }
  }
  if (notifications.length) await ln.schedule({ notifications });
  return notifications.length;
}

export async function toutAnnuler(): Promise<void> {
  const ln = await plugin();
  if (!ln) return;
  const { notifications } = await ln.getPending();
  if (notifications.length) await ln.cancel({ notifications: notifications.map((n) => ({ id: n.id })) });
}
