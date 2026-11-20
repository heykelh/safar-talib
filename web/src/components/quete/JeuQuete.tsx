"use client";

import { useEffect, useRef, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { useQuete } from "@/lib/progression";
import { donneesQuete } from "@/lib/quete/donnees";
import { avancement, BADGES, BONUS_PARFAIT, COMBO_MAX, nouvelleGraine, points, tirerManche, titre, type BilanManche, type Choix, type EtatQuete, type Reponse } from "@/lib/quete/moteur";
import { CATEGORIES, type Question } from "@/lib/quete/types";
import { Exercice } from "./Exercice";
import { ICONES_BADGES, STYLE_CATEGORIE } from "./styles";

type Ecran = { nom: "accueil" } | { nom: "manche"; choix: Choix; questions: Question[] } | { nom: "bilan"; choix: Choix; bilan: BilanManche; total: number };

/** Compteur qui défile jusqu'à sa valeur (pour les points gagnés). */
function useCompteur(cible: number, duree = 900): number {
  const [valeur, setValeur] = useState(0);
  useEffect(() => {
    let debut: number | null = null;
    let image = 0;
    const pas = (t: number) => {
      debut ??= t;
      const p = Math.min(1, (t - debut) / duree);
      setValeur(Math.round(cible * (1 - (1 - p) ** 3)));
      if (p < 1) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(image);
  }, [cible, duree]);
  return valeur;
}

function Confettis({ nombre = 36 }: { nombre?: number }) {
  const couleurs = ["#f2d489", "#14b8a6", "#e2725b", "#c9962b", "#ffffff", "#0f766e"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: nombre }, (_, i) => {
        const angle = (i / nombre) * Math.PI * 2 + (i % 3) * 0.3;
        const distance = 140 + (i % 5) * 45;
        return (
          <span
            key={i}
            className="confetti"
            style={{
              background: couleurs[i % couleurs.length],
              ["--dx" as string]: `${Math.cos(angle) * distance}px`,
              ["--dy" as string]: `${Math.sin(angle) * distance * 0.8 + 60}px`,
              ["--r" as string]: `${(i % 2 ? 1 : -1) * (200 + i * 17)}deg`,
              animationDelay: `${(i % 6) * 30}ms`,
            }}
          />
        );
      })}
    </div>
  );
}

function AnneauNiveau({ etat, taille = 132 }: { etat: EtatQuete; taille?: number }) {
  const { niveau, ratio } = avancement(etat.score);
  const r = 52;
  const tour = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: taille, height: taille }}>
      <svg viewBox="0 0 120 120" className="anneau-niveau h-full w-full -rotate-90" aria-hidden>
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="9" />
        <circle cx="60" cy="60" r={r} fill="none" stroke="url(#degrade-anneau)" strokeWidth="9" strokeLinecap="round" strokeDasharray={tour} strokeDashoffset={tour * (1 - ratio)} />
        <defs>
          <linearGradient id="degrade-anneau" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f7e3a8" />
            <stop offset="100%" stopColor="#c9962b" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-pixel text-4xl leading-none text-or-clair">{niveau}</p>
          <p className="text-[0.65rem] tracking-widest text-white/60 uppercase">lvl</p>
        </div>
      </div>
    </div>
  );
}

function FenetreConfirmation({ langue, onConfirmer, onAnnuler }: { langue: Langue; onConfirmer: () => void; onAnnuler: () => void }) {
  const t = textes(langue);
  useEffect(() => {
    const echap = (e: KeyboardEvent) => e.key === "Escape" && onAnnuler();
    window.addEventListener("keydown", echap);
    return () => window.removeEventListener("keydown", echap);
  }, [onAnnuler]);
  return (
    <div className="fondu fixed inset-0 z-50 grid place-items-center bg-nuit/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="titre-remise" onClick={onAnnuler}>
      <div className="monte carte-ui max-w-md bg-white p-6" onClick={(e) => e.stopPropagation()}>
        <p className="text-4xl" aria-hidden>
          🧭
        </p>
        <h2 id="titre-remise" className="mt-2 text-2xl">
          {t.jeuRecommencerTitre}
        </h2>
        <p className="mt-2 text-encre-douce">{t.jeuRecommencerTexte}</p>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button type="button" autoFocus className="bouton bouton-doux" onClick={onAnnuler}>
            {t.jeuAnnuler}
          </button>
          <button type="button" className="bouton bg-corail text-white hover:bg-[#c95c46]" onClick={onConfirmer}>
            {t.jeuConfirmer}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Écran d'accueil de la Quête ----------

function Accueil({ langue, etat, onJouer, onRecommencer }: { langue: Langue; etat: EtatQuete; onJouer: (c: Choix) => void; onRecommencer: () => void }) {
  const t = textes(langue);
  const { niveau, fin } = avancement(etat.score);
  const [confirmer, setConfirmer] = useState(false);
  const reussite = etat.total ? Math.round((etat.bonnes / etat.total) * 100) : 0;
  const stats = [
    { l: t.jeuScore, v: etat.score.toLocaleString(langue) },
    { l: t.jeuReussite, v: langue === "fr" ? `${reussite} %` : `${reussite}%` },
    { l: t.jeuMeilleureSerie, v: String(etat.meilleurCombo) },
    { l: t.jeuManches, v: String(etat.manches) },
  ];

  return (
    <div className="space-y-8">
      {/* Profil */}
      <section className="ciel-etoile monte relative overflow-hidden rounded-[2rem] p-6 text-white shadow-2xl sm:p-8">
        <div className="pointer-events-none absolute -top-20 -right-10 h-64 w-64 rounded-full bg-or/20 blur-3xl" />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:items-center">
          <AnneauNiveau etat={etat} />
          <div className="flex-1 text-center sm:text-left">
            <p className="text-sm font-semibold tracking-wider text-or-clair uppercase">{t.jeuNiveau(niveau)}</p>
            <p className="mt-1 font-pixel text-3xl sm:text-4xl">{titre(niveau, langue)}</p>
            <p className="mt-1 text-sm text-white/70">{etat.manches === 0 ? t.jeuPremiere : t.jeuAvantNiveau(fin - etat.score)}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.l} className="rounded-2xl bg-white/8 px-3 py-2 ring-1 ring-white/10">
                  <dt className="text-[0.7rem] text-white/60">{s.l}</dt>
                  <dd className="font-pixel text-xl text-white">{s.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <button type="button" onClick={() => onJouer("melange")} className="bouton bouton-or lueur-or relative mt-7 w-full py-4 text-lg sm:w-auto sm:px-10">
          ✨ {t.jeuMelange}
          <span className="hidden text-sm font-normal opacity-80 sm:inline">· {t.jeuMelangeAide}</span>
        </button>
      </section>

      {/* Thèmes */}
      <section>
        <h2 className="text-2xl">{t.jeuThemes}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const s = etat.parCategorie[c];
            const pct = s.total ? Math.round((s.bonnes / s.total) * 100) : 0;
            const style = STYLE_CATEGORIE[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => onJouer(c)}
                className="monte carte-ui carte-survol group overflow-hidden text-left"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className={`relative flex items-center gap-3 bg-gradient-to-br ${style.degrade} px-5 py-4 text-white`}>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-2xl transition group-hover:scale-110 group-hover:rotate-6">{style.emoji}</span>
                  <span className="font-pixel text-xl leading-tight">{t.jeuCategories[c]?.nom}</span>
                </div>
                <div className="px-5 py-4">
                  <p className="text-sm text-encre-douce">{t.jeuCategories[c]?.aide}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-encre/8">
                      <div className={`h-full rounded-full bg-gradient-to-r ${style.degrade} transition-all duration-700`} style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-encre-douce">{s.total ? `${s.bonnes}/${s.total}` : "0"}</span>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-emeraude">
                    {t.jeuJouer} <span className="transition group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Badges */}
      <section>
        <h2 className="text-2xl">
          🏅 {t.jeuBadges} <span className="text-base text-encre-douce">({etat.badges.length}/{BADGES.length})</span>
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BADGES.map((b) => {
            const obtenu = etat.badges.includes(b.id);
            return (
              <li key={b.id} className={`rounded-2xl p-4 text-center transition ${obtenu ? "carte-ui" : "border border-dashed border-encre/15 bg-encre/[0.02]"}`}>
                <span className={`mx-auto grid h-14 w-14 place-items-center rounded-full text-3xl ${obtenu ? "bg-gradient-to-br from-or-clair to-or shadow-md" : "bg-encre/5 grayscale opacity-40"}`}>{ICONES_BADGES[b.icone]}</span>
                <p className={`mt-2 text-sm font-bold ${obtenu ? "text-encre" : "text-encre-douce"}`}>{obtenu ? b.nom[langue] : t.jeuBadgeCache}</p>
                <p className="mt-0.5 text-xs text-encre-douce">{b.description[langue]}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Rappel et remise à zéro */}
      <section className="carte-ui space-y-3 p-6">
        <p className="font-semibold text-emeraude">🤲 {t.jeuRappel}</p>
        <p className="text-sm text-encre-douce">{t.jeuSources}</p>
        <button type="button" className="bouton bouton-doux text-[#b0472f]" onClick={() => setConfirmer(true)} disabled={etat.manches === 0 && etat.score === 0}>
          ↺ {t.jeuRecommencer}
        </button>
      </section>

      {confirmer && (
        <FenetreConfirmation
          langue={langue}
          onAnnuler={() => setConfirmer(false)}
          onConfirmer={() => {
            setConfirmer(false);
            onRecommencer();
          }}
        />
      )}
    </div>
  );
}

// ---------- Une manche ----------

function Manche({ langue, questions, onFin, onQuitter }: { langue: Langue; questions: Question[]; onFin: (r: Reponse[]) => void; onQuitter: (r: Reponse[]) => void }) {
  const t = textes(langue);
  const [index, setIndex] = useState(0);
  const [reponses, setReponses] = useState<Reponse[]>([]);
  const [combo, setCombo] = useState(0);
  const [gainManche, setGainManche] = useState(0);
  const [volant, setVolant] = useState<{ cle: number; texte: string; bon: boolean } | null>(null);
  const [eclat, setEclat] = useState(0);
  const q = questions[index];

  function repondre(correcte: boolean) {
    if (!q) return;
    const p = correcte ? points(q.difficulte, combo) : 0;
    setReponses((r) => [...r, { id: q.id, categorie: q.categorie, difficulte: q.difficulte, correcte }]);
    setCombo((c) => (correcte ? c + 1 : 0));
    setGainManche((g) => g + p);
    setVolant({ cle: Date.now(), texte: correcte ? `+${p}` : "0", bon: correcte });
    if (correcte) setEclat((e) => e + 1);
  }

  function suivant() {
    if (index + 1 >= questions.length) onFin(reponses);
    else {
      setIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!q) return null;
  return (
    <div className="mx-auto max-w-3xl">
      {/* Barre du haut */}
      <div className="sticky top-[68px] z-30 -mx-4 bg-ivoire/85 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => onQuitter(reponses)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-encre/5 text-encre-douce transition hover:bg-encre/10" aria-label={t.jeuTerminer} title={t.jeuTerminer}>
            ✕
          </button>
          <div className="flex flex-1 gap-1.5" aria-label={t.question(index + 1, questions.length)}>
            {questions.map((_, i) => {
              const r = reponses[i];
              return <span key={i} className={`h-2 flex-1 rounded-full transition-all duration-500 ${r ? (r.correcte ? "bg-emeraude" : "bg-corail") : i === index ? "bg-or" : "bg-encre/10"}`} />;
            })}
          </div>
          <div className="relative flex items-center gap-2">
            <span key={`c${combo}`} className={`pop pastille ${combo >= 2 ? "bg-gradient-to-r from-[#f59e0b] to-corail text-white" : "bg-encre/5 text-encre-douce"}`} title={t.jeuSerie(combo)}>
              🔥 {Math.min(combo, COMBO_MAX)}
              {combo > COMBO_MAX ? "+" : ""}
            </span>
            <span className="pastille bg-or/15 font-pixel text-base text-[#8a6412]">★ {gainManche}</span>
            {volant && (
              <span key={volant.cle} className={`points-volants pointer-events-none absolute -top-2 right-2 font-pixel text-2xl ${volant.bon ? "text-emeraude" : "text-corail"}`}>
                {volant.texte}
              </span>
            )}
          </div>
        </div>
        <p className="mt-1 text-xs text-encre-douce">{t.question(index + 1, questions.length)}</p>
      </div>

      <div key={q.id} className="monte carte-ui relative mt-4 overflow-hidden p-5 sm:p-8">
        {eclat > 0 && reponses.at(-1)?.correcte && reponses.length === index + 1 && <Confettis key={eclat} nombre={18} />}
        <Exercice langue={langue} question={q} onReponse={repondre} onSuivant={suivant} dernier={index + 1 >= questions.length} />
      </div>
      <p className="mt-4 hidden text-center text-xs text-encre-douce md:block">{t.jeuRaccourcis}</p>
    </div>
  );
}

// ---------- Bilan ----------

function Bilan({ langue, bilan, total, onContinuer, onAccueil }: { langue: Langue; bilan: BilanManche; total: number; onContinuer: () => void; onAccueil: () => void }) {
  const t = textes(langue);
  const gagnes = useCompteur(bilan.gagnes);
  const monte = bilan.niveauApres > bilan.niveauAvant;
  const fete = monte || bilan.parfaite || bilan.nouveauxBadges.length > 0;
  const message = t.jeuEncouragement[(bilan.etat.manches + bilan.bonnes) % t.jeuEncouragement.length];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="ciel-etoile monte relative overflow-hidden rounded-[2rem] p-8 text-center text-white shadow-2xl">
        {fete && <Confettis />}
        <p className="text-sm font-semibold tracking-wider text-or-clair uppercase">{t.jeuBilanTitre}</p>
        <p className="mt-3 font-pixel text-6xl text-or-clair">+{gagnes}</p>
        <p className="mt-1 text-white/70">{t.jeuScore}</p>
        <p className="mt-4 text-xl font-semibold">{t.jeuBilanBonnes(bilan.bonnes, total)}</p>
        <div className="mx-auto mt-3 flex max-w-xs justify-center gap-1.5">
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full ${i < bilan.bonnes ? "bg-emeraude-claire" : "bg-white/15"}`} />
          ))}
        </div>
        {bilan.meilleurComboManche >= 3 && <p className="mt-3 text-sm text-white/80">🔥 {t.jeuSerie(bilan.meilleurComboManche)}</p>}
        {bilan.parfaite && <p className="pop mt-3 font-semibold text-or-clair">⭐ {t.jeuParfait.replace("50", String(BONUS_PARFAIT))}</p>}
        <p className="mt-5 text-white/80 italic">{message}</p>
      </section>

      {monte && (
        <section className="monte carte-ui relative overflow-hidden p-6 text-center" style={{ animationDelay: "250ms" }}>
          <p className="text-4xl" aria-hidden>
            🐪
          </p>
          <p className="mt-1 font-pixel text-3xl text-emeraude">{t.jeuNiveauSup}</p>
          <p className="mt-1 text-lg">
            {t.jeuNiveau(bilan.niveauAvant)} → <span className="font-bold">{t.jeuNiveau(bilan.niveauApres)}</span>
          </p>
          <p className="mt-2 text-encre-douce">
            {t.jeuTonTitre} <span className="font-bold text-encre">{titre(bilan.niveauApres, langue)}</span>
          </p>
        </section>
      )}

      {bilan.nouveauxBadges.length > 0 && (
        <section className="monte carte-ui p-6" style={{ animationDelay: "400ms" }}>
          <h2 className="text-xl">🏅 {t.jeuNouveauxBadges}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {bilan.nouveauxBadges.map((b, i) => (
              <li key={b.id} className="pop flex items-center gap-3 rounded-2xl bg-or/10 p-3" style={{ animationDelay: `${500 + i * 150}ms` }}>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-or-clair to-or text-2xl shadow">{ICONES_BADGES[b.icone]}</span>
                <span>
                  <span className="block font-bold">{b.nom[langue]}</span>
                  <span className="block text-sm text-encre-douce">{b.description[langue]}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button type="button" autoFocus className="bouton bouton-principal px-8 py-3.5 text-base" onClick={onContinuer}>
          {t.jeuContinuerQuete} →
        </button>
        <button type="button" className="bouton bouton-doux px-8 py-3.5 text-base" onClick={onAccueil}>
          {t.jeuChangerTheme}
        </button>
      </div>
    </div>
  );
}

// ---------- Le jeu ----------

export function JeuQuete({ langue }: { langue: Langue }) {
  const { etat, enregistrer, recommencer } = useQuete();
  const [ecran, setEcran] = useState<Ecran>({ nom: "accueil" });
  const haut = useRef<HTMLDivElement>(null);

  useEffect(() => {
    haut.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [ecran.nom]);

  function jouer(choix: Choix) {
    const questions = tirerManche({ choix, score: etat.score, recents: etat.recents, langue, graine: nouvelleGraine(), donnees: donneesQuete() });
    setEcran({ nom: "manche", choix, questions });
  }

  function finir(choix: Choix, reponses: Reponse[]) {
    if (reponses.length === 0) {
      setEcran({ nom: "accueil" });
      return;
    }
    setEcran({ nom: "bilan", choix, bilan: enregistrer(reponses), total: reponses.length });
  }

  return (
    <div ref={haut} className="scroll-mt-24">
      {ecran.nom === "accueil" && <Accueil langue={langue} etat={etat} onJouer={jouer} onRecommencer={recommencer} />}
      {ecran.nom === "manche" && <Manche key={ecran.questions[0]?.id} langue={langue} questions={ecran.questions} onFin={(r) => finir(ecran.choix, r)} onQuitter={(r) => finir(ecran.choix, r)} />}
      {ecran.nom === "bilan" && (
        <Bilan
          langue={langue}
          bilan={ecran.bilan}
          total={ecran.total}
          onContinuer={() => jouer(ecran.choix)}
          onAccueil={() => setEcran({ nom: "accueil" })}
        />
      )}
    </div>
  );
}
