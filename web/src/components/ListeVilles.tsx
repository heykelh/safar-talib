"use client";

import Link from "next/link";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useTampons } from "@/lib/progression";
import type { VilleCarte } from "./CarteVoyage";
import { Monument } from "./Monuments";

export function ListeVilles({ langue, villes }: { langue: Langue; villes: VilleCarte[] }) {
  const t = textes(langue);
  const { tampons } = useTampons();
  return (
    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {villes.map((v, i) => {
        const tampon = tampons.includes(v.slug);
        return (
          <li key={v.slug}>
            <Link href={chemin(langue, `/ville/${v.slug}/`)} className="carte-ui carte-survol group block h-full overflow-hidden">
              <div className="relative">
                <Monument slug={v.slug} className="aspect-[4/3] w-full transition duration-700 group-hover:scale-105" titre={v.monument} preserveAspectRatio="xMidYMid slice" />
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 font-pixel text-xs shadow">{i + 1}</span>
                {tampon && <span className="absolute top-3 right-3 rounded-full bg-or px-2.5 py-1 text-xs font-bold text-nuit shadow">★ {t.tamponObtenu}</span>}
              </div>
              <div className="p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-xl">{v.nom}</h3>
                  <span lang="ar" dir="rtl" className="font-arabe text-lg text-emeraude">
                    {v.nomAr}
                  </span>
                </div>
                <p className="mt-1 text-sm font-semibold text-[#8a6412]">{v.science}</p>
                <p className="mt-1 text-sm text-encre-douce">{v.accroche}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
