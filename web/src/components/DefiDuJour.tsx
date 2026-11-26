"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { aujourdhui, noterActivite, serieDeJours, useActivite, useLecture, useQuete, type TacheJour } from "@/lib/progression";
import { avancement, titre } from "@/lib/quete/moteur";
import { Confettis } from "./Confettis";

const TACHES: { id: TacheJour; icone: string; href: string }[] = [
  { id: "lecture", icone: "📖", href: "/#lecture" },
  { id: "manche", icone: "🧭", href: "/quete/" },
  { id: "acte", icone: "💚", href: "/#bonne-action" },
  { id: "apprendre", icone: "🎓", href: "/apprendre/" },
];

/** Défi du jour : quatre petites tâches, une série de jours, et le niveau de la Quête. */
export function DefiDuJour({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const { activites } = useActivite();
  const { lecture } = useLecture();
  const { etat } = useQuete();
  const [pret, setPret] = useState(false);
  const [fete, setFete] = useState(false);
  useEffect(() => setPret(true), []);

  const jour = aujourdhui();
  const journal = (activites as { journal?: Record<string, TacheJour[]> }).journal ?? {};
  const faites = new Set<TacheJour>(journal[jour] ?? []);
  if (lecture.jours.includes(jour)) faites.add("lecture");
  const toutes = TACHES.every((x) => faites.has(x.id));
  const serie = useMemo(() => serieDeJours(new Set([...Object.keys(journal), ...lecture.jours])), [journal, lecture.jours]);
  const { niveau, ratio } = avancement(etat.score);

  useEffect(() => {
    if (pret && toutes && noterActivite("defi", jour) > 0) setFete(true);
  }, [pret, toutes, jour]);

  if (!pret) return <div className="h-40 animate-pulse rounded-[2rem] bg-sable/60" />;

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-white p-5 shadow-lg ring-1 ring-encre/5 sm:p-6">
      {fete && <Confettis />}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-3">
          <span className={`grid h-14 w-14 place-items-center rounded-2xl text-3xl ${serie > 0 ? "bg-gradient-to-br from-[#f59e0b] to-corail" : "bg-encre/5"}`}>🔥</span>
          <div>
            <p className="font-pixel text-2xl leading-none">{t.defiSerie(serie)}</p>
            <p className="text-xs text-encre-douce">{serie > 0 ? t.defiSerieAide : t.defiSerieZero}</p>
          </div>
        </div>
        <Link href={chemin(langue, "/quete/")} className="ml-auto flex items-center gap-3 rounded-2xl bg-sable/60 px-3 py-2 transition hover:bg-sable">
          <span className="font-pixel text-2xl text-emeraude">{niveau}</span>
          <span>
            <span className="block text-xs text-encre-douce">{t.jeuNiveau(niveau)}</span>
            <span className="block text-sm font-bold">{titre(niveau, langue)}</span>
            <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-encre/10">
              <span className="block h-full rounded-full bg-gradient-to-r from-or to-emeraude" style={{ width: `${Math.round(ratio * 100)}%` }} />
            </span>
          </span>
        </Link>
      </div>
      <p className="mt-4 text-sm font-semibold text-encre-douce">
        🎯 {t.defiTitre} · {toutes ? t.defiFini : t.defiAide}
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {TACHES.map((x) => {
          const ok = faites.has(x.id);
          return (
            <Link
              key={x.id}
              href={x.href.startsWith("/#") ? `${chemin(langue)}${x.href.slice(1)}` : chemin(langue, x.href)}
              className={`flex items-center gap-2 rounded-2xl px-3 py-3 text-sm font-semibold transition active:scale-95 ${ok ? "bg-emeraude text-white" : "bg-sable/60 hover:-translate-y-0.5 hover:bg-sable"}`}
            >
              <span className={`text-xl ${ok ? "pop" : ""}`}>{ok ? "✓" : x.icone}</span>
              {t.defiTaches[x.id]}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
