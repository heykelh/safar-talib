"use client";

import { useState } from "react";
import { ETAPES_PUITS, IDEES_JARIYA } from "@/contenu/puits";
import type { Langue } from "@/i18n/langues";
import { useActivite, useJariya } from "@/lib/progression";

const TXT = {
  fr: {
    ajouter: "Je l'ai fait",
    note: "Une note pour toi (facultatif)",
    vide: "Ton carnet est vide. Choisis une idée ci-dessus et commence, même petit.",
    total: (n: number) => `${n} acte${n > 1 ? "s" : ""} noté${n > 1 ? "s" : ""}`,
    prive: "Ce carnet reste sur ton appareil. Personne d'autre ne le voit : l'intention est entre toi et Allah.",
    retirer: "Retirer",
    etape: "Étape",
    precedent: "← Précédent",
    suivant: "Suivant →",
    attention: "Attention",
  },
  en: {
    ajouter: "I did it",
    note: "A note for yourself (optional)",
    vide: "Your log is empty. Pick an idea above and start, even small.",
    total: (n: number) => `${n} deed${n > 1 ? "s" : ""} logged`,
    prive: "This log stays on your device. No one else sees it: the intention is between you and Allah.",
    retirer: "Remove",
    etape: "Step",
    precedent: "← Previous",
    suivant: "Next →",
    attention: "Caution",
  },
};

/** Idées d'aumône continue + carnet privé. */
export function IdeesEtCarnet({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  const { actions, ajouter, retirer } = useJariya();
  const [choix, setChoix] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {IDEES_JARIYA.map((idee, i) => {
          const actif = choix === idee.titre.fr;
          const nb = actions.filter((a) => a.type === idee.titre.fr).length;
          return (
            <button
              key={idee.titre.fr}
              type="button"
              onClick={() => setChoix(actif ? null : idee.titre.fr)}
              className={`monte relative rounded-3xl p-5 text-left transition hover:-translate-y-1 ${actif ? "bg-emeraude text-white shadow-xl" : "carte-ui"}`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className="text-3xl">{idee.icone}</span>
              <p className="mt-2 font-pixel text-lg">{idee.titre[langue]}</p>
              <p className={`text-sm ${actif ? "text-white/85" : "text-encre-douce"}`}>{idee.texte[langue]}</p>
              {nb > 0 && <span className="absolute top-3 right-3 rounded-full bg-or px-2 py-0.5 text-xs font-bold text-nuit">×{nb}</span>}
            </button>
          );
        })}
      </div>
      {choix && (
        <form
          className="carte-ui flex flex-col gap-3 p-4 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            ajouter(choix, note.trim());
            setNote("");
            setChoix(null);
          }}
        >
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder={t.note} className="flex-1 rounded-2xl bg-ivoire px-4 py-3 ring-1 ring-encre/10 outline-none focus:ring-emeraude" />
          <button type="submit" className="rounded-2xl bg-emeraude px-5 py-3 font-semibold text-white shadow transition hover:-translate-y-0.5">
            ✓ {t.ajouter}
          </button>
        </form>
      )}
      <div className="carte-ui space-y-3 p-5">
        <p className="font-pixel text-xl">📒 {t.total(actions.length)}</p>
        {actions.length === 0 ? (
          <p className="text-encre-douce">{t.vide}</p>
        ) : (
          <ul className="space-y-2">
            {[...actions].reverse().slice(0, 30).map((a) => {
              const idee = IDEES_JARIYA.find((i) => i.titre.fr === a.type);
              return (
                <li key={a.id} className="flex items-center gap-3 rounded-2xl bg-ivoire px-3 py-2">
                  <span className="text-xl">{idee?.icone ?? "🤲"}</span>
                  <span className="flex-1">
                    <span className="font-semibold">{idee?.titre[langue] ?? a.type}</span>
                    {a.note && <span className="text-encre-douce"> · {a.note}</span>}
                    <span className="block text-xs text-encre-douce">{new Date(a.date).toLocaleDateString(langue)}</span>
                  </span>
                  <button type="button" onClick={() => retirer(a.id)} className="text-xs text-encre-douce underline">
                    {t.retirer}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <p className="text-xs text-encre-douce">🔒 {t.prive}</p>
      </div>
    </div>
  );
}

/** Guide pas à pas pour comprendre la construction d'un puits. */
export function GuidePuits({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  const [i, setI] = useState(0);
  const { noter } = useActivite();
  const etape = ETAPES_PUITS[i]!;
  const aller = (n: number) => {
    setI(n);
    noter("fiche", `puits:${ETAPES_PUITS[n]!.id}`);
  };
  return (
    <div className="space-y-4">
      <div className="flex gap-1.5 overflow-x-auto pb-1" role="tablist">
        {ETAPES_PUITS.map((e, n) => (
          <button
            key={e.id}
            type="button"
            role="tab"
            aria-selected={n === i}
            onClick={() => aller(n)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition ${n === i ? "bg-[#1d6fa5] text-white shadow" : n < i ? "bg-[#1d6fa5]/10 text-[#1d6fa5]" : "bg-white ring-1 ring-encre/10"}`}
          >
            <span>{e.icone}</span>
            <span className="hidden sm:inline">{n + 1}</span>
          </button>
        ))}
      </div>
      <div key={etape.id} className="feuille-entree carte-ui space-y-4 p-6">
        <p className="text-sm font-semibold text-[#1d6fa5]">
          {t.etape} {i + 1}/{ETAPES_PUITS.length}
        </p>
        <h3 className="text-2xl">
          {etape.icone} {etape.titre[langue]}
        </h3>
        <ul className="space-y-2">
          {etape.points.map((p) => (
            <li key={p.fr} className="flex gap-2">
              <span className="mt-1 text-[#1d6fa5]">💧</span>
              <span>{p[langue]}</span>
            </li>
          ))}
        </ul>
        {etape.attention && (
          <p className="rounded-2xl bg-[#c25e33]/10 p-4 text-sm text-[#7c3416]">
            ⚠️ <strong>{t.attention} :</strong> {etape.attention[langue]}
          </p>
        )}
        <div className="flex justify-between">
          <button type="button" disabled={i === 0} onClick={() => aller(i - 1)} className="rounded-2xl px-4 py-2 font-semibold ring-1 ring-encre/10 disabled:opacity-30">
            {t.precedent}
          </button>
          <button type="button" disabled={i === ETAPES_PUITS.length - 1} onClick={() => aller(i + 1)} className="rounded-2xl bg-[#1d6fa5] px-4 py-2 font-semibold text-white disabled:opacity-30">
            {t.suivant}
          </button>
        </div>
      </div>
    </div>
  );
}
