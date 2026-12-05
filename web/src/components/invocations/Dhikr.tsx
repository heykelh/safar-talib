"use client";

import { useMemo, useState } from "react";
import adhkar from "@/data/themes/adhkar.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { aujourdhui, useActivite, useCompteurDhikr } from "@/lib/progression";
import { echantillon, hasardDepuis } from "@/lib/quete/generateurs";
import { desordre } from "@/lib/quete/moteur";
import { Confettis } from "../Confettis";
import type { HadithTheme } from "../hadiths/HadithsTheme";
import { INVOCATIONS } from "./Invocations";

const ADHKAR = adhkar.hadiths as HadithTheme[];
const AVEC_EXTRAIT = [...ADHKAR, ...INVOCATIONS].filter((h) => h.extrait && h.extrait.ar.split(/\s+/).length >= 3 && h.extrait.ar.split(/\s+/).length <= 40);
const vibrer = (ms: number | number[]) => typeof navigator !== "undefined" && "vibrate" in navigator && navigator.vibrate?.(ms);

// ---------- Compteur (tasbih) ----------

export function Compteur({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [choix, setChoix] = useState(ADHKAR[0]!);
  const [n, setN] = useState(0);
  const [cible, setCible] = useState(choix.repetitions ?? 33);
  const { compteurs, ajouter } = useCompteurDhikr();
  const { noter } = useActivite();
  const fini = n >= cible;
  const ratio = Math.min(1, n / cible);
  const r = 88;
  const tour = 2 * Math.PI * r;

  function taper() {
    const suivant = n + 1;
    setN(suivant);
    ajouter(choix.id!);
    if (suivant === cible) {
      vibrer([60, 40, 120]);
      noter("dhikr", `compteur:${choix.id}`);
    } else if (suivant % 33 === 0) vibrer(40);
    else vibrer(8);
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.1fr] md:items-start">
      <div className="space-y-2">
        {ADHKAR.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setChoix(d);
              setN(0);
              setCible(d.repetitions ?? 33);
            }}
            className={`w-full rounded-2xl px-4 py-3 text-left transition ${choix.id === d.id ? "bg-emeraude text-white shadow-lg" : "bg-white ring-1 ring-encre/5 hover:ring-emeraude/30"}`}
          >
            <span className="block text-sm font-bold">{d.sujet[langue]}</span>
            <span className={`block text-xs ${choix.id === d.id ? "text-white/80" : "text-encre-douce"}`}>
              {t.dhikrTotal(compteurs.total[d.id!] ?? 0)}
            </span>
          </button>
        ))}
        <p className="pt-2 text-xs text-encre-douce">{t.dhikrNoteNombre}</p>
      </div>

      <div className="relative flex flex-col items-center gap-4 rounded-[2rem] bg-white p-6 shadow-lg ring-1 ring-encre/5">
        {fini && <Confettis />}
        <p lang="ar" dir="rtl" className="text-center font-arabe text-2xl leading-loose text-encre">
          {choix.extrait?.ar}
        </p>
        <p className="text-center text-sm font-medium text-emeraude italic">{langue === "fr" ? choix.extrait?.fr : choix.extrait?.en}</p>
        <button type="button" onClick={taper} className="relative h-56 w-56 rounded-full select-none active:scale-95" style={{ touchAction: "manipulation" }} aria-label={t.dhikrTaper}>
          <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={r} fill="#f3eadb" stroke="#ece0c8" strokeWidth="10" />
            <circle cx="100" cy="100" r={r} fill="none" stroke={fini ? "#c9962b" : "#0f766e"} strokeWidth="10" strokeLinecap="round" strokeDasharray={tour} strokeDashoffset={tour * (1 - ratio)} style={{ transition: "stroke-dashoffset .25s" }} />
          </svg>
          <span className="relative grid h-full place-items-center">
            <span>
              <span key={n} className="pop block font-pixel text-6xl text-emeraude">
                {n}
              </span>
              <span className="block text-sm text-encre-douce">/ {cible}</span>
            </span>
          </span>
        </button>
        <p className="text-sm text-encre-douce">{fini ? `✓ ${t.dhikrFini}` : t.dhikrTaper}</p>
        <div className="flex flex-wrap justify-center gap-2">
          {[33, 100].map((c) => (
            <button key={c} type="button" onClick={() => setCible(c)} className={`rounded-full px-3 py-1 text-sm font-semibold ${cible === c ? "bg-or text-nuit" : "bg-encre/5"}`}>
              {c}
            </button>
          ))}
          <button type="button" onClick={() => setN(0)} className="rounded-full bg-encre/5 px-3 py-1 text-sm font-semibold">
            ↺ {t.jeuxRecommencer}
          </button>
        </div>
        <p className="text-xs text-encre-douce">{t.dhikrAujourdhui(compteurs.jour.date === aujourdhui() ? compteurs.jour.n : 0)}</p>
      </div>
    </div>
  );
}

// ---------- Mémoriser ----------

export function Memoriser({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [choix, setChoix] = useState<HadithTheme>(AVEC_EXTRAIT[0]!);
  const [mode, setMode] = useState<"lire" | "ordre" | "trou">("lire");
  const [essai, setEssai] = useState(0);
  const mots = useMemo(() => choix.extrait!.ar.split(/\s+/).filter(Boolean), [choix]);
  const motsLatin = useMemo(() => (langue === "fr" ? choix.extrait!.fr : choix.extrait!.en).split(/\s+/), [choix, langue]);
  const { noter } = useActivite();

  return (
    <div className="space-y-4">
      <select
        value={choix.id}
        onChange={(e) => {
          setChoix(AVEC_EXTRAIT.find((x) => x.id === e.target.value)!);
          setMode("lire");
        }}
        className="w-full rounded-2xl border border-encre/10 bg-white px-4 py-3 font-semibold"
      >
        {AVEC_EXTRAIT.map((x) => (
          <option key={x.id} value={x.id}>
            {x.sujet[langue]}
          </option>
        ))}
      </select>
      <div className="inline-flex rounded-2xl bg-encre/5 p-1">
        {(["lire", "ordre", "trou"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setEssai((x) => x + 1);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-bold transition ${mode === m ? "bg-white text-emeraude shadow" : "text-encre-douce"}`}
          >
            {t.memModes[m]}
          </button>
        ))}
      </div>
      {mode === "lire" && (
        <div className="space-y-3 rounded-3xl bg-white p-5 ring-1 ring-encre/5">
          <p lang="ar" dir="rtl" className="font-arabe text-[1.7rem] leading-[2.2]">
            {choix.extrait!.ar}
          </p>
          <p className="font-medium text-emeraude italic">{langue === "fr" ? choix.extrait!.fr : choix.extrait!.en}</p>
          <p className="text-sm text-encre-douce">💡 {t.memConseil}</p>
        </div>
      )}
      {mode === "ordre" && <OrdreMots key={`${choix.id}-${essai}`} langue={langue} mots={mots} onReussi={() => noter("dhikr", `ordre:${choix.id}`)} />}
      {mode === "trou" && <MotManquant key={`${choix.id}-${essai}`} langue={langue} mots={mots} latin={motsLatin} graine={essai} onReussi={() => noter("dhikr", `trou:${choix.id}`)} />}
    </div>
  );
}

function OrdreMots({ langue, mots, onReussi }: { langue: Langue; mots: string[]; onReussi: () => void }) {
  const t = textes(langue);
  // On découpe en morceaux de 2 à 3 mots pour que l'exercice reste jouable
  const morceaux = useMemo(() => {
    const taille = mots.length > 12 ? 3 : 2;
    const res: string[] = [];
    for (let i = 0; i < mots.length; i += taille) res.push(mots.slice(i, i + taille).join(" "));
    return res;
  }, [mots]);
  const melange = useMemo(() => desordre(morceaux.map((_, i) => i), hasardDepuis(morceaux.length * 31 + mots.length)), [morceaux, mots.length]);
  const [place, setPlace] = useState<number[]>([]);
  const [etat, setEtat] = useState<"jeu" | "bon" | "faux">("jeu");
  return (
    <div className={`relative space-y-3 ${etat === "faux" ? "secousse" : ""}`}>
      {etat === "bon" && <Confettis nombre={24} />}
      <div dir="rtl" className="flex min-h-20 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-emeraude/30 bg-emeraude/5 p-3">
        {place.map((p, i) => (
          <button
            key={p}
            type="button"
            disabled={etat === "bon"}
            onClick={() => {
              setPlace((x) => x.filter((y) => y !== p));
              setEtat("jeu");
            }}
            className={`pop rounded-xl px-3 py-1.5 font-arabe text-xl leading-loose shadow-sm ${etat === "bon" ? "bg-emeraude text-white" : etat === "faux" && p !== i ? "bg-corail/90 text-white" : "bg-white"}`}
          >
            {morceaux[p]}
          </button>
        ))}
      </div>
      {etat !== "bon" && (
        <div dir="rtl" className="flex flex-wrap gap-2">
          {melange
            .filter((m) => !place.includes(m))
            .map((m) => (
              <button key={m} type="button" onClick={() => setPlace((x) => [...x, m])} className="rounded-xl border-2 border-encre/10 bg-white px-3 py-1.5 font-arabe text-xl leading-loose transition hover:-translate-y-0.5 hover:border-emeraude/50 active:scale-95">
                {morceaux[m]}
              </button>
            ))}
        </div>
      )}
      {etat !== "bon" ? (
        <button
          type="button"
          className="bouton bouton-principal"
          disabled={place.length !== morceaux.length}
          onClick={() => {
            const ok = place.every((p, i) => p === i);
            setEtat(ok ? "bon" : "faux");
            if (ok) {
              onReussi();
              vibrer([40, 30, 80]);
            } else vibrer(80);
          }}
        >
          {t.jeuValider}
        </button>
      ) : (
        <p className="pop font-bold text-emeraude">✓ {t.memBravo}</p>
      )}
      {etat === "faux" && <p className="text-sm text-[#b0472f]">{t.jeuxPresque}</p>}
    </div>
  );
}

function MotManquant({ langue, mots, latin, graine, onReussi }: { langue: Langue; mots: string[]; latin: string[]; graine: number; onReussi: () => void }) {
  const t = textes(langue);
  const [indice, setIndice] = useState(0);
  const [score, setScore] = useState(0);
  const [reponse, setReponse] = useState<string | null>(null);
  const h = useMemo(() => hasardDepuis(graine * 7 + mots.length), [graine, mots.length]);
  const cibles = useMemo(() => echantillon(h, mots.map((_, i) => i).filter((i) => mots[i]!.length > 2), Math.min(3, mots.length)), [h, mots]);
  const tous = useMemo(() => [...new Set(AVEC_EXTRAIT.flatMap((x) => x.extrait!.ar.split(/\s+/)))], []);
  const cible = cibles[indice];
  const choix = useMemo(() => {
    if (cible === undefined) return [];
    const bon = mots[cible]!;
    const leurres = echantillon(hasardDepuis(cible * 13 + graine), tous.filter((w) => w !== bon && w.length > 2), 3);
    return desordre([bon, ...leurres], hasardDepuis(cible + 99));
  }, [cible, mots, tous, graine]);

  if (cible === undefined)
    return (
      <div className="relative overflow-hidden rounded-3xl bg-emeraude p-6 text-center text-white">
        {score === cibles.length && <Confettis />}
        <p className="font-pixel text-4xl">
          {score}/{cibles.length}
        </p>
        <p className="mt-1">{score === cibles.length ? t.memBravo : t.prechEncore}</p>
      </div>
    );

  return (
    <div className="space-y-4">
      <p className="text-sm text-encre-douce">{t.question(indice + 1, cibles.length)}</p>
      <p lang="ar" dir="rtl" className="rounded-3xl bg-white p-5 font-arabe text-[1.6rem] leading-[2.3] ring-1 ring-encre/5">
        {mots.map((m, i) => (
          <span key={i}>
            {i === cible ? (
              <span className={`mx-1 inline-block min-w-16 rounded-lg border-2 border-dashed px-2 text-center ${reponse === null ? "border-or text-or" : reponse === m ? "border-emeraude bg-emeraude/10 text-emeraude" : "border-corail bg-corail/10 text-[#b0472f]"}`}>
                {reponse === null ? "؟" : m}
              </span>
            ) : (
              m
            )}{" "}
          </span>
        ))}
      </p>
      {latin.length === mots.length && <p className="text-sm text-encre-douce italic">{latin.map((w, i) => (i === cible ? "…" : w)).join(" ")}</p>}
      <div dir="rtl" className="grid grid-cols-2 gap-2">
        {choix.map((c) => (
          <button
            key={c}
            type="button"
            disabled={reponse !== null}
            onClick={() => {
              setReponse(c);
              if (c === mots[cible]) {
                setScore((s) => s + 1);
                vibrer(20);
              } else vibrer(80);
            }}
            className={`rounded-2xl border-2 px-3 py-3 font-arabe text-xl transition ${reponse === null ? "border-encre/10 bg-white hover:border-emeraude/50" : c === mots[cible] ? "border-emeraude bg-emeraude text-white" : c === reponse ? "border-corail bg-corail/90 text-white" : "opacity-40"}`}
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
            if (indice + 1 >= cibles.length && score >= cibles.length) onReussi();
            setIndice(indice + 1);
          }}
        >
          {t.jeuContinuer} →
        </button>
      )}
    </div>
  );
}

// ---------- Quiz : que dit-on quand... ? ----------

// Entrées qui ne décrivent pas une situation de la vie : exclues du quiz « que dire quand… ».
const PAS_SITUATION = new Set(["dormir-sourates", "apres-priere", "sayyid-istighfar", "ayat-kursi"]);

export function QuizSituations({ langue }: { langue: Langue }) {
  const t = textes(langue);
  const [graine, setGraine] = useState(1);
  const questions = useMemo(() => {
    const h = hasardDepuis(graine * 101);
    const pool = INVOCATIONS.filter((x) => x.extrait && !PAS_SITUATION.has(x.id ?? "") && !x.id?.startsWith("matin-soir"));
    return echantillon(h, pool, 6).map((bon) => {
      const leurres = echantillon(h, pool.filter((x) => x.id !== bon.id && x.extrait!.ar !== bon.extrait!.ar), 3);
      const inverse = h() < 0.4;
      return { bon, choix: desordre([bon, ...leurres], h), inverse };
    });
  }, [graine]);
  const [i, setI] = useState(0);
  const [rep, setRep] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const { noter } = useActivite();
  const q = questions[i];

  if (!q)
    return (
      <div className="relative overflow-hidden rounded-3xl bg-emeraude p-6 text-center text-white">
        {score >= 5 && <Confettis />}
        <p className="font-pixel text-4xl">
          {score}/{questions.length}
        </p>
        <p className="mt-1">{score >= 5 ? t.memBravo : t.prechEncore}</p>
        <button
          type="button"
          className="bouton bouton-or mt-4"
          onClick={() => {
            setGraine((g) => g + 1);
            setI(0);
            setScore(0);
          }}
        >
          {t.jeuContinuerQuete} →
        </button>
      </div>
    );

  return (
    <div key={`${graine}-${i}`} className="monte space-y-3">
      <p className="text-sm text-encre-douce">{t.question(i + 1, questions.length)}</p>
      {q.inverse ? (
        <>
          <p className="font-bold">{t.quizQuandDit}</p>
          <p lang="ar" dir="rtl" className="rounded-2xl bg-white p-4 font-arabe text-2xl leading-loose ring-1 ring-encre/5">
            {q.bon.extrait!.ar}
          </p>
        </>
      ) : (
        <p className="text-lg font-bold">{t.quizQueDire(q.bon.sujet[langue])}</p>
      )}
      <div className="grid gap-2">
        {q.choix.map((c) => {
          const ok = c.id === q.bon.id;
          return (
            <button
              key={c.id}
              type="button"
              disabled={rep !== null}
              onClick={() => {
                setRep(c.id!);
                if (ok) {
                  setScore((s) => s + 1);
                  vibrer(20);
                } else vibrer(80);
              }}
              className={`rounded-2xl border-2 px-4 py-3 text-left transition ${rep === null ? "border-encre/10 bg-white hover:border-emeraude/50" : ok ? "border-emeraude bg-emeraude text-white" : rep === c.id ? "border-corail bg-corail/90 text-white" : "opacity-40"}`}
            >
              {q.inverse ? (
                <span className="font-semibold">{c.sujet[langue]}</span>
              ) : (
                <span className="text-sm font-medium italic">{langue === "fr" ? c.extrait!.fr : c.extrait!.en}</span>
              )}
            </button>
          );
        })}
      </div>
      {rep !== null && (
        <button
          type="button"
          className="bouton bouton-principal"
          onClick={() => {
            setRep(null);
            if (i + 1 >= questions.length && score >= 5) noter("dhikr", `quiz:${graine}`);
            setI(i + 1);
          }}
        >
          {t.jeuContinuer} →
        </button>
      )}
    </div>
  );
}
