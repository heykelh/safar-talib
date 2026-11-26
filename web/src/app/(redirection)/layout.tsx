import "@fontsource/pixelify-sans/400.css";
import "@fontsource/amiri/400.css";
import "../globals.css";

export const metadata = { title: "Safar at-Talib" };

// Page d'entrée « / » : elle envoie vers /fr/ ou /en/ selon la langue du navigateur.
export default function LayoutRedirection({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
