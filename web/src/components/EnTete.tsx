"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { autreLangue, chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { Partager } from "./Partager";

const ICONES: Record<string, string> = {
  voyage: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  coran: "M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0V5.5ZM12 5.5V19",
  quete: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm3.6-12.6-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z",
  carnet: "M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 0v18m4-11 1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 15l-2.3 1.2.4-2.6-1.9-1.8 2.6-.4L12 10Z",
  apprendre: "M2 9l10-5 10 5-10 5L2 9Zm4 2v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 9v6",
  charte: "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4",
};

function useOnglets(langue: Langue) {
  const t = textes(langue);
  const actuel = usePathname() ?? "";
  const onglets = [
    { id: "voyage", libelle: t.menuCarte, href: chemin(langue), actif: actuel === `/${langue}` || actuel === `/${langue}/` || actuel.includes("/ville/") },
    { id: "coran", libelle: t.menuCoran, href: chemin(langue, "/coran/"), actif: actuel.includes("/coran") },
    {
      id: "apprendre",
      libelle: t.menuApprendre,
      href: chemin(langue, "/apprendre/"),
      actif: ["/apprendre", "/hadiths", "/nawawi", "/ramadan", "/omra-hajj", "/preche", "/charte", "/invocations", "/dhikr", "/sadaqa-jariya", "/medecine-prophetique"].some((x) => actuel.includes(x)),
    },
    { id: "quete", libelle: t.menuQuete, href: chemin(langue, "/quete/"), actif: actuel.includes("/quete") },
    { id: "carnet", libelle: t.menuCarnet, href: chemin(langue, "/carnet/"), actif: actuel.includes("/carnet") },
  ];
  return { onglets, actuel };
}

function Icone({ nom, className }: { nom: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={ICONES[nom]} />
    </svg>
  );
}

export function EnTete({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const { onglets, actuel } = useOnglets(langue);
  const autre = autreLangue(langue);
  const versAutre = actuel.replace(new RegExp(`^/${langue}(?=/|$)`), `/${autre}`) || `/${autre}/`;

  return (
    <header className="sticky top-0 z-40 border-b border-encre/5 bg-ivoire/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href={chemin(langue)} className="group flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-emeraude to-nuit text-or-clair shadow-md transition group-hover:rotate-6">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
              <path d="M12 3c-1.2 2.2-4.5 3.6-4.5 7.2V12h9v-1.8C16.5 6.6 13.2 5.2 12 3Zm-6 10v8h3v-4a3 3 0 0 1 6 0v4h3v-8H6Z" />
            </svg>
          </span>
          <span className="leading-tight">
            <span className="block font-pixel text-lg whitespace-nowrap">Safar at-Talib</span>
            <span lang="ar" dir="rtl" className="block font-arabe text-sm text-emeraude">
              سَفَرُ الطَّالِب
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {onglets.map((o) => (
            <Link key={o.id} href={o.href} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${o.actif ? "bg-emeraude text-white shadow" : "text-encre-douce hover:bg-encre/5 hover:text-encre"}`}>
              {o.libelle}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Partager langue={langue} className="bouton bouton-doux hidden px-3 py-2 text-sm sm:inline-flex" />
          <Link href={versAutre} hrefLang={autre} lang={autre} aria-label={t.changerLangueLong} className="rounded-full border border-encre/15 bg-white px-3 py-2 text-sm font-bold transition hover:border-emeraude hover:text-emeraude">
            {t.changerLangue}
          </Link>
        </div>
      </nav>
    </header>
  );
}

/** Barre d'onglets en bas de l'écran, sur mobile. */
export function BarreOnglets({ langue }: { langue: Langue }) {
  const { onglets } = useOnglets(langue);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-encre/10 bg-white/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {onglets.map((o) => (
          <li key={o.id}>
            <Link href={o.href} className={`flex flex-col items-center gap-0.5 py-2 text-[0.7rem] font-semibold transition ${o.actif ? "text-emeraude" : "text-encre-douce"}`}>
              <span className={`grid h-8 w-12 place-items-center rounded-full transition ${o.actif ? "bg-emeraude/12" : ""}`}>
                <Icone nom={o.id} className="h-5 w-5" />
              </span>
              {o.libelle}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
