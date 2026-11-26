"use client";

import { useEffect, useMemo, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { hasardDepuis } from "@/lib/quete/generateurs";
import { desordre } from "@/lib/quete/moteur";
import type { Question } from "@/lib/quete/types";
import { STYLE_CATEGORIE } from "./styles";

function empreinte(texte: string): number {
  let h = 2166136261;
  for (let i = 0; i < texte.length; i++) h = Math.imul(h ^ texte.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Une question de la Quête : QCM, situation, vrai/faux ou remise en ordre. */
export function Exercice({ langue, question, onReponse, onSuivant, dernier }: { langue: Langue; question: Question; onReponse: (correcte: boolean) => void; onSuivant: () => void; dernier: boolean }) {
  const t = textes(langue);
  const [choisi, setChoisi] = useState<number | null>(null);
  const [place, setPlace] = useState<string[]>([]);
  const [verifie, setVerifie] = useState<boolean | null>(null); // pour l'ordre : juste ou non
  const melange = useMemo(() => (question.type === "ordre" ? desordre(question.elements, hasardDepuis(empreinte(question.id))) : []), [question]);

  const repondu = question.type === "ordre" ? verifie !== null : choisi !== null;
  const correcte = question.type === "ordre" ? verifie === true : choisi === question.bonne;

  function choisir(i: number) {
    if (question.type === "ordre" || choisi !== null) return;
    setChoisi(i);
    const ok = i === question.bonne;
    if (!ok && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(60);
    onReponse(ok);
  }

  function validerOrdre() {
    if (question.type !== "ordre" || verifie !== null) return;
    const ok = place.every((x, i) => x === question.elements[i]);
    setVerifie(ok);
    if (!ok && typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(60);
    onReponse(ok);
  }

  // Clavier : 1 à 4 pour répondre, Entrée pour continuer.
  useEffect(() => {
    function touche(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea")) return;
      if (repondu && e.key === "Enter") {
        e.preventDefault();
        onSuivant();
        return;
      }
      if (question.type !== "ordre" && !repondu) {
        const i = Number(e.key) - 1;
        if (Number.isInteger(i) && i >= 0 && i < question.choix.length) choisir(i);
      }
    }
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  const style = STYLE_CATEGORIE[question.categorie];

  return (
    <div className={repondu && !correcte ? "secousse" : ""}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`pastille bg-gradient-to-r ${style.degrade} text-white`}>
          {style.emoji} {t.jeuCategories[question.categorie]?.nom}
        </span>
        <span className="pastille bg-encre/5 text-encre-douce">{t.jeuTypes[question.type]}</span>
        <span className="pastille bg-encre/5 text-encre-douce" title={t.jeuDifficultes[question.difficulte - 1]}>
          {[1, 2, 3].map((d) => (
            <span key={d} className={`h-1.5 w-1.5 rounded-full ${d <= question.difficulte ? "bg-or" : "bg-encre/15"}`} />
          ))}
          <span className="sr-only">{t.jeuDifficultes[question.difficulte - 1]}</span>
        </span>
      </div>

      <h2 className="mt-4 font-sans text-xl leading-snug font-bold text-encre sm:text-2xl" style={{ fontFamily: "inherit" }}>
        {question.enonce}
      </h2>

      {question.type !== "ordre" && question.arabe && (
        <p lang="ar" dir="rtl" className="monte mt-4 rounded-2xl bg-sable px-4 py-3 text-center font-arabe text-3xl leading-relaxed text-encre">
          {question.arabe}
        </p>
      )}

      {question.type !== "ordre" && question.trou && (
        <figure className="monte mt-4 rounded-2xl border border-or/30 bg-[#fffaf0] p-4">
          <blockquote className="text-[1.05rem] leading-relaxed text-encre">
            {question.trou.avant}
            <span className={`mx-1 inline-block min-w-24 rounded-lg border-2 border-dashed px-2 text-center font-bold transition ${repondu ? "border-emeraude bg-emeraude/10 text-emeraude" : "border-or text-or"}`}>
              {repondu ? question.choix[question.bonne] : t.jeuMotManquant}
            </span>
            {question.trou.apres}
          </blockquote>
          <figcaption className="mt-2 text-xs font-semibold text-[#8a6412]">{question.trou.source}</figcaption>
        </figure>
      )}

      {/* Choix */}
      {question.type !== "ordre" && (
        <div className={`mt-5 grid gap-3 ${question.type === "vraifaux" ? "grid-cols-2" : "sm:grid-cols-2"}`} role="group" aria-label={t.propositions}>
          {question.choix.map((c, i) => {
            const etat =
              choisi === null
                ? "border-encre/10 bg-white hover:-translate-y-0.5 hover:border-emeraude/50 hover:shadow-lg"
                : i === question.bonne
                  ? "border-emeraude bg-emeraude text-white shadow-lg shadow-emeraude/25"
                  : i === choisi
                    ? "border-corail bg-corail/90 text-white"
                    : "border-encre/5 bg-white/60 opacity-50";
            return (
              <button
                key={`${question.id}-${i}`}
                type="button"
                onClick={() => choisir(i)}
                disabled={choisi !== null}
                className={`monte group flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left font-semibold transition duration-200 active:scale-[0.98] disabled:cursor-default ${etat} ${question.type === "vraifaux" ? "justify-center py-5 text-lg" : ""}`}
                style={{ animationDelay: `${i * 60}ms` }}
              >
                {question.type !== "vraifaux" && (
                  <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg text-sm font-bold ${choisi === null ? "bg-encre/5 text-encre-douce group-hover:bg-emeraude group-hover:text-white" : "bg-white/20"}`}>
                    {choisi !== null && i === question.bonne ? "✓" : choisi === i ? "✗" : i + 1}
                  </span>
                )}
                {question.type === "vraifaux" && <span aria-hidden>{i === 0 ? "👍" : "👎"}</span>}
                <span>{c}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Remise en ordre */}
      {question.type === "ordre" && (
        <div className="mt-5 space-y-4">
          <p className="text-sm text-encre-douce">{t.jeuOrdreAide}</p>
          <ol className="min-h-16 space-y-2 rounded-2xl border-2 border-dashed border-emeraude/30 bg-emeraude/5 p-3">
            {place.map((x, i) => {
              const bien = verifie !== null && x === question.elements[i];
              return (
                <li key={x}>
                  <button
                    type="button"
                    disabled={verifie !== null}
                    onClick={() => setPlace((p) => p.filter((y) => y !== x))}
                    className={`pop flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-semibold shadow-sm transition ${verifie === null ? "bg-white hover:bg-corail/10" : bien ? "bg-emeraude text-white" : "bg-corail/90 text-white"}`}
                  >
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-black/5 text-sm">{i + 1}</span>
                    {x}
                  </button>
                </li>
              );
            })}
          </ol>
          {verifie === null && (
            <div className="flex flex-wrap gap-2">
              {melange
                .filter((x) => !place.includes(x))
                .map((x) => (
                  <button key={x} type="button" onClick={() => setPlace((p) => [...p, x])} className="monte rounded-xl border-2 border-encre/10 bg-white px-4 py-2.5 font-semibold transition hover:-translate-y-0.5 hover:border-emeraude/50 hover:shadow-md active:scale-95">
                    {x}
                  </button>
                ))}
            </div>
          )}
          {verifie === null && (
            <button type="button" className="bouton bouton-principal" disabled={place.length !== question.elements.length} onClick={validerOrdre}>
              {t.jeuValider}
            </button>
          )}
        </div>
      )}

      {/* Retour */}
      {repondu && (
        <div className={`monte mt-6 rounded-2xl p-5 ${correcte ? "bg-emeraude/10 ring-1 ring-emeraude/30" : "bg-corail/10 ring-1 ring-corail/30"}`} aria-live="polite">
          <p className={`text-lg font-bold ${correcte ? "text-emeraude" : "text-[#b0472f]"}`}>{correcte ? `✓ ${t.bonneReponse}` : `✗ ${t.mauvaiseReponse}`}</p>
          {question.type === "ordre" && !correcte && (
            <p className="mt-1 text-sm font-semibold text-encre">
              {t.jeuOrdreBon} {question.elements.join(" → ")}
            </p>
          )}
          <p className="mt-1 text-encre-douce">{question.explication}</p>
          {question.nonRelue && <p className="mt-2 text-xs text-encre-douce/80">⚠️ {t.jeuNonRelue}</p>}
          <button type="button" autoFocus className="bouton bouton-principal mt-4 px-6" onClick={onSuivant}>
            {dernier ? t.jeuVoirBilan : t.jeuContinuer} →
          </button>
        </div>
      )}
    </div>
  );
}
