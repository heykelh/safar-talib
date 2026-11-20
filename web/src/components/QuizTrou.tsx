"use client";

import { useMemo, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { genererQuestion, zoneParole } from "@/lib/quiz";
import { useAppris } from "@/lib/progression";

interface Props {
  langue: Langue;
  numero: number;
  texte: string;
  reserve: string[];
}

export function QuizTrou({ langue, numero, texte, reserve }: Props) {
  const t = textes(langue);
  const [variante, setVariante] = useState(0);
  const [choix, setChoix] = useState<string | null>(null);
  const { marquer } = useAppris();
  const question = useMemo(() => genererQuestion(texte, reserve, numero * 1000 + variante, langue), [texte, reserve, numero, variante, langue]);

  if (!question) return null;
  // On n'affiche que la parole rapportée, le texte complet est déjà au-dessus.
  const zone = zoneParole(texte, langue);
  const avant = question.avant.slice(zone.debut);
  const apres = question.apres.slice(0, question.apres.length - (texte.length - zone.fin));
  const [ouvrant, fermant] = langue === "fr" ? ["« ", " »"] : ["“", "”"];
  const repondu = choix !== null;
  const juste = choix === question.reponse;

  function choisir(option: string) {
    if (repondu || !question) return;
    setChoix(option);
    if (option === question.reponse) marquer(numero);
  }

  return (
    <section className="carte-sombre p-6" aria-labelledby="titre-quiz">
      <h2 id="titre-quiz" className="text-xl">
        🏆 {t.motManquant}
      </h2>
      <p key={variante} className="feuille-entree mt-4 text-lg leading-relaxed text-white/90">
        {ouvrant}
        {avant}
        <span className={`mx-1 inline-block min-w-24 rounded-lg px-2 text-center font-semibold ${repondu ? (juste ? "bg-emeraude text-white" : "bg-corail text-white") : "border-2 border-dashed border-or-clair text-or-clair"}`}>
          {repondu ? question.reponse : "?"}
        </span>
        {apres}
        {fermant}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3" role="group" aria-label={t.propositions}>
        {question.options.map((option) => {
          const estBonne = option === question.reponse;
          const couleur = !repondu ? "bg-white/10 hover:bg-white/20 border-white/15" : estBonne ? "bg-emeraude border-emeraude-claire" : option === choix ? "bg-corail/80 border-corail" : "bg-white/5 border-white/10 opacity-60";
          return (
            <button key={option} type="button" className={`rounded-2xl border px-4 py-3 font-semibold transition active:scale-[0.98] ${couleur}`} onClick={() => choisir(option)} disabled={repondu}>
              {option}
            </button>
          );
        })}
      </div>

      {repondu && (
        <div className="feuille-entree mt-4" aria-live="polite">
          <p className={juste ? "text-emeraude-claire" : "text-or-clair"}>{juste ? `✓ ${t.motCorrect}` : t.motFaux(question.reponse)}</p>
          <button
            type="button"
            className="bouton bouton-clair mt-3"
            onClick={() => {
              setVariante((v) => v + 1);
              setChoix(null);
            }}
          >
            ↻ {t.nouvelleQuestion}
          </button>
        </div>
      )}
    </section>
  );
}
