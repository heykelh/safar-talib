import Link from "next/link";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export function Avertissement({ langue, compact = false }: { langue: Langue; compact?: boolean }) {
  const t = textes(langue);
  if (compact) {
    return (
      <p className="text-sm text-encre-douce">
        {t.piedDePage} <span className="font-semibold text-emeraude">{t.piedAllah}</span>
      </p>
    );
  }
  return (
    <aside className="carte-ui p-6" aria-label={t.avantTitre}>
      <p className="pastille bg-or/15 text-[#8a6412]">🤲 {t.avantTitre}</p>
      <p className="mt-3 text-encre-douce">{t.avantTexte}</p>
      <p className="mt-3 font-semibold text-emeraude">{t.allahAlam}</p>
      <Link href={chemin(langue, "/charte/")} className="mt-3 inline-block text-sm font-semibold text-encre underline decoration-or decoration-2 underline-offset-4 hover:text-emeraude">
        {t.lireCharte} →
      </Link>
    </aside>
  );
}
