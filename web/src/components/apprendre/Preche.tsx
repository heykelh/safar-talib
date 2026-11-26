"use client";

import { useMemo, useState } from "react";
import { PRECHES, type Preche } from "@/contenu/preches";
import bibliotheque from "@/data/bibliotheque.json";
import index from "@/data/coran.json";
import themeKhutba from "@/data/themes/khutba.json";
import themePreches from "@/data/themes/preches.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { trouverArabe } from "@/lib/arabe";
import { useActivite } from "@/lib/progression";
import { hasardDepuis } from "@/lib/quete/generateurs";
import { desordre } from "@/lib/quete/moteur";
import { Passage } from "../coran/Passage";
import { Confettis } from "../Confettis";
import { CarteHadith } from "../hadiths/CarteHadith";
import { OrdrePhrases } from "./Jeux";

const HADITHS = new Map([...themePreches.hadiths, ...themeKhutba.hadiths].map((h) => [h.ref, h]));
const livreDe = (id: string) => bibliotheque.livres.find((l) => l.id === id)!;

// Ouverture du « sermon du besoin », découpée dans le texte arabe de Sunan an-Nasa'i 1404, sans rien réécrire.
const DEBUTS = ["الحمد لله نستعينه", "ونعوذ بالله", "من يهده", "ومن يضلل", "وأشهد أن لا", "وأشهد أن محمدا"];
export function ouvertureKhutba(ar: string): string[] | null {
  const debut = trouverArabe(ar, DEBUTS[0]!);
  const fin = trouverArabe(ar, "عبده ورسوله");
  if (!debut || !fin) return null;
  const positions: number[] = [];
  for (const d of DEBUTS) {
    const p = trouverArabe(ar, d, positions.at(-1) ?? debut[0]);
    if (!p || p[0] > fin[0]) return null;
    positions.push(p[0]);
  }
  return positions.map((p, i) => ar.slice(p, positions[i + 1] ?? fin[1]).trim());
}

/** « Joue l'imam » : remettre dans l'ordre l'ouverture du sermon, puis découvrir les trois versets qu'elle introduit. */
export function JeuImam({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const h = HADITHS.get("nasai:1404")!;
  const morceaux = useMemo(() => ouvertureKhutba(h.ar), [h.ar]);
  const { noter } = useActivite();
  const [reussi, setReussi] = useState(false);
  if (!morceaux) return null;
  return (
    <div className="space-y-5">
      <ol className="grid gap-3 sm:grid-cols-3">
        {[t.imamEtape1, t.imamEtape2, t.imamEtape3].map((e, i) => (
          <li key={i} className={`rounded-2xl p-4 text-sm ${i === 0 || reussi ? "bg-emeraude/10 text-emeraude" : "bg-encre/5 text-encre-douce"}`}>
            <span className="font-pixel text-xl">{i + 1}</span> {e}
          </li>
        ))}
      </ol>
      <OrdrePhrases
        langue={langue}
        morceaux={morceaux}
        graine={1404}
        onReussi={() => {
          setReussi(true);
          noter("preche", "ouverture-khutba");
        }}
      />
      {reussi && (
        <div className="monte space-y-4">
          <p className="font-semibold">{t.imamVersets}</p>
          <Passage langue={langue} sourate={3} debut={102} fin={102} />
          <Passage langue={langue} sourate={4} debut={1} fin={1} />
          <Passage langue={langue} sourate={33} debut={70} fin={71} />
        </div>
      )}
      <details className="rounded-2xl bg-white p-4 ring-1 ring-encre/5">
        <summary className="cursor-pointer font-semibold">{t.imamSource}</summary>
        <div className="mt-3">
          <CarteHadith langue={langue} titre={h.sujet[langue]} hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }} reference={`${livreDe(h.livre).nom[langue]} ${h.numero}`} traducteurConnu={false} />
        </div>
      </details>
    </div>
  );
}

// ---------- Retenir un prêche ----------

interface QuestionPreche {
  enonce: string;
  choix: string[];
  bonne: number;
}

function nomPassage(s: number, d: number, f: number) {
  return `${index.sourates[s - 1]!.nom} ${s}:${d}${f !== d ? `-${f}` : ""}`;
}

function questions(p: Preche, langue: Langue): QuestionPreche[] {
  const t = textes(langue);
  const h = hasardDepuis(p.id.length * 97);
  const res: QuestionPreche[] = [];
  const versets = p.blocs.filter((b) => b.type === "verset");
  const autresVersets = PRECHES.filter((x) => x.id !== p.id).flatMap((x) => x.blocs.filter((b) => b.type === "verset"));
  for (const v of versets) {
    if (v.type !== "verset") continue;
    const bon = nomPassage(v.s, v.d, v.f);
    const leurres = [...autresVersets.map((x) => (x.type === "verset" ? nomPassage(x.s, x.d, x.f) : "")), nomPassage(3, 102, 102), nomPassage(112, 1, 4)].filter((x) => x && x !== bon);
    const choix = desordre([bon, ...[...new Set(leurres)].slice(0, 3)], h);
    res.push({ enonce: t.prechQVerset, choix, bonne: choix.indexOf(bon) });
  }
  const hadiths = p.blocs.filter((b) => b.type === "hadith");
  const tousSujets = [...HADITHS.values()].map((x) => x.sujet[langue]);
  for (const b of hadiths.slice(0, 1)) {
    if (b.type !== "hadith") continue;
    const bon = HADITHS.get(b.ref)!.sujet[langue];
    const autres = [...new Set(tousSujets.filter((s) => s !== bon && !hadiths.some((x) => x.type === "hadith" && HADITHS.get(x.ref)!.sujet[langue] === s)))];
    const choix = desordre([bon, ...desordre(autres, h).slice(0, 3)], h);
    res.push({ enonce: t.prechQHadith, choix, bonne: choix.indexOf(bon) });
  }
  const conseil = p.blocs.findLast((b) => b.type === "texte");
  if (conseil && conseil.type === "texte") {
    const bon = conseil.texte[langue];
    const autres = PRECHES.filter((x) => x.id !== p.id).map((x) => {
      const c = x.blocs.findLast((b) => b.type === "texte");
      return c && c.type === "texte" ? c.texte[langue] : "";
    });
    const choix = desordre([bon, ...autres.filter(Boolean)], h);
    res.push({ enonce: t.prechQConseil, choix, bonne: choix.indexOf(bon) });
  }
  return res;
}

export function RetenirPreche({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [choisi, setChoisi] = useState<Preche | null>(null);
  const [phase, setPhase] = useState<"lecture" | "ordre" | "quiz" | "fin">("lecture");
  const [q, setQ] = useState(0);
  const [reponse, setReponse] = useState<number | null>(null);
  const [bonnes, setBonnes] = useState(0);
  const { noter, fait } = useActivite();
  const qs = useMemo(() => (choisi ? questions(choisi, langue) : []), [choisi, langue]);

  if (!choisi)
    return (
      <div className="grid gap-3 sm:grid-cols-3">
        {PRECHES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setChoisi(p);
              setPhase("lecture");
              setQ(0);
              setBonnes(0);
              setReponse(null);
            }}
            className="carte-ui carte-survol p-5 text-left"
          >
            <span className="text-4xl">{p.icone}</span>
            <p className="mt-2 font-bold">{p.titre[langue]}</p>
            <p className="mt-1 text-sm text-encre-douce">{fait("preche", p.id) ? `✓ ${t.prechRetenu}` : t.prechAEcouter}</p>
          </button>
        ))}
      </div>
    );

  const titres = choisi.blocs.map((b) => b.titre[langue]);

  return (
    <div className="space-y-4">
      <button type="button" className="text-sm font-semibold text-encre-douce hover:text-emeraude" onClick={() => setChoisi(null)}>
        ← {t.prechAutres}
      </button>
      <h3 className="text-2xl">
        {choisi.icone} {choisi.titre[langue]}
      </h3>

      {phase === "lecture" && (
        <div className="space-y-4">
          <p className="rounded-2xl bg-or/10 p-3 text-sm text-[#6e4f0d]">🧠 {t.prechConsigne}</p>
          {choisi.blocs.map((b, i) => (
            <div key={i} className="monte space-y-2" style={{ animationDelay: `${i * 80}ms` }}>
              <p className="text-xs font-bold tracking-wide text-[#8a6412] uppercase">
                {i + 1}. {b.titre[langue]}
              </p>
              {b.type === "texte" && <p className="rounded-2xl bg-white p-4 text-lg leading-relaxed ring-1 ring-encre/5">{b.texte[langue]}</p>}
              {b.type === "verset" && <Passage langue={langue} sourate={b.s} debut={b.d} fin={b.f} />}
              {b.type === "hadith" &&
                (() => {
                  const h = HADITHS.get(b.ref)!;
                  return <CarteHadith langue={langue} titre={h.sujet[langue]} hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }} reference={`${livreDe(h.livre).nom[langue]} ${h.numero}`} traducteurConnu={langue === "en" && !!(livreDe(h.livre).traducteurs as Record<string, string>).eng} />;
                })()}
            </div>
          ))}
          <p className="text-xs text-encre-douce">⚠️ {t.prechLiaisons}</p>
          <button type="button" className="bouton bouton-or" onClick={() => setPhase("ordre")}>
            🧠 {t.prechTester} →
          </button>
        </div>
      )}

      {phase === "ordre" && (
        <div className="space-y-3">
          <p className="font-semibold">{t.prechQOrdre}</p>
          <OrdreTitres titres={titres} onFini={(ok) => {
            if (ok) setBonnes((b) => b + 1);
            setPhase("quiz");
          }} langue={langue} />
        </div>
      )}

      {phase === "quiz" && qs[q] && (
        <div key={q} className="monte space-y-3">
          <p className="text-sm text-encre-douce">{t.question(q + 2, qs.length + 1)}</p>
          <p className="text-lg font-bold">{qs[q]!.enonce}</p>
          <div className="grid gap-2">
            {qs[q]!.choix.map((c, i) => (
              <button
                key={i}
                type="button"
                disabled={reponse !== null}
                onClick={() => {
                  setReponse(i);
                  if (i === qs[q]!.bonne) setBonnes((b) => b + 1);
                }}
                className={`rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${reponse === null ? "border-encre/10 bg-white hover:border-emeraude/50" : i === qs[q]!.bonne ? "border-emeraude bg-emeraude text-white" : i === reponse ? "border-corail bg-corail/90 text-white" : "border-encre/5 opacity-50"}`}
              >
                {c}
              </button>
            ))}
          </div>
          {reponse !== null && (
            <button
              type="button"
              className="bouton bouton-principal"
              onClick={() => {
                setReponse(null);
                if (q + 1 < qs.length) setQ(q + 1);
                else {
                  setPhase("fin");
                  noter("preche", choisi.id);
                }
              }}
            >
              {t.jeuContinuer} →
            </button>
          )}
        </div>
      )}

      {phase === "fin" && (
        <div className="relative overflow-hidden rounded-3xl bg-emeraude p-6 text-center text-white">
          {bonnes >= qs.length && <Confettis />}
          <p className="font-pixel text-3xl">
            {bonnes}/{qs.length + 1}
          </p>
          <p className="mt-2">{bonnes >= qs.length ? t.prechBravo : t.prechEncore}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              className="bouton bouton-or"
              onClick={() => {
                setPhase("lecture");
                setQ(0);
                setBonnes(0);
              }}
            >
              {t.prechRelire}
            </button>
            <button type="button" className="bouton bg-white/15 text-white" onClick={() => setChoisi(null)}>
              {t.prechAutres}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function OrdreTitres({ titres, onFini, langue }: { titres: string[]; onFini: (ok: boolean) => void; langue: Langue }) {
  const t = textes(langue);
  const melange = useMemo(() => desordre(titres.map((_, i) => i), hasardDepuis(titres.length * 13)), [titres]);
  const [place, setPlace] = useState<number[]>([]);
  const [verifie, setVerifie] = useState<boolean | null>(null);
  return (
    <div className="space-y-3">
      <ol className="min-h-14 space-y-2 rounded-2xl border-2 border-dashed border-emeraude/30 bg-emeraude/5 p-3">
        {place.map((p, i) => (
          <li key={p} className={`pop rounded-xl px-3 py-2 font-semibold ${verifie === null ? "bg-white" : p === i ? "bg-emeraude text-white" : "bg-corail/90 text-white"}`}>
            {i + 1}. {titres[p]}
          </li>
        ))}
      </ol>
      {verifie === null && (
        <div className="flex flex-wrap gap-2">
          {melange
            .filter((m) => !place.includes(m))
            .map((m) => (
              <button key={m} type="button" onClick={() => setPlace((x) => [...x, m])} className="rounded-xl border-2 border-encre/10 bg-white px-4 py-2 font-semibold hover:border-emeraude/50">
                {titres[m]}
              </button>
            ))}
        </div>
      )}
      {verifie === null ? (
        <div className="flex gap-2">
          <button type="button" className="bouton bouton-principal" disabled={place.length !== titres.length} onClick={() => setVerifie(place.every((p, i) => p === i))}>
            {t.jeuValider}
          </button>
          <button type="button" className="bouton bouton-doux" onClick={() => setPlace([])}>
            ↺
          </button>
        </div>
      ) : (
        <button type="button" className="bouton bouton-principal" onClick={() => onFini(!!verifie)}>
          {verifie ? `✓ ${t.jeuxBravo}` : t.jeuxPresque} · {t.jeuContinuer} →
        </button>
      )}
    </div>
  );
}
