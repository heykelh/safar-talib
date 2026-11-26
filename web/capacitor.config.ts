import type { CapacitorConfig } from "@capacitor/cli";

// Application mobile (Android et iPhone).
//
// L'application ouvre le site publié (Vercel) dans une vue native et lui donne accès aux notifications
// locales du téléphone. Pourquoi pas les fichiers embarqués ? Le site est fait de centaines de pages
// statiques (/fr/coran/2/...), et le serveur interne de Capacitor renvoie toutes les adresses sans
// extension vers la page d'accueil : la navigation ne fonctionnerait pas.
//
// À faire avant la première construction :
// 1. remplacer l'adresse ci-dessous par celle de ton site (ou définir la variable SAFAR_URL) ;
// 2. choisir un « appId » définitif (il ne pourra plus changer une fois publié).
const config: CapacitorConfig = {
  appId: "com.safartalib.app",
  appName: "Safar at-Talib",
  webDir: "out",
  server: {
    url: process.env.SAFAR_URL ?? "https://safar-talib.vercel.app",
    cleartext: false,
  },
  plugins: {
    LocalNotifications: {
      iconColor: "#0f766e",
    },
  },
};

export default config;
