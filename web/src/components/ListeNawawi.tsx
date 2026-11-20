"use client";

import Link from "next/link";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useAppris } from "@/lib/progression";

export interface ElementListe {
  numero: number;
  apercu: string;
  en_correction: boolean;
}

export function ListeNawawi({ langue, elements }: { langue: Langue; elements: ElementListe[] }) {
  const t = textes(langue);
  const { appris } = useAppris();
  const progression = Math.round((appris.length / elements.length) * 100);
  return (
    <>
      <div className="carte-ui p-5">
        <div className="flex items-center justify-between text-sm font-semibold">
          <span>{t.appris(appris.length, elements.length)}</span>
          <span className="text-emeraude">{progression} %</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-sable">
          <div className="h-full rounded-full bg-gradient-to-r from-emeraude to-emeraude-claire transition-all duration-700" style={{ width: `${progression}%` }} />
        </div>
      </div>
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {elements.map((e) => {
          const ok = appris.includes(e.numero);
          return (
            <li key={e.numero}>
              <Link href={chemin(langue, `/nawawi/${e.numero}/`)} className="carte-ui carte-survol flex h-full gap-3 p-4">
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-pixel ${ok ? "bg-emeraude text-white" : "bg-sable text-encre"}`}>{ok ? "✓" : e.numero}</span>
                <span className="min-w-0">
                  <span className="block font-semibold">{t.hadith(e.numero)}</span>
                  <span className="block text-sm text-encre-douce">{e.en_correction ? t.statutACorriger : e.apercu}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}
