"use client";

import { useMemo, useState } from "react";
import type { Etape } from "@/contenu/pelerinage";
import bibliotheque from "@/data/bibliotheque.json";
import themeHajj from "@/data/themes/hajj.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { trouverArabe } from "@/lib/arabe";
import { useActivite, useParcours } from "@/lib/progression";
import { Passage } from "../coran/Passage";
import { Confettis } from "../Confettis";
import { CarteHadith } from "../hadiths/CarteHadith";
import { JeuJamarat, JeuSai, JeuTawaf, OrdrePhrases } from "./Jeux";

const HADITHS = new Map(themeHajj.hadiths.map((h) => [h.ref, h]));

/** Les phrases de la talbiya, découpées dans le texte arabe du hadith (al-Bukhari 1549), sans rien réécrire. */
function talbiya(): { arabe: string[]; latin: string[] } | null {
  const h = HADITHS.get("bukhari:1549");
  if (!h) return null;
  const debut = trouverArabe(h.ar, "لبيك اللهم");
  const fin = trouverArabe(h.ar, "لا شريك لك", 0, true);
  if (!debut || !fin) return null;
  const arabe = h.ar
    .slice(debut[0], fin[1])
    .split("،")
    .map((m) => m.trim())
    .filter(Boolean);
  const m = h.fr.match(/«\s*([^»]+?)\s*»/);
  const latin = m ? m[1]!.split(/,\s*/) : [];
  return { arabe, latin: latin.length === arabe.length ? latin : [] };
}

function JeuEtape({ langue, etape, onReussi }: { langue: Langue; etape: Etape; onReussi: () => void }) {
  const t = textes(langue);
  const tl = useMemo(talbiya, []);
  if (etape.jeu === "tawaf") return <JeuTawaf langue={langue} onFini={onReussi} />;
  if (etape.jeu === "sai") return <JeuSai langue={langue} onFini={onReussi} />;
  if (etape.jeu === "jamarat") return <JeuJamarat langue={langue} onFini={onReussi} />;
  if (etape.jeu === "talbiya" && tl)
    return (
      <div className="space-y-2">
        <p className="text-sm font-semibold">{t.jeuxTalbiya}</p>
        <OrdrePhrases langue={langue} morceaux={tl.arabe} aides={tl.latin.length ? tl.latin : undefined} onReussi={onReussi} graine={etape.id.length} />
      </div>
    );
  return null;
}

export function Parcours({ langue, etapes, prefixe }: { langue: Langue; etapes: Etape[]; prefixe: string }) {
  const t = textes(langue);
  const { etapes: franchies, franchir, recommencer } = useParcours();
  const { noter } = useActivite();
  const [ouverte, setOuverte] = useState<string | null>(etapes[0]?.id ?? null);
  const [fete, setFete] = useState<string | null>(null);
  const faites = etapes.filter((e) => franchies.includes(e.id)).length;

  function valider(e: Etape) {
    franchir(e.id);
    noter("etape", e.id);
    setFete(e.id);
    const i = etapes.indexOf(e);
    window.setTimeout(() => setOuverte(etapes[i + 1]?.id ?? null), 900);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-encre/8">
          <div className="h-full rounded-full bg-gradient-to-r from-or to-emeraude transition-all duration-700" style={{ width: `${(faites / etapes.length) * 100}%` }} />
        </div>
        <span className="font-pixel text-lg text-emeraude">
          {faites}/{etapes.length}
        </span>
      </div>
      {faites === etapes.length && (
        <div className="relative overflow-hidden rounded-3xl bg-emeraude p-5 text-center text-white">
          <Confettis />
          <p className="font-pixel text-2xl">{t.parcoursFini}</p>
          <button type="button" className="mt-3 text-sm underline" onClick={() => recommencer(prefixe)}>
            {t.jeuxRecommencer}
          </button>
        </div>
      )}
      <ol className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[1.45rem] before:w-0.5 before:bg-or/30">
        {etapes.map((e, i) => {
          const faite = franchies.includes(e.id);
          const estOuverte = ouverte === e.id;
          return (
            <li key={e.id} className="relative">
              <button
                type="button"
                aria-expanded={estOuverte}
                onClick={() => setOuverte(estOuverte ? null : e.id)}
                className={`relative flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-left transition ${estOuverte ? "bg-white shadow-lg ring-1 ring-emeraude/20" : "hover:bg-white/70"}`}
              >
                <span className={`relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl shadow-sm transition ${faite ? "bg-emeraude" : "bg-white ring-2 ring-or/40"}`}>
                  {faite ? <span className="text-white">✓</span> : e.icone}
                </span>
                <span className="flex-1">
                  {e.quand && <span className="block text-xs font-bold tracking-wide text-[#8a6412] uppercase">{e.quand[langue]}</span>}
                  <span className="block font-bold leading-snug">
                    {i + 1}. {e.titre[langue]}
                  </span>
                </span>
                <span className={`text-encre-douce transition ${estOuverte ? "rotate-90" : ""}`}>›</span>
              </button>
              {estOuverte && (
                <div className="monte relative mt-2 ml-14 space-y-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-encre/5">
                  {fete === e.id && <Confettis nombre={20} />}
                  <p className="text-lg leading-relaxed">{e.resume[langue]}</p>
                  <ul className="space-y-2">
                    {e.points.map((p, k) => (
                      <li key={k} className="flex gap-2 text-encre-douce">
                        <span className="text-emeraude">•</span>
                        <span>{p[langue]}</span>
                      </li>
                    ))}
                  </ul>
                  {e.jeu && <JeuEtape langue={langue} etape={e} onReussi={() => noter("etape", `${e.id}:jeu`)} />}
                  {e.versets?.map((v) => (
                    <Passage key={`${v.s}:${v.d}`} langue={langue} sourate={v.s} debut={v.d} fin={v.f} />
                  ))}
                  {e.hadiths?.map((ref) => {
                    const h = HADITHS.get(ref);
                    if (!h) return null;
                    const livre = bibliotheque.livres.find((l) => l.id === h.livre)!;
                    return (
                      <CarteHadith
                        key={ref}
                        langue={langue}
                        titre={h.sujet[langue]}
                        hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }}
                        reference={`${livre.nom[langue]} ${h.numero}`}
                        traducteurConnu={langue === "en" && !!(livre.traducteurs as Record<string, string>).eng}
                      />
                    );
                  })}
                  <p className="text-xs text-encre-douce">⚠️ {t.contenuNonRelu}</p>
                  {!faite ? (
                    <button type="button" className="bouton bouton-principal" onClick={() => valider(e)}>
                      ✓ {t.parcoursCompris}
                    </button>
                  ) : (
                    <p className="font-semibold text-emeraude">✓ {t.parcoursFranchie}</p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
