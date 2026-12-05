"use client";

import { useMemo, useState } from "react";
import { type Fiche, FICHES_PLANTES, FICHES_SUNNA, HIJAMA, PRINCIPES, REGLES_PLANTES } from "@/contenu/medecine";
import bibliotheque from "@/data/bibliotheque.json";
import theme from "@/data/themes/medecine.json";
import type { Langue } from "@/i18n/langues";
import { useActivite } from "@/lib/progression";
import { Confettis } from "../Confettis";
import { CarteHadith } from "../hadiths/CarteHadith";
import type { HadithTheme } from "../hadiths/HadithsTheme";
import { HadithsTheme } from "../hadiths/HadithsTheme";

const HADITHS = theme.hadiths as HadithTheme[];
const livre = (id: string) => bibliotheque.livres.find((l) => l.id === id)!;

const TXT = {
  fr: {
    onglets: { principes: "Principes", sunna: "Remèdes de la sunna", plantes: "Herboristerie", hijama: "Hijama", quiz: "Quiz" },
    tradition: "Dans la tradition",
    science: "Ce que dit la science",
    precautions: "Précautions",
    sources: "Sources",
    hadith: "Lire le hadith",
    masquer: "Masquer le hadith",
    fichesLues: (n: number, t: number) => `${n}/${t} fiches lues`,
    hadithsTitre: "Les hadiths du thème",
    reglesTitre: "Les règles d'or de l'herboristerie",
    plantesIntro: "Ces plantes n'ont pas de texte prophétique précis : elles sont présentées parce que l'Agence européenne du médicament les a évaluées. L'herboristerie est permise tant qu'elle ne nuit pas.",
    hQuoi: "De quoi s'agit-il ?",
    hScience: "Ce que disent les études",
    hLoi: "Ce que dit la loi",
    hPasTuto: "Pourquoi pas de tutoriel",
    hSeance: "Comment se passe une séance sérieuse",
    hContre: "Quand ne pas en faire (liste non complète)",
    hChoisir: "Choisir un praticien",
    hApprendre: "Apprendre la hijama",
    hHadiths: "Les hadiths sur la hijama",
    quizIntro: "Teste ce que tu as retenu. Les réponses viennent des fiches de cette page.",
    suivante: "Question suivante",
    rejouer: "Rejouer",
    score: (s: number, t: number) => `Score : ${s}/${t}`,
    bravo: "Bien joué ! Garde toujours le réflexe de demander un avis médical.",
  },
  en: {
    onglets: { principes: "Principles", sunna: "Sunna remedies", plantes: "Herbalism", hijama: "Hijama", quiz: "Quiz" },
    tradition: "In the tradition",
    science: "What science says",
    precautions: "Precautions",
    sources: "Sources",
    hadith: "Read the hadith",
    masquer: "Hide the hadith",
    fichesLues: (n: number, t: number) => `${n}/${t} cards read`,
    hadithsTitre: "The hadiths on this theme",
    reglesTitre: "The golden rules of herbalism",
    plantesIntro: "These plants have no specific prophetic text: they are shown because the European Medicines Agency has assessed them. Herbalism is permitted as long as it does no harm.",
    hQuoi: "What is it?",
    hScience: "What studies say",
    hLoi: "What the law says",
    hPasTuto: "Why there is no tutorial",
    hSeance: "How a serious session goes",
    hContre: "When not to have it (not a complete list)",
    hChoisir: "Choosing a practitioner",
    hApprendre: "Learning hijama",
    hHadiths: "The hadiths on hijama",
    quizIntro: "Test what you remember. The answers come from the cards on this page.",
    suivante: "Next question",
    rejouer: "Play again",
    score: (s: number, t: number) => `Score: ${s}/${t}`,
    bravo: "Well done! Always keep the habit of asking for medical advice.",
  },
};

type Onglet = keyof (typeof TXT)["fr"]["onglets"];
const ICONES: Record<Onglet, string> = { principes: "🤲", sunna: "🍯", plantes: "🌿", hijama: "🫙", quiz: "🎯" };

export function MedecineProphetique({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  const [onglet, setOnglet] = useState<Onglet>("principes");
  return (
    <div className="space-y-6">
      <div className="sticky top-[68px] z-20 -mx-1 flex gap-2 overflow-x-auto bg-ivoire/90 px-1 py-2 backdrop-blur-lg" role="tablist">
        {(Object.keys(t.onglets) as Onglet[]).map((o) => (
          <button
            key={o}
            type="button"
            role="tab"
            aria-selected={onglet === o}
            onClick={() => setOnglet(o)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${onglet === o ? "bg-[#2f8f5b] text-white shadow" : "bg-white text-encre-douce ring-1 ring-encre/10 hover:ring-[#2f8f5b]/40"}`}
          >
            {ICONES[o]} {t.onglets[o]}
          </button>
        ))}
      </div>
      <div key={onglet} className="feuille-entree">
        {onglet === "principes" && <Principes langue={langue} />}
        {onglet === "sunna" && <ListeFiches langue={langue} fiches={FICHES_SUNNA} />}
        {onglet === "plantes" && (
          <div className="space-y-5">
            <p className="text-encre-douce">{t.plantesIntro}</p>
            <ListeFiches langue={langue} fiches={FICHES_PLANTES} />
          </div>
        )}
        {onglet === "hijama" && <Hijama langue={langue} />}
        {onglet === "quiz" && <QuizMedecine langue={langue} />}
      </div>
    </div>
  );
}

function Principes({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {PRINCIPES.map((p, i) => (
          <div key={p.titre.fr} className="monte carte-ui space-y-2 p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <p className="text-3xl">{p.icone}</p>
            <h3 className="text-xl">{p.titre[langue]}</h3>
            <p className="text-encre-douce">{p.texte[langue]}</p>
          </div>
        ))}
      </div>
      <div className="carte-ui space-y-3 p-5">
        <h3 className="text-xl">✅ {t.reglesTitre}</h3>
        <ul className="space-y-2">
          {REGLES_PLANTES.map((r) => (
            <li key={r.fr} className="flex gap-2">
              <span>•</span>
              <span>{r[langue]}</span>
            </li>
          ))}
        </ul>
      </div>
      <section className="space-y-3">
        <h3 className="text-2xl">📜 {t.hadithsTitre}</h3>
        <HadithsTheme langue={langue} hadiths={HADITHS} theme="medecine" />
      </section>
    </div>
  );
}

function ListeFiches({ langue, fiches }: { langue: Langue; fiches: Fiche[] }) {
  const t = TXT[langue];
  const { fait } = useActivite();
  const lues = fiches.filter((f) => fait("fiche", `medecine:${f.id}`)).length;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-encre/8">
          <div className="h-full rounded-full bg-gradient-to-r from-[#2f8f5b] to-emeraude-claire transition-all duration-700" style={{ width: `${(lues / fiches.length) * 100}%` }} />
        </div>
        <span className="text-sm font-semibold text-encre-douce">{t.fichesLues(lues, fiches.length)}</span>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {fiches.map((f) => (
          <CarteFiche key={f.id} langue={langue} fiche={f} />
        ))}
      </div>
    </div>
  );
}

function CarteFiche({ langue, fiche }: { langue: Langue; fiche: Fiche }) {
  const t = TXT[langue];
  const { noter, fait } = useActivite();
  const [ouvert, setOuvert] = useState(false);
  const [hadithOuvert, setHadithOuvert] = useState(false);
  const h = fiche.hadith ? HADITHS.find((x) => x.id === fiche.hadith) : undefined;
  const lu = fait("fiche", `medecine:${fiche.id}`);
  return (
    <article className="carte-ui overflow-hidden">
      <button
        type="button"
        aria-expanded={ouvert}
        onClick={() => {
          setOuvert(!ouvert);
          if (!ouvert) noter("fiche", `medecine:${fiche.id}`);
        }}
        className="flex w-full items-center gap-4 bg-sable/50 px-5 py-4 text-left transition hover:bg-sable"
      >
        <span className="text-4xl">{fiche.icone}</span>
        <span className="flex-1">
          <span className="block text-lg font-bold">{fiche.nom[langue]}</span>
          {fiche.arabe && (
            <span lang="ar" dir="rtl" className="font-arabe text-xl text-encre-douce">
              {fiche.arabe}
            </span>
          )}
        </span>
        {lu && <span className="rounded-full bg-[#2f8f5b]/10 px-2 py-0.5 text-xs font-bold text-[#2f8f5b]">✓</span>}
        <span className={`transition ${ouvert ? "rotate-180" : ""}`}>▾</span>
      </button>
      {ouvert && (
        <div className="monte space-y-4 px-5 py-4">
          <Bloc titre={`📜 ${t.tradition}`}>{fiche.tradition[langue]}</Bloc>
          <Bloc titre={`🔬 ${t.science}`}>{fiche.science[langue]}</Bloc>
          <div className="rounded-2xl bg-[#c25e33]/8 p-4">
            <p className="mb-2 font-semibold text-[#7c3416]">⚠️ {t.precautions}</p>
            <ul className="space-y-1.5 text-sm">
              {fiche.precautions.map((p) => (
                <li key={p.fr}>• {p[langue]}</li>
              ))}
            </ul>
          </div>
          {h && (
            <div>
              <button type="button" onClick={() => setHadithOuvert(!hadithOuvert)} aria-expanded={hadithOuvert} className="text-sm font-semibold text-emeraude underline-offset-4 hover:underline">
                {hadithOuvert ? t.masquer : t.hadith} ▾
              </button>
              {hadithOuvert && (
                <div className="monte mt-2">
                  <CarteHadith
                    langue={langue}
                    hadith={{ numero: h.numero, ar: h.ar, fr: h.fr, en: h.en, degres: h.degres }}
                    reference={`${livre(h.livre).nom[langue]} ${h.numero}`}
                    traducteurConnu={langue === "en" && !!(livre(h.livre).traducteurs as Record<string, string>).eng}
                  />
                </div>
              )}
            </div>
          )}
          {fiche.sources.length > 0 && (
            <p className="text-xs text-encre-douce">
              {t.sources} :{" "}
              {fiche.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && " · "}
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
                    {s.titre}
                  </a>
                </span>
              ))}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

function Bloc({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 font-semibold">{titre}</p>
      <p className="text-encre-douce">{children}</p>
    </div>
  );
}

function Hijama({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  const hadiths = HADITHS.filter((h) => h.categorie === "hijama" || h.id === "trois");
  const liste = (titre: string, items: { fr: string; en: string }[], numerote = false) => (
    <div className="carte-ui space-y-3 p-5">
      <h3 className="text-xl">{titre}</h3>
      <ol className="space-y-2">
        {items.map((it, i) => (
          <li key={it.fr} className="flex gap-3">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-sable text-sm font-bold text-[#8a6412]">{numerote ? i + 1 : "•"}</span>
            <span>{it[langue]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="carte-ui space-y-2 p-5">
          <h3 className="text-xl">🫙 {t.hQuoi}</h3>
          <p className="text-encre-douce">{HIJAMA.quoi[langue]}</p>
        </div>
        <div className="carte-ui space-y-2 p-5">
          <h3 className="text-xl">🔬 {t.hScience}</h3>
          <p className="text-encre-douce">{HIJAMA.science[langue]}</p>
        </div>
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-[#c25e33] to-[#7c3416] p-6 text-white shadow-lg">
        <h3 className="text-xl">⚖️ {t.hLoi}</h3>
        <p className="mt-2 text-white/90">{HIJAMA.loi[langue]}</p>
        <h3 className="mt-4 text-xl">🚫 {t.hPasTuto}</h3>
        <p className="mt-2 text-white/90">{HIJAMA.pourquoiPasTuto[langue]}</p>
      </div>
      {liste(`🧾 ${t.hSeance}`, HIJAMA.seance, true)}
      <div className="grid gap-4 md:grid-cols-2">
        {liste(`⛔ ${t.hContre}`, HIJAMA.contreIndications)}
        {liste(`🔎 ${t.hChoisir}`, HIJAMA.choisir)}
      </div>
      <div className="carte-ui space-y-2 p-5">
        <h3 className="text-xl">🎓 {t.hApprendre}</h3>
        <p className="text-encre-douce">{HIJAMA.apprendre[langue]}</p>
      </div>
      <section className="space-y-3">
        <h3 className="text-2xl">📜 {t.hHadiths}</h3>
        <HadithsTheme langue={langue} hadiths={hadiths} theme="medecine" />
      </section>
      <p className="text-xs text-encre-douce">
        {t.sources} :{" "}
        {HIJAMA.sources.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="underline">
            {s.titre}
          </a>
        ))}
      </p>
    </div>
  );
}

interface Question {
  q: { fr: string; en: string };
  choix: { fr: string; en: string }[];
  bonne: number;
}

const QUESTIONS: Question[] = [
  { q: { fr: "À partir de quel âge peut-on donner du miel à un enfant ?", en: "From what age can a child be given honey?" }, choix: [{ fr: "6 mois", en: "6 months" }, { fr: "12 mois", en: "12 months" }, { fr: "Dès la naissance", en: "From birth" }], bonne: 1 },
  { q: { fr: "Selon le hadith, la graine noire guérit toute maladie sauf…", en: "According to the hadith, black seed heals every disease except…" }, choix: [{ fr: "La fièvre", en: "Fever" }, { fr: "La mort", en: "Death" }, { fr: "La vieillesse", en: "Old age" }], bonne: 1 },
  { q: { fr: "Quelle plante est souvent confondue avec des plantes à acide aristolochique ?", en: "Which plant is often mixed up with plants containing aristolochic acid?" }, choix: [{ fr: "Le costus (Saussurea)", en: "Costus (Saussurea)" }, { fr: "La camomille", en: "Chamomile" }, { fr: "Le thym", en: "Thyme" }], bonne: 0 },
  { q: { fr: "Combien de temps au maximum utiliser le séné sans avis médical ?", en: "What is the maximum time to use senna without medical advice?" }, choix: [{ fr: "Une semaine", en: "One week" }, { fr: "Un mois", en: "One month" }, { fr: "Sans limite", en: "No limit" }], bonne: 0 },
  { q: { fr: "La talbina est préparée à partir de…", en: "Talbina is made from…" }, choix: [{ fr: "Riz", en: "Rice" }, { fr: "Orge", en: "Barley" }, { fr: "Dattes", en: "Dates" }], bonne: 1 },
  { q: { fr: "En France, la hijama avec incisions est réservée…", en: "In France, wet cupping with incisions is reserved…" }, choix: [{ fr: "Aux médecins", en: "To doctors" }, { fr: "À toute personne formée en ligne", en: "To anyone trained online" }, { fr: "À personne, c'est libre", en: "To no one, it is free for all" }], bonne: 0 },
  { q: { fr: "Je prends un anticoagulant. Puis-je faire une hijama ?", en: "I take an anticoagulant. Can I have hijama?" }, choix: [{ fr: "Oui, sans problème", en: "Yes, no problem" }, { fr: "C'est une contre-indication : avis médical d'abord", en: "It is a contraindication: medical advice first" }, { fr: "Oui, si c'est un jour impair", en: "Yes, if it is an odd day" }], bonne: 1 },
  { q: { fr: "Une plante « naturelle » est forcément sans danger.", en: "A \"natural\" plant is always safe." }, choix: [{ fr: "Vrai", en: "True" }, { fr: "Faux", en: "False" }], bonne: 1 },
  { q: { fr: "Que faire de l'eau des truffes pour un problème aux yeux ?", en: "What should you do with truffle water for an eye problem?" }, choix: [{ fr: "La verser dans l'œil", en: "Pour it in the eye" }, { fr: "Rien de non stérile dans l'œil : consulter", en: "Nothing non-sterile in the eye: see a doctor" }], bonne: 1 },
  { q: { fr: "Le Prophète ﷺ, après sa hijama, a…", en: "After his cupping, the Prophet ﷺ…" }, choix: [{ fr: "Payé celui qui l'a soigné", en: "Paid the one who treated him" }, { fr: "Interdit la hijama", en: "Forbade cupping" }, { fr: "Refusé de payer", en: "Refused to pay" }], bonne: 0 },
];

function melanger<T>(l: T[]): T[] {
  const r = [...l];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j]!, r[i]!];
  }
  return r;
}

function QuizMedecine({ langue }: { langue: Langue }) {
  const t = TXT[langue];
  const { noter } = useActivite();
  const [partie, setPartie] = useState(0);
  const questions = useMemo(() => melanger(QUESTIONS).slice(0, 6), [partie]); // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(0);
  const [choix, setChoix] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const fini = n >= questions.length;
  if (fini) {
    return (
      <div className="carte-ui space-y-4 p-6 text-center">
        {score === questions.length && <Confettis />}
        <p className="font-pixel text-3xl">{t.score(score, questions.length)}</p>
        <p className="text-encre-douce">{t.bravo}</p>
        <button
          type="button"
          onClick={() => {
            setPartie(partie + 1);
            setN(0);
            setScore(0);
            setChoix(null);
          }}
          className="rounded-2xl bg-[#2f8f5b] px-5 py-3 font-semibold text-white"
        >
          🔁 {t.rejouer}
        </button>
      </div>
    );
  }
  const q = questions[n]!;
  return (
    <div className="space-y-4">
      <p className="text-encre-douce">{t.quizIntro}</p>
      <div className="carte-ui space-y-4 p-6">
        <p className="text-sm font-semibold text-encre-douce">
          {n + 1}/{questions.length} · {t.score(score, questions.length)}
        </p>
        <h3 className="text-xl">{q.q[langue]}</h3>
        <div className="grid gap-2">
          {q.choix.map((c, i) => {
            const etat = choix === null ? "" : i === q.bonne ? "bg-[#2f8f5b] text-white" : i === choix ? "bg-corail text-white" : "opacity-50";
            return (
              <button
                key={c.fr}
                type="button"
                disabled={choix !== null}
                onClick={() => {
                  setChoix(i);
                  if (i === q.bonne) {
                    setScore(score + 1);
                    noter("fiche", `quiz-medecine:${q.q.fr}`);
                  }
                }}
                className={`rounded-2xl px-4 py-3 text-left font-semibold ring-1 ring-encre/10 transition ${etat || "bg-white hover:-translate-y-0.5 hover:shadow"}`}
              >
                {c[langue]}
              </button>
            );
          })}
        </div>
        {choix !== null && (
          <button
            type="button"
            onClick={() => {
              setN(n + 1);
              setChoix(null);
            }}
            className="rounded-2xl bg-encre px-5 py-3 font-semibold text-white"
          >
            {t.suivante} →
          </button>
        )}
      </div>
    </div>
  );
}
