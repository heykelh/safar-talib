"use client";

import { useEffect, useState } from "react";
import type { Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { CLE_RAPPELS, demanderPermission, estApplicationMobile, programmer, reglagesParDefaut, toutAnnuler, type Horaire, type ReglagesRappels } from "@/lib/rappels";

function lireReglages(langue: Langue): ReglagesRappels | null {
  try {
    const brut = window.localStorage.getItem(CLE_RAPPELS);
    return brut ? { ...reglagesParDefaut(langue), ...(JSON.parse(brut) as Partial<ReglagesRappels>) } : null;
  } catch {
    return null;
  }
}

/** Au démarrage de l'appli mobile : reprogramme la série des bonnes actions (30 jours glissants). */
export function PlanificateurRappels({ langue }: { langue: Langue }) {
  useEffect(() => {
    const r = lireReglages(langue);
    if (r) programmer(r).catch(() => undefined);
  }, [langue]);
  return null;
}

function Ligne({ titre, aide, valeur, onChange }: { titre: string; aide: string; valeur: Horaire; onChange: (h: Horaire) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-encre/5">
      <button
        type="button"
        role="switch"
        aria-checked={valeur.actif}
        onClick={() => onChange({ ...valeur, actif: !valeur.actif })}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${valeur.actif ? "bg-emeraude" : "bg-encre/15"}`}
      >
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${valeur.actif ? "left-6" : "left-1"}`} />
        <span className="sr-only">{titre}</span>
      </button>
      <div className="flex-1">
        <p className="font-semibold">{titre}</p>
        <p className="text-xs text-encre-douce">{aide}</p>
      </div>
      <input type="time" value={valeur.heure} disabled={!valeur.actif} onChange={(e) => onChange({ ...valeur, heure: e.target.value })} className="rounded-xl border border-encre/10 bg-ivoire px-3 py-2 disabled:opacity-40" />
    </div>
  );
}

export function Rappels({ langue, idees }: { langue: Langue; idees: string[] }) {
  const t = textes(langue);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const [r, setR] = useState<ReglagesRappels>(() => reglagesParDefaut(langue));
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    estApplicationMobile().then(setMobile).catch(() => setMobile(false));
    const lu = lireReglages(langue);
    if (lu) setR(lu);
  }, [langue]);

  async function enregistrer() {
    const reglages = { ...r, langue, idees };
    window.localStorage.setItem(CLE_RAPPELS, JSON.stringify(reglages));
    if (!(await demanderPermission())) {
      setMessage(t.rapRefus);
      return;
    }
    const n = await programmer(reglages);
    setMessage(t.rapOk(n));
  }

  if (mobile === null) return <div className="h-40 animate-pulse rounded-3xl bg-sable/60" />;

  if (!mobile)
    return (
      <div className="space-y-4">
        <div className="carte-sombre space-y-3 p-6">
          <p className="text-3xl">📱</p>
          <p className="text-xl font-bold">{t.rapWebTitre}</p>
          <p className="text-white/80">{t.rapWebTexte}</p>
        </div>
        <div className="carte-ui space-y-2 p-6 text-sm text-encre-douce">
          <p className="font-semibold text-encre">💡 {t.rapEnAttendant}</p>
          <p>{t.rapEnAttendantTexte}</p>
        </div>
      </div>
    );

  return (
    <div className="space-y-3">
      <Ligne titre={t.rapMatin} aide={t.rapMatinAide} valeur={r.matin} onChange={(h) => setR({ ...r, matin: h })} />
      <Ligne titre={t.rapSoir} aide={t.rapSoirAide} valeur={r.soir} onChange={(h) => setR({ ...r, soir: h })} />
      <Ligne titre={t.rapAction} aide={t.rapActionAide} valeur={r.action} onChange={(h) => setR({ ...r, action: h })} />
      <Ligne titre={t.rapQuete} aide={t.rapQueteAide} valeur={r.quete} onChange={(h) => setR({ ...r, quete: h })} />
      <label className="flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-encre/5">
        <input type="checkbox" checked={r.vendredi} onChange={(e) => setR({ ...r, vendredi: e.target.checked })} className="h-5 w-5 accent-[#0f766e]" />
        <span>
          <span className="block font-semibold">{t.rapVendredi}</span>
          <span className="text-xs text-encre-douce">{t.rapVendrediAide}</span>
        </span>
      </label>
      <div className="flex flex-wrap gap-2 pt-2">
        <button type="button" className="bouton bouton-principal" onClick={enregistrer}>
          🔔 {t.rapEnregistrer}
        </button>
        <button
          type="button"
          className="bouton bouton-doux"
          onClick={async () => {
            await toutAnnuler();
            window.localStorage.removeItem(CLE_RAPPELS);
            setMessage(t.rapAnnules);
          }}
        >
          {t.rapToutArreter}
        </button>
      </div>
      {message && <p className="pop font-semibold text-emeraude">{message}</p>}
      <p className="text-xs text-encre-douce">🔒 {t.rapPrive}</p>
    </div>
  );
}
