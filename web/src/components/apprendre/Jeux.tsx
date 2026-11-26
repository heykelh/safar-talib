"use client";

import { useMemo, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { hasardDepuis } from "@/lib/quete/generateurs";
import { desordre } from "@/lib/quete/moteur";
import { Confettis } from "../Confettis";

/** Remettre des phrases dans l'ordre (talbiya, ouverture du sermon...). */
export function OrdrePhrases({ langue, morceaux, aides, onReussi, graine = 7 }: { langue: Langue; morceaux: string[]; aides?: string[]; onReussi?: () => void; graine?: number }) {
  const t = textes(langue);
  const melange = useMemo(() => desordre(morceaux, hasardDepuis(graine)), [morceaux, graine]);
  const [place, setPlace] = useState<number[]>([]);
  const [etat, setEtat] = useState<"jeu" | "bon" | "faux">("jeu");
  const index = (m: string) => morceaux.indexOf(m);
  function valider() {
    const bon = place.every((p, i) => p === i);
    setEtat(bon ? "bon" : "faux");
    if (bon) onReussi?.();
  }
  return (
    <div className={`relative space-y-3 ${etat === "faux" ? "secousse" : ""}`}>
      {etat === "bon" && <Confettis nombre={24} />}
      <ol className="min-h-16 space-y-2 rounded-2xl border-2 border-dashed border-emeraude/30 bg-emeraude/5 p-3" dir="rtl">
        {place.map((p, i) => (
          <li key={p}>
            <button
              type="button"
              disabled={etat === "bon"}
              onClick={() => {
                setPlace((x) => x.filter((y) => y !== p));
                setEtat("jeu");
              }}
              className={`pop flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right shadow-sm transition ${etat === "bon" ? "bg-emeraude text-white" : etat === "faux" && p !== i ? "bg-corail/90 text-white" : "bg-white hover:bg-corail/10"}`}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-black/5 text-sm">{i + 1}</span>
              <span lang="ar" className="font-arabe text-xl leading-loose">
                {morceaux[p]}
              </span>
            </button>
          </li>
        ))}
      </ol>
      {etat !== "bon" && (
        <div className="flex flex-wrap justify-end gap-2" dir="rtl">
          {melange
            .filter((m) => !place.includes(index(m)))
            .map((m) => (
              <button key={m} type="button" lang="ar" onClick={() => setPlace((x) => [...x, index(m)])} className="monte rounded-xl border-2 border-encre/10 bg-white px-4 py-2 font-arabe text-xl leading-loose transition hover:-translate-y-0.5 hover:border-emeraude/50 hover:shadow-md active:scale-95">
                {m}
              </button>
            ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {etat !== "bon" && (
          <button type="button" className="bouton bouton-principal" disabled={place.length !== morceaux.length} onClick={valider}>
            {t.jeuValider}
          </button>
        )}
        {etat === "faux" && <p className="text-sm font-semibold text-[#b0472f]">{t.jeuxPresque}</p>}
        {etat === "bon" && <p className="pop font-bold text-emeraude">✓ {t.jeuxBravo}</p>}
      </div>
      {aides && etat === "bon" && (
        <ol className="space-y-1 text-sm text-encre-douce">
          {aides.map((a, i) => (
            <li key={i} className="italic">
              {i + 1}. {a}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/** Le tawaf : chaque appui fait faire un tour autour de la Ka'ba. */
export function JeuTawaf({ langue, onFini }: { langue: Langue; onFini?: () => void }) {
  const t = textes(langue);
  const [tours, setTours] = useState(0);
  const fini = tours >= 7;
  return (
    <div className="relative flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-b from-[#fdf6e3] to-sable p-5 sm:flex-row">
      {fini && <Confettis />}
      <svg viewBox="0 0 200 200" className="h-48 w-48 shrink-0" aria-hidden>
        <circle cx="100" cy="100" r="88" fill="#f1e3c3" stroke="#e2cfa2" strokeWidth="2" />
        {Array.from({ length: 7 }, (_, i) => (
          <circle key={i} cx="100" cy="100" r={80 - i * 6} fill="none" stroke={i < tours ? "#0f766e" : "#e9dcc0"} strokeWidth="3" strokeDasharray="4 6" style={{ transition: "stroke 0.5s" }} />
        ))}
        <rect x="76" y="76" width="48" height="48" rx="3" fill="#1c1c1c" />
        <rect x="76" y="88" width="48" height="6" fill="#c9962b" />
        <circle cx="79" cy="121" r="3" fill="#7a5a2a" />
        <g style={{ transformOrigin: "100px 100px", transform: `rotate(${-tours * 360}deg)`, transition: "transform 1.2s cubic-bezier(.4,.0,.2,1)" }}>
          <circle cx="100" cy="18" r="7" fill="#e2725b" stroke="white" strokeWidth="2" />
        </g>
      </svg>
      <div className="flex-1 space-y-2 text-center sm:text-left">
        <p className="font-pixel text-4xl text-emeraude">
          {Math.min(tours, 7)} <span className="text-xl text-encre-douce">/ 7</span>
        </p>
        <p className="text-sm text-encre-douce">{fini ? t.jeuxTawafFini : t.jeuxTawafAide}</p>
        {!fini ? (
          <button
            type="button"
            className="bouton bouton-principal"
            onClick={() => {
              const n = tours + 1;
              setTours(n);
              if (n === 7) onFini?.();
            }}
          >
            ↺ {t.jeuxTour(tours + 1)}
          </button>
        ) : (
          <button type="button" className="bouton bouton-doux" onClick={() => setTours(0)}>
            {t.jeuxRecommencer}
          </button>
        )}
      </div>
    </div>
  );
}

/** Le sa'i : sept trajets entre Safa et Marwa. */
export function JeuSai({ langue, onFini }: { langue: Langue; onFini?: () => void }) {
  const t = textes(langue);
  const [trajets, setTrajets] = useState(0);
  const fini = trajets >= 7;
  const aMarwa = trajets % 2 === 1;
  return (
    <div className="relative space-y-4 rounded-3xl bg-gradient-to-b from-[#fdf6e3] to-sable p-5">
      {fini && <Confettis />}
      <div className="relative h-24">
        <div className="absolute inset-x-10 top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#e9dcc0]" />
        <div className="absolute top-1/2 left-10 h-2 -translate-y-1/2 rounded-full bg-emeraude transition-all duration-700" style={{ width: `calc((100% - 5rem) * ${trajets / 7})` }} />
        <div className="absolute top-0 left-0 grid h-full w-20 place-items-center">
          <span className="text-4xl">⛰️</span>
          <span className="text-xs font-bold">Safa</span>
        </div>
        <div className="absolute top-0 right-0 grid h-full w-20 place-items-center">
          <span className="text-4xl">⛰️</span>
          <span className="text-xs font-bold">Marwa</span>
        </div>
        <span className="absolute top-1 text-2xl transition-all duration-700" style={{ left: aMarwa ? "calc(100% - 4.5rem)" : "3rem" }}>
          🚶
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-pixel text-3xl text-emeraude">
          {trajets} <span className="text-lg text-encre-douce">/ 7</span>
        </p>
        {!fini ? (
          <button
            type="button"
            className="bouton bouton-principal"
            onClick={() => {
              const n = trajets + 1;
              setTrajets(n);
              if (n === 7) onFini?.();
            }}
          >
            {aMarwa ? t.jeuxVersSafa : t.jeuxVersMarwa} →
          </button>
        ) : (
          <p className="font-semibold text-emeraude">✓ {t.jeuxSaiFini}</p>
        )}
      </div>
    </div>
  );
}

/** La lapidation : sept petits cailloux, un « Allahu akbar » à chaque lancer. */
export function JeuJamarat({ langue, onFini }: { langue: Langue; onFini?: () => void }) {
  const t = textes(langue);
  const [lances, setLances] = useState(0);
  const fini = lances >= 7;
  return (
    <div className="relative flex flex-col items-center gap-4 rounded-3xl bg-gradient-to-b from-[#fdf6e3] to-sable p-5 sm:flex-row">
      {fini && <Confettis />}
      <div className="relative h-40 w-40 shrink-0">
        <div className="absolute bottom-0 left-1/2 h-32 w-8 -translate-x-1/2 rounded-t-lg bg-gradient-to-b from-[#9b8a6e] to-[#6f6048]" />
        <div className="absolute bottom-0 left-1/2 h-6 w-28 -translate-x-1/2 rounded-full bg-[#d8c7a3]" />
        {lances > 0 && !fini && (
          <span key={lances} className="points-volants absolute bottom-10 left-1/2 -translate-x-1/2 text-sm font-bold whitespace-nowrap text-emeraude">
            الله أكبر
          </span>
        )}
      </div>
      <div className="flex-1 space-y-3 text-center sm:text-left">
        <div className="flex justify-center gap-1.5 sm:justify-start">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className={`h-4 w-4 rounded-full transition ${i < lances ? "scale-75 bg-encre/20" : "bg-[#8d7b5e]"}`} />
          ))}
        </div>
        <p className="text-sm text-encre-douce">{fini ? t.jeuxJamaratFini : t.jeuxJamaratAide}</p>
        {!fini && (
          <button
            type="button"
            className="bouton bouton-principal"
            onClick={() => {
              const n = lances + 1;
              setLances(n);
              if (n === 7) onFini?.();
            }}
          >
            {t.jeuxLancer} ({lances + 1}/7)
          </button>
        )}
      </div>
    </div>
  );
}
