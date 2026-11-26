"use client";

import Link from "next/link";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { dateLocale, useActes, useAppris, useLecture, useTampons } from "@/lib/progression";
import type { VilleCarte } from "./CarteVoyage";
import { Monument } from "./Monuments";

export function CarnetVoyage({ langue, villes, totalHadiths }: { langue: Langue; villes: VilleCarte[]; totalHadiths: number }) {
  const t = textes(langue);
  const { tampons } = useTampons();
  const { actes } = useActes();
  const { appris } = useAppris();
  const { lecture } = useLecture();
  const jours = new Set(actes.map((a) => dateLocale(a.date))).size;

  return (
    <>
      <section className="carte-ui motif p-6" aria-labelledby="titre-tampons">
        <h2 id="titre-tampons" className="text-2xl">
          🗺️ {t.tampons(tampons.length, villes.length)}
        </h2>
        <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {villes.map((v, i) => {
            const obtenu = tampons.includes(v.slug);
            return (
              <li key={v.slug} className="flex flex-col items-center text-center">
                <Link
                  href={chemin(langue, `/ville/${v.slug}/`)}
                  className={`relative grid h-32 w-32 place-items-center rounded-full border-4 border-dashed bg-white p-2 transition hover:scale-105 ${obtenu ? "border-or shadow-lg" : "border-encre/15"}`}
                  style={{ transform: obtenu ? `rotate(${(i % 3) * 5 - 5}deg)` : undefined }}
                >
                  <Monument slug={v.slug} className={`h-20 w-20 rounded-full ${obtenu ? "" : "opacity-30 grayscale"}`} />
                  <span lang="ar" dir="rtl" className={`font-arabe text-sm leading-none ${obtenu ? "text-[#8a6412]" : "text-encre/40"}`}>
                    {v.nomAr}
                  </span>
                </Link>
                <span className="mt-2 text-sm font-semibold">{v.nomCarte}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <section className="carte-ui p-6" aria-labelledby="titre-actes">
          <h2 id="titre-actes" className="text-xl">
            🌱 {t.actesTitre}
          </h2>
          <p className="mt-3 font-pixel text-4xl text-emeraude">{actes.length}</p>
          <p className="mt-1 text-encre-douce">{actes.length === 0 ? t.actesAucun : t.actesTotal(actes.length)}</p>
          {jours > 1 && <p className="text-sm text-encre-douce">{t.surJours(jours)}</p>}
        </section>
        <section className="carte-ui p-6" aria-labelledby="titre-lecture">
          <h2 id="titre-lecture" className="text-xl">
            📖 {t.coranLu}
          </h2>
          <p className="mt-3 font-pixel text-4xl text-emeraude">{lecture.versets.length}</p>
          <p className="mt-1 text-encre-douce">{t.versetsLus(lecture.versets.length)}</p>
          <Link href={chemin(langue, "/coran/")} className="bouton bouton-doux mt-3 text-sm">
            {t.lireCoran} →
          </Link>
        </section>
        <section className="carte-ui p-6" aria-labelledby="titre-hadiths">
          <h2 id="titre-hadiths" className="text-xl">
            📜 {t.hadithsAppris}
          </h2>
          <p className="mt-3 font-pixel text-4xl text-emeraude">
            {appris.length}
            <span className="text-xl text-encre-douce">/{totalHadiths}</span>
          </p>
          <Link href={chemin(langue, "/nawawi/")} className="bouton bouton-doux mt-3 text-sm">
            {t.nawawiTitre} →
          </Link>
        </section>
      </div>
    </>
  );
}
