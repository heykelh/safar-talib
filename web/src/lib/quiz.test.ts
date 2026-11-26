// Tests : lancés avec « pnpm test ». Ils lisent les vraies données publiées.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { genererQuestion, motsCandidats, reserveDeMots, type LangueQuiz } from "./quiz.ts";

const donnees = JSON.parse(readFileSync(new URL("../data/nawawi.json", import.meta.url), "utf-8")) as {
  hadiths: { numero: number; textes: { ar: string; fr: string; en: string } | null }[];
};

for (const langue of ["fr", "en"] as LangueQuiz[]) {
  const textes = donnees.hadiths.map((h) => h.textes?.[langue]).filter((t): t is string => typeof t === "string");
  const reserve = reserveDeMots(textes, langue);

  test(`[${langue}] chaque hadith permet au moins une question`, () => {
    for (const h of donnees.hadiths) {
      if (h.textes) assert.ok(motsCandidats(h.textes[langue], langue).length > 0, `n°${h.numero} sans mot candidat`);
    }
  });

  test(`[${langue}] le texte reconstitué avec la bonne réponse est exactement le texte source`, () => {
    for (const [i, texte] of textes.entries()) {
      for (let graine = 0; graine < 20; graine++) {
        const q = genererQuestion(texte, reserve, i * 1000 + graine, langue);
        assert.ok(q);
        assert.equal(q.avant + q.reponse + q.apres, texte);
      }
    }
  });

  test(`[${langue}] 4 options distinctes, une seule bonne, aucun leurre présent dans le texte`, () => {
    for (const [i, texte] of textes.entries()) {
      const q = genererQuestion(texte, reserve, i, langue)!;
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4);
      assert.equal(q.options.filter((o) => o === q.reponse).length, 1);
      const motsTexte = new Set(texte.toLowerCase().match(/\p{L}+/gu));
      for (const o of q.options) if (o !== q.reponse) assert.ok(!motsTexte.has(o.toLowerCase()), `leurre « ${o} » présent dans le texte`);
    }
  });

  test(`[${langue}] jamais de mot à majuscule masqué (noms d'Allah, noms propres)`, () => {
    for (const texte of textes) for (const c of motsCandidats(texte, langue)) assert.notEqual(c.mot[0], c.mot[0]!.toUpperCase());
  });
}

test("même graine, même question", () => {
  const t = donnees.hadiths[0]!.textes!.fr;
  const r = reserveDeMots([t]);
  assert.deepEqual(genererQuestion(t, r, 7), genererQuestion(t, r, 7));
});
