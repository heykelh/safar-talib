"use client";

import { useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useTampons } from "@/lib/progression";
import { Monument } from "./Monuments";

export interface QuestionAffichee {
  question: string;
  choix: string[];
  bonne: number;
  explication: string;
}

const SEUIL = 2;

/** Petite pluie d'étoiles quand un tampon est gagné. */
function Eclats() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      {Array.from({ length: 14 }, (_, i) => {
        const angle = (i / 14) * Math.PI * 2;
        return (
          <span
            key={i}
            className="eclat absolute text-xl text-or"
            style={{ ["--dx" as string]: `${Math.cos(angle) * 120}px`, ["--dy" as string]: `${Math.sin(angle) * 90}px`, animationDelay: `${0.25 + (i % 3) * 0.05}s` }}
          >
            ✦
          </span>
        );
      })}
    </div>
  );
}

export function QuizVille({ langue, slug, nomAr, nom, questions }: { langue: Langue; slug: string; nomAr: string; nom: string; questions: QuestionAffichee[] }) {
  const t = textes(langue);
  const { tampons, gagner } = useTampons();
  const [etape, setEtape] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const termine = etape >= questions.length;
  const q = questions[etape];

  function repondre(i: number) {
    if (choix !== null || !q) return;
    setChoix(i);
    if (i === q.bonne) setScore((s) => s + 1);
  }

  function suivante() {
    if (etape + 1 >= questions.length && score >= SEUIL) gagner(slug);
    setEtape((e) => e + 1);
    setChoix(null);
  }

  return (
    <section className="carte-sombre relative overflow-hidden p-6 sm:p-8" aria-labelledby="titre-epreuve">
      <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-or/20 blur-3xl" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="titre-epreuve" className="text-2xl">
          🏆 {t.epreuveVille}
        </h2>
        <span className={`pastille ${tampons.includes(slug) ? "bg-or text-nuit" : "bg-white/10 text-white/80"}`}>{tampons.includes(slug) ? `★ ${t.tamponObtenu}` : `☆ ${t.tamponAGagner}`}</span>
      </div>
      <p className="mt-1 text-sm text-white/70">{t.epreuveAide}</p>

      {!termine && q && (
        <div className="mt-6">
          <div className="flex items-center gap-2">
            {questions.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < etape ? "bg-or" : i === etape ? "bg-white/70" : "bg-white/15"}`} />
            ))}
          </div>
          <p className="mt-4 text-sm text-white/60">{t.question(etape + 1, questions.length)}</p>
          <p key={etape} className="feuille-entree mt-1 text-xl font-semibold">
            {q.question}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group">
            {q.choix.map((c, i) => {
              const etatCouleur =
                choix === null ? "bg-white/10 hover:bg-white/20 border-white/15" : i === q.bonne ? "bg-emeraude border-emeraude-claire" : i === choix ? "bg-corail/80 border-corail" : "bg-white/5 border-white/10 opacity-60";
              return (
                <button key={c} type="button" className={`rounded-2xl border px-4 py-3 text-left font-semibold transition active:scale-[0.98] ${etatCouleur}`} onClick={() => repondre(i)} disabled={choix !== null}>
                  {c}
                </button>
              );
            })}
          </div>
          {choix !== null && (
            <div className="feuille-entree mt-5 rounded-2xl bg-white/10 p-4" aria-live="polite">
              <p className={`font-semibold ${choix === q.bonne ? "text-emeraude-claire" : "text-or-clair"}`}>{choix === q.bonne ? `✓ ${t.bonneReponse}` : t.mauvaiseReponse}</p>
              <p className="mt-1 text-white/85">{q.explication}</p>
              <button type="button" className="bouton bouton-or mt-4" onClick={suivante}>
                {t.suivante} →
              </button>
            </div>
          )}
        </div>
      )}

      {termine && (
        <div className="relative mt-6 text-center" aria-live="polite">
          <p className="font-pixel text-4xl">{t.resultat(score, questions.length)}</p>
          {score >= SEUIL && (
            <div className="relative mx-auto my-6 h-44 w-44">
              <Eclats />
              <div className="tampon-pose absolute inset-0 grid place-items-center rounded-full border-4 border-dashed border-or bg-white p-3">
                <Monument slug={slug} className="h-24 w-24 rounded-full" />
                <span lang="ar" dir="rtl" className="font-arabe text-lg leading-none text-[#8a6412]">
                  {nomAr}
                </span>
              </div>
            </div>
          )}
          <p className={score >= SEUIL ? "text-lg text-emeraude-claire" : "text-or-clair"}>{score >= SEUIL ? t.tamponGagne : t.tamponRate}</p>
          <p className="sr-only">{nom}</p>
          <button
            type="button"
            className="bouton bouton-clair mt-4"
            onClick={() => {
              setEtape(0);
              setScore(0);
              setChoix(null);
            }}
          >
            ↻ {t.recommencer}
          </button>
        </div>
      )}
    </section>
  );
}
