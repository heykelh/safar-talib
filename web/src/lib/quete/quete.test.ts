// Contrôles de la Quête : lancés avec « pnpm test ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { reserveDeMots } from "../quiz.ts";
import { VILLES } from "../../contenu/villes.ts";
import { BANQUE } from "./banque.ts";
import { toutesLesFabriques, hasardDepuis, type DonneesQuete } from "./generateurs.ts";
import { BADGES, desordre, detailPoints, etatInitial, niveau, normaliserEtat, points, scorePourNiveau, terminerManche, tirerManche, titre, type Reponse } from "./moteur.ts";
import { CATEGORIES, type Question } from "./types.ts";

const lire = (chemin: string) => JSON.parse(readFileSync(new URL(chemin, import.meta.url), "utf-8"));
const coran = lire("../../data/coran.json") as { sourates: { n: number; nom: string; nomAr: string; versets: number }[] };
const nawawi = lire("../../data/nawawi.json") as { hadiths: { numero: number; en_correction: boolean; textes: { fr: string; en: string } | null }[] };

const hadiths = nawawi.hadiths.filter((h) => h.textes && !h.en_correction).map((h) => ({ numero: h.numero, textes: { fr: h.textes!.fr, en: h.textes!.en }, relu: false }));
const donnees: DonneesQuete = {
  sourates: coran.sourates,
  hadiths,
  reserves: { fr: reserveDeMots(hadiths.map((h) => h.textes.fr), "fr"), en: reserveDeMots(hadiths.map((h) => h.textes.en), "en") },
  villes: VILLES.map((v) => ({ slug: v.slug, nom: v.nom, quiz: v.quiz })),
};

const TIRETS = /[\u2013\u2014]/;

function verifier(q: Question, contexte: string) {
  assert.ok(q.enonce.trim().length > 0, `${contexte} : énoncé vide`);
  assert.ok(q.explication.trim().length > 0, `${contexte} : explication vide`);
  assert.ok(!TIRETS.test(q.enonce + q.explication), `${contexte} : tiret long interdit`);
  if (q.type === "ordre") {
    assert.ok(q.elements.length >= 3, `${contexte} : trop peu d'éléments`);
    assert.equal(new Set(q.elements).size, q.elements.length, `${contexte} : éléments en double`);
  } else {
    assert.ok(q.choix.length >= 2, `${contexte} : trop peu de choix`);
    assert.equal(new Set(q.choix).size, q.choix.length, `${contexte} : choix en double ${JSON.stringify(q.choix)}`);
    assert.ok(q.bonne >= 0 && q.bonne < q.choix.length, `${contexte} : bonne réponse hors des choix`);
    for (const c of q.choix) assert.ok(c.trim().length > 0 && !TIRETS.test(c), `${contexte} : choix vide ou avec tiret long`);
  }
}

test("banque : identifiants uniques, deux langues, choix valides", () => {
  const ids = new Set<string>();
  for (const q of BANQUE) {
    assert.ok(!ids.has(q.id), `identifiant en double : ${q.id}`);
    ids.add(q.id);
    for (const l of ["fr", "en"] as const) {
      verifier({ id: q.id, categorie: q.categorie, difficulte: q.difficulte, nonRelue: true, type: q.type, enonce: q.enonce[l], choix: q.choix.map((c) => c[l]), bonne: q.bonne, explication: q.explication[l] }, `${q.id} (${l})`);
    }
  }
});

test("chaque catégorie a des questions", () => {
  const fabriques = toutesLesFabriques(donnees);
  for (const c of CATEGORIES) {
    const n = BANQUE.filter((q) => q.categorie === c).length + fabriques.filter((f) => f.categorie === c).length;
    assert.ok(n >= 5, `catégorie ${c} trop pauvre (${n})`);
  }
});

test("questions générées : valides et exactes", () => {
  for (const f of toutesLesFabriques(donnees)) {
    for (let graine = 1; graine <= 40; graine++) {
      for (const l of ["fr", "en"] as const) {
        const q = f.fabriquer(hasardDepuis(graine * 7919), l, donnees);
        if (!q) continue;
        verifier(q, `${f.id} graine ${graine} (${l})`);
        // La bonne réponse est vérifiée contre les données.
        if (q.type === "ordre" && f.id.startsWith("coran:")) {
          const nums = q.elements.map((nom) => coran.sourates.find((s) => s.nom === nom)!.n);
          assert.deepEqual(nums, [...nums].sort((a, b) => a - b), `${q.id} : ordre faux`);
        }
        if (f.id === "coran:suivante" || f.id === "coran:suivante-amma") {
          const n = Number(q.id.split(":").at(-1));
          assert.equal((q as { choix: string[]; bonne: number }).choix[(q as { bonne: number }).bonne], coran.sourates.find((s) => s.n === n + 1)!.nom);
        }
        if (f.id === "coran:versets") {
          const n = Number(q.id.split(":").at(-1));
          assert.equal(Number((q as { choix: string[] }).choix[(q as { bonne: number }).bonne]), coran.sourates.find((s) => s.n === n)!.versets);
        }
        if (q.type !== "ordre" && q.trou) {
          const h = hadiths.find((x) => q.id.split(":")[2] === String(x.numero))!;
          const mot = q.choix[q.bonne]!;
          const reconstitue = q.trou.avant.replace(/^… /, "") + mot + q.trou.apres.replace(/ …$/, "");
          assert.ok(h.textes[l].includes(reconstitue), `${q.id} : le texte reconstitué n'est pas celui de la source`);
        }
      }
    }
  }
});

test("une manche : 10 questions différentes, dans la bonne catégorie", () => {
  for (const choix of ["melange", ...CATEGORIES] as const) {
    for (const score of [0, 2000, 50000]) {
      const manche = tirerManche({ choix, score, recents: [], langue: "fr", graine: 42 + score, donnees });
      assert.equal(manche.length, 10, `${choix} : ${manche.length} questions`);
      assert.equal(new Set(manche.map((q) => q.id)).size, 10, `${choix} : doublons`);
      if (choix !== "melange") for (const q of manche) assert.equal(q.categorie, choix);
      manche.forEach((q, i) => verifier(q, `${choix} #${i}`));
    }
  }
});

test("les questions récentes ne reviennent pas tout de suite", () => {
  const premiere = tirerManche({ choix: "melange", score: 500, recents: [], langue: "en", graine: 7, donnees });
  const seconde = tirerManche({ choix: "melange", score: 500, recents: premiere.map((q) => q.id), langue: "en", graine: 7, donnees });
  const communes = seconde.filter((q) => premiere.some((p) => p.id === q.id));
  assert.equal(communes.length, 0);
});

test("points, combo et niveaux sans limite", () => {
  assert.equal(points(1, 0), 10);
  assert.equal(points(3, 5), 45);
  assert.equal(points(2, 99), points(2, 10)); // combo plafonné
  assert.equal(niveau(0), 1);
  assert.equal(niveau(scorePourNiveau(7)), 7);
  assert.equal(niveau(scorePourNiveau(7) - 1), 6);
  assert.ok(niveau(10_000_000) > 400);
  assert.ok(titre(1000, "fr").startsWith("Gardien"));
  const r = (correcte: boolean): Reponse => ({ id: "x", categorie: "coran", difficulte: 1, correcte });
  const d = detailPoints([r(true), r(true), r(false), r(true)]);
  assert.deepEqual(d.parReponse, [10, 11, 0, 10]);
  assert.equal(d.meilleurCombo, 2);
});

test("fin de manche : score cumulé, badges, et remise à zéro", () => {
  const reponses: Reponse[] = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, categorie: "sira", difficulte: 2, correcte: true }));
  const bilan = terminerManche(etatInitial(), reponses, "2026-01-01");
  assert.ok(bilan.parfaite);
  assert.equal(bilan.etat.score, bilan.gagnes);
  assert.ok(bilan.nouveauxBadges.some((b) => b.id === "premier-pas"));
  assert.ok(bilan.nouveauxBadges.some((b) => b.id === "sans-faute"));
  assert.ok(bilan.nouveauxBadges.some((b) => b.id === "serie-10"));
  const encore = terminerManche(bilan.etat, reponses);
  assert.ok(!encore.nouveauxBadges.some((b) => b.id === "premier-pas"), "un badge ne se gagne qu'une fois");
  assert.equal(encore.etat.score, bilan.gagnes * 2);
  assert.deepEqual(normaliserEtat(null), etatInitial());
  assert.equal(normaliserEtat({ score: -5, badges: "x" }).score, 0);
  assert.equal(new Set(BADGES.map((b) => b.id)).size, BADGES.length);
});

test("ordre de départ jamais déjà rangé", () => {
  for (let g = 1; g < 50; g++) assert.notDeepEqual(desordre(["a", "b", "c"], hasardDepuis(g)), ["a", "b", "c"]);
});
