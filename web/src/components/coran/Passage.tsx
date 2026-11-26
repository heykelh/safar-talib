"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import index from "@/data/coran.json";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useAffichageCoran } from "@/lib/progression";
import { chargerSourate, Verset, type VersetDonnees } from "./Verset";

/** Un passage du Coran (sourate, premier et dernier verset), lu dans le texte vérifié. */
export function Passage({ langue, sourate, debut, fin, titre }: { langue: Langue; sourate: number; debut: number; fin: number; titre?: string }) {
  const t = textes(langue);
  const { affichage } = useAffichageCoran(langue);
  const [versets, setVersets] = useState<VersetDonnees[] | null>(null);
  const [erreur, setErreur] = useState(false);
  const info = index.sourates[sourate - 1]!;

  useEffect(() => {
    let annule = false;
    chargerSourate(sourate)
      .then((tous) => !annule && setVersets(tous.filter((v) => v.v >= debut && v.v <= fin)))
      .catch(() => !annule && setErreur(true));
    return () => {
      annule = true;
    };
  }, [sourate, debut, fin]);

  return (
    <article className="overflow-hidden rounded-3xl border border-or/25 bg-[#fffdf8] shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-or/20 bg-sable/60 px-5 py-3">
        <p className="font-semibold">
          {titre ? <span className="mr-2">{titre}</span> : null}
          <Link href={chemin(langue, `/coran/${sourate}/`)} className="text-sm font-normal text-emeraude hover:underline">
            {t.sourate} {info.nom} {sourate}:{debut}
            {fin !== debut ? `-${fin}` : ""}
          </Link>
        </p>
        <p lang="ar" dir="rtl" className="font-arabe text-lg text-emeraude">
          {info.nomAr}
        </p>
      </header>
      <div className="space-y-5 px-5 py-5">
        {erreur && <p className="text-sm text-corail">{t.erreurChargement}</p>}
        {!versets && !erreur && <div className="h-24 animate-pulse rounded-2xl bg-sable/70" />}
        {versets?.map((v) => <Verset key={v.v} verset={v} affichage={affichage} />)}
      </div>
    </article>
  );
}
