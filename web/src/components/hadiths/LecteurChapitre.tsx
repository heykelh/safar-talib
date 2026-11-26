"use client";

import { useEffect, useMemo, useState } from "react";
import bibliotheque from "@/data/bibliotheque.json";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { chargerChapitre, EmpreinteInvalide, type CodeLangue, type HadithSource } from "@/lib/bibliotheque";
import { useActivite } from "@/lib/progression";
import { CarteHadith, type HadithAffiche } from "./CarteHadith";

const PAR_PAGE = 20;

export function LecteurChapitre({ langue, livre, section }: { langue: Langue; livre: string; section: number }) {
  const t = textes(langue);
  const infoLivre = bibliotheque.livres.find((l) => l.id === livre)!;
  const infoSection = infoLivre.sections.find((s) => s.n === section)!;
  const [hadiths, setHadiths] = useState<HadithAffiche[] | null>(null);
  const [erreur, setErreur] = useState<"reseau" | "empreinte" | null>(null);
  const [nombre, setNombre] = useState(PAR_PAGE);
  const [recherche, setRecherche] = useState("");
  const { noter } = useActivite();

  const langues = useMemo<CodeLangue[]>(() => {
    const voulues: CodeLangue[] = ["ara", langue === "fr" && infoLivre.langues.includes("fra") ? "fra" : "eng"];
    if (langue === "fr" && voulues[1] === "fra") voulues.push("eng");
    return voulues;
  }, [langue, infoLivre.langues]);

  useEffect(() => {
    let annule = false;
    setHadiths(null);
    setErreur(null);
    const empreintes = infoSection.empreintes as Record<string, string>;
    Promise.all(langues.map((l) => chargerChapitre(bibliotheque.cdn, livre, l, section, empreintes[l]!)))
      .then((resultats) => {
        if (annule) return;
        const parLangue = Object.fromEntries(langues.map((l, i) => [l, resultats[i]!])) as Record<CodeLangue, HadithSource[]>;
        const ar = parLangue.ara;
        const liste = ar.map((h, i): HadithAffiche => {
          const en = parLangue.eng?.[i];
          const fr = parLangue.fra?.[i];
          return {
            numero: String(h.hadithnumber),
            ar: h.text,
            fr: fr?.text ?? "",
            en: en?.text ?? "",
            degres: (h.grades && h.grades.length ? h.grades : en?.grades) ?? [],
          };
        });
        setHadiths(liste);
        noter("chapitre", `${livre}:${section}`);
      })
      .catch((e) => !annule && setErreur(e instanceof EmpreinteInvalide ? "empreinte" : "reseau"));
    return () => {
      annule = true;
    };
  }, [livre, section, langues, infoSection.empreintes, noter]);

  const filtres = useMemo(() => {
    if (!hadiths) return [];
    const q = recherche.trim().toLowerCase();
    if (q.length < 3) return hadiths;
    return hadiths.filter((h) => h.fr.toLowerCase().includes(q) || h.en.toLowerCase().includes(q) || h.ar.includes(recherche.trim()) || h.numero === q);
  }, [hadiths, recherche]);

  const traducteurConnu = langue === "en" ? !!(infoLivre.traducteurs as Record<string, string>).eng : false;

  return (
    <div className="space-y-4">
      <div className="sticky top-[68px] z-20 -mx-1 bg-ivoire/85 px-1 py-2 backdrop-blur-lg">
        <input
          type="search"
          value={recherche}
          onChange={(e) => {
            setRecherche(e.target.value);
            setNombre(PAR_PAGE);
          }}
          placeholder={t.bibRechercher}
          className="w-full rounded-2xl border border-encre/10 bg-white px-4 py-3 text-base shadow-sm outline-none focus:border-emeraude focus:ring-2 focus:ring-emeraude/20"
        />
      </div>

      {!hadiths && !erreur && (
        <div className="space-y-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-40 animate-pulse rounded-3xl bg-sable/70" />
          ))}
          <p className="text-center text-sm text-encre-douce">{t.bibVerification}</p>
        </div>
      )}
      {erreur && (
        <div className="rounded-2xl bg-corail/10 p-5 text-center">
          <p className="font-semibold">{erreur === "empreinte" ? t.bibErreurEmpreinte : t.erreurChargement}</p>
          <button type="button" className="bouton bouton-doux mt-3" onClick={() => window.location.reload()}>
            {t.reessayer}
          </button>
        </div>
      )}

      {hadiths && (
        <>
          <p className="text-sm text-encre-douce">
            ✓ {t.bibVerifie(hadiths.length)}
            {recherche.trim().length >= 3 ? ` · ${t.bibResultats(filtres.length)}` : ""}
          </p>
          <div className="space-y-4">
            {filtres.slice(0, nombre).map((h) => (
              <CarteHadith
                key={h.numero}
                langue={langue}
                hadith={h}
                reference={`${infoLivre.nom[langue]} ${h.numero}`}
                traducteurConnu={traducteurConnu}
                surligne={recherche.trim()}
              />
            ))}
          </div>
          {nombre < filtres.length && (
            <button type="button" className="bouton bouton-principal mx-auto block" onClick={() => setNombre((n) => n + PAR_PAGE)}>
              {t.bibVoirPlus(Math.min(PAR_PAGE, filtres.length - nombre))}
            </button>
          )}
        </>
      )}
    </div>
  );
}
