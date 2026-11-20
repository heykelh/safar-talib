// Contrôles du contenu éditorial : lancés avec « pnpm test ».
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SAVANTS } from "./savants.ts";
import { VILLES } from "./villes.ts";
import { NOMS_MONUMENTS } from "./monuments.ts";

const carte = JSON.parse(readFileSync(new URL("../data/carte.json", import.meta.url), "utf-8")) as {
  largeur: number;
  hauteur: number;
  villes: Record<string, { x: number; y: number }>;
};
const lieux = JSON.parse(readFileSync(new URL("./lieux.json", import.meta.url), "utf-8")) as { slug: string }[];

const remplis = (b: { fr: string; en: string }) => b.fr.trim().length > 0 && b.en.trim().length > 0;

test("chaque ville a un emplacement sur la carte, et chaque emplacement une ville", () => {
  assert.deepEqual(new Set(VILLES.map((v) => v.slug)), new Set(lieux.map((l) => l.slug)));
  for (const v of VILLES) {
    const c = carte.villes[v.slug];
    assert.ok(c, `${v.slug} absente de carte.json : relance « pnpm carte »`);
    assert.ok(c.x >= 0 && c.x < carte.largeur && c.y >= 0 && c.y < carte.hauteur, `${v.slug} hors de la carte`);
  }
});

test("tous les textes existent en français et en anglais", () => {
  for (const v of VILLES) {
    assert.ok(v.quetes.length >= 3, `${v.slug} : il faut au moins 3 quêtes`);
    for (const b of [v.nom, v.science, v.accroche, v.leSavaisTu, ...v.quetes, ...v.histoire]) assert.ok(remplis(b), `${v.slug} : texte manquant`);
    for (const q of v.quiz) for (const b of [q.question, q.explication, ...q.choix]) assert.ok(remplis(b), `${v.slug} : quiz incomplet`);
  }
  for (const s of Object.values(SAVANTS)) for (const b of [s.nom, s.dates, s.bio]) assert.ok(remplis(b), `${s.id} : texte manquant`);
});

test("chaque quiz a 3 questions, des réponses distinctes et une bonne réponse valide", () => {
  for (const v of VILLES) {
    assert.equal(v.quiz.length, 3, `${v.slug} : il faut 3 questions`);
    for (const q of v.quiz) {
      assert.ok(q.bonne >= 0 && q.bonne < q.choix.length, `${v.slug} : bonne réponse hors limites`);
      for (const langue of ["fr", "en"] as const) assert.equal(new Set(q.choix.map((c) => c[langue])).size, q.choix.length, `${v.slug} : réponses en double`);
    }
  }
});

test("les savants cités existent et ont un nom arabe", () => {
  for (const v of VILLES) for (const id of v.savants) assert.ok(SAVANTS[id], `${v.slug} : savant inconnu ${id}`);
  for (const s of Object.values(SAVANTS)) assert.match(s.nomAr, /[\u0600-\u06FF]/, `${s.id} : nom arabe manquant`);
});

test("chaque ville a son monument phare dans les deux langues", () => {
  for (const v of VILLES) assert.ok(NOMS_MONUMENTS[v.slug] && remplis(NOMS_MONUMENTS[v.slug]!), `${v.slug} : monument manquant`);
});

test("aucun tiret long ni moyen dans le contenu (règle de style du projet)", () => {
  const tout = JSON.stringify({ VILLES, SAVANTS });
  assert.ok(!/[\u2013\u2014]/.test(tout));
});
