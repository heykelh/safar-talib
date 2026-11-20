"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import index from "@/data/coran.json";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { aujourdhui, useLecture } from "@/lib/progression";

interface Verset {
  v: number;
  ar: string;
  fr: string;
  en: string;
}
interface Passage {
  cle: string;
  sourate: number;
  versets: Verset[];
}

const SECTIONS = index.sections as [number, number, number][];
const SOURATES = index.sourates;

// Les sourates déjà chargées restent en mémoire pendant la visite
const cache = new Map<number, Promise<Verset[]>>();
function chargerSourate(n: number): Promise<Verset[]> {
  if (!cache.has(n)) {
    cache.set(
      n,
      fetch(`/coran/sourates/${n}.json`)
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.json() as Promise<{ versets: Verset[] }>;
        })
        .then((d) => d.versets)
        .catch((e) => {
          cache.delete(n);
          throw e;
        }),
    );
  }
  return cache.get(n)!;
}

const chiffresArabes = (n: number) => n.toLocaleString("ar-EG");

function sectionDuJour(): number {
  let h = 0;
  for (const c of aujourdhui()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % SECTIONS.length;
}

interface Props {
  langue: Langue;
  mode: "jour" | "sourate";
  sourate?: number;
}

export function LecteurCoran({ langue, mode, sourate }: Props) {
  const t = textes(langue);
  const [passages, setPassages] = useState<Passage[]>([]);
  const [section, setSection] = useState<number | null>(null);
  const [etat, setEtat] = useState<"chargement" | "pret" | "erreur">("chargement");
  const [traduction, setTraduction] = useState(true);
  const [taille, setTaille] = useState(2);
  const { lecture, marquerLus } = useLecture();
  const fin = useRef<HTMLDivElement>(null);

  const chargerSection = useCallback(async (i: number): Promise<Passage> => {
    const [s, debut, finV] = SECTIONS[i]!;
    const tous = await chargerSourate(s);
    return { cle: `section-${i}`, sourate: s, versets: tous.filter((v) => v.v >= debut && v.v <= finV) };
  }, []);

  // Premier affichage : la section du jour, ou toute la sourate demandée
  useEffect(() => {
    let annule = false;
    setEtat("chargement");
    const tache =
      mode === "sourate" && sourate
        ? chargerSourate(sourate).then((versets) => [{ cle: `sourate-${sourate}`, sourate, versets }])
        : (() => {
            const i = sectionDuJour();
            setSection(i);
            return chargerSection(i).then((p) => [p]);
          })();
    tache
      .then((p) => {
        if (!annule) {
          setPassages(p);
          setEtat("pret");
        }
      })
      .catch(() => !annule && setEtat("erreur"));
    return () => {
      annule = true;
    };
  }, [mode, sourate, chargerSection]);

  // Un passage resté affiché quelques secondes compte comme lu (encouragement discret)
  useEffect(() => {
    if (etat !== "pret" || passages.length === 0) return;
    const dernier = passages[passages.length - 1]!;
    const id = window.setTimeout(() => marquerLus(dernier.versets.map((v) => `${dernier.sourate}:${v.v}`)), 8000);
    return () => window.clearTimeout(id);
  }, [passages, etat, marquerLus]);

  async function lireSuite() {
    if (section === null) return;
    const suivante = (section + 1) % SECTIONS.length;
    setEtat("chargement");
    try {
      const p = await chargerSection(suivante);
      setPassages((ps) => [...ps, p]);
      setSection(suivante);
      setEtat("pret");
      window.setTimeout(() => fin.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    } catch {
      setEtat("erreur");
    }
  }

  async function autrePassage() {
    let i = Math.floor(Math.random() * SECTIONS.length);
    if (i === section) i = (i + 7) % SECTIONS.length;
    setEtat("chargement");
    try {
      const p = await chargerSection(i);
      setPassages([p]);
      setSection(i);
      setEtat("pret");
    } catch {
      setEtat("erreur");
    }
  }

  const tailles = ["1.45rem", "1.7rem", "2rem", "2.4rem", "2.8rem"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="bouton bouton-doux px-3 py-1.5 text-sm" onClick={() => setTraduction((v) => !v)}>
          {traduction ? t.masquerTraduction : t.afficherTraduction}
        </button>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" aria-label={t.tailleMoins} className="bouton bouton-doux h-9 w-9 p-0 text-sm" onClick={() => setTaille((v) => Math.max(0, v - 1))}>
            A−
          </button>
          <button type="button" aria-label={t.taillePlus} className="bouton bouton-doux h-9 w-9 p-0 text-base" onClick={() => setTaille((v) => Math.min(tailles.length - 1, v + 1))}>
            A+
          </button>
        </div>
      </div>

      {passages.map((p, n) => {
        const info = SOURATES[p.sourate - 1]!;
        const premier = p.versets[0]?.v ?? 1;
        const dernier = p.versets[p.versets.length - 1]?.v ?? 1;
        const basmala = premier === 1 && p.sourate !== 1 && p.sourate !== 9;
        return (
          <article key={`${p.cle}-${n}`} ref={n === passages.length - 1 ? fin : undefined} className="feuille-entree overflow-hidden rounded-3xl border border-or/25 bg-[#fffdf8] shadow-sm">
            <header className="motif flex flex-wrap items-center justify-between gap-2 border-b border-or/20 bg-sable/60 px-5 py-3">
              <div>
                <p className="font-pixel text-lg">
                  {t.sourate} {info.nom}
                  <span className="ml-2 text-sm font-normal text-encre-douce">
                    {langue === "en" && info.nomEn !== info.nom ? `(${info.nomEn}) ` : ""}
                    {p.sourate}:{premier}
                    {dernier !== premier ? `-${dernier}` : ""}
                  </span>
                </p>
              </div>
              <p lang="ar" dir="rtl" className="font-arabe text-xl text-emeraude">
                {info.nomAr}
              </p>
            </header>
            <div className="space-y-5 px-5 py-6">
              {basmala && (
                <p lang="ar" dir="rtl" className="texte-coran text-center text-emeraude" style={{ fontSize: tailles[taille] }}>
                  {index.basmala}
                </p>
              )}
              {p.versets.map((v) => (
                <div key={v.v} className="border-b border-sable-fonce/60 pb-4 last:border-0 last:pb-0">
                  <p lang="ar" dir="rtl" className="texte-coran text-right" style={{ fontSize: tailles[taille] }}>
                    {v.ar}{" "}
                    <span className="mx-1 inline-grid h-9 w-9 place-items-center rounded-full border-2 border-or/60 align-middle font-arabe text-base text-[#8a6412]">{chiffresArabes(v.v)}</span>
                  </p>
                  {traduction && (
                    <p className="mt-2 text-[0.98rem] leading-relaxed text-encre-douce">
                      <span className="mr-2 font-semibold text-emeraude">{v.v}.</span>
                      {langue === "fr" ? v.fr : v.en}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </article>
        );
      })}

      {etat === "chargement" && <p className="animate-pulse text-center text-encre-douce">{t.chargement}</p>}
      {etat === "erreur" && (
        <div className="rounded-2xl bg-corail/10 p-4 text-center">
          <p>{t.erreurChargement}</p>
          <button type="button" className="bouton bouton-doux mt-2" onClick={() => window.location.reload()}>
            {t.reessayer}
          </button>
        </div>
      )}

      {mode === "jour" && etat !== "chargement" && (
        <div className="flex flex-wrap gap-3">
          <button type="button" className="bouton bouton-principal" onClick={lireSuite}>
            {t.lireSuite} ↓
          </button>
          <button type="button" className="bouton bouton-doux" onClick={autrePassage}>
            ↻ {t.autrePassage}
          </button>
          <Link href={chemin(langue, "/coran/")} className="bouton bouton-doux">
            {t.toutLeCoran} →
          </Link>
        </div>
      )}

      {mode === "sourate" && sourate && sourate < 114 && etat === "pret" && (
        <Link href={chemin(langue, `/coran/${sourate + 1}/`)} className="bouton bouton-principal">
          {t.sourateSuivante} : {SOURATES[sourate]!.nom} →
        </Link>
      )}

      <div className="space-y-1 text-xs text-encre-douce">
        {lecture.versets.length > 0 && <p className="font-semibold text-emeraude">✦ {t.versetsLus(lecture.versets.length)}</p>}
        <p>
          {t.sourceCoran}. {t.traductionDuSens}.
        </p>
        {mode === "jour" && <p>{t.coranHasard}</p>}
      </div>
    </div>
  );
}
