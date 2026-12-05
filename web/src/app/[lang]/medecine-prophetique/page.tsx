import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MedecineProphetique } from "@/components/medecine/Medecine";
import { estLangue } from "@/i18n/langues";

const T = {
  fr: {
    titre: "Médecine prophétique",
    surtitre: "Remèdes, plantes et hijama",
    intro: "Ce que les hadiths authentiques disent des remèdes, ce que la science en sait aujourd'hui, les précautions à connaître, une partie herboristerie et un guide complet sur la hijama.",
    avertissement: "Cette page ne remplace pas un médecin ni un pharmacien et ne donne aucune dose. En cas de symptôme, de maladie, de grossesse ou de traitement en cours, demande toujours un avis médical. Le contenu éditorial n'a pas encore été relu par un professionnel de santé : vérifie par toi-même, et Allah sait mieux.",
    urgence: "Urgence : appelle le 15 ou le 112.",
  },
  en: {
    titre: "Prophetic medicine",
    surtitre: "Remedies, plants and hijama",
    intro: "What the authentic hadiths say about remedies, what science knows today, the precautions to know, a herbalism section and a full guide to hijama.",
    avertissement: "This page does not replace a doctor or a pharmacist and gives no doses. If you have symptoms, an illness, a pregnancy or ongoing treatment, always ask for medical advice. The editorial content has not yet been reviewed by a health professional: check for yourself, and Allah knows best.",
    urgence: "Emergency: call 112 (or your local emergency number).",
  },
};

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${T[lang].titre} | Safar at-Talib` };
}

export default async function PageMedecine({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = T[lang];
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8">
      <section className="feuille-entree relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#2f8f5b] to-[#1c5e3a] p-7 text-white shadow-2xl sm:p-10">
        <div className="pointer-events-none absolute -top-6 right-6 text-[8rem] leading-none select-none" aria-hidden>
          🌿
        </div>
        <p className="pastille bg-white/15 text-white">{t.surtitre}</p>
        <h1 className="mt-3 max-w-xl text-4xl md:text-5xl">{t.titre}</h1>
        <p className="mt-3 max-w-2xl text-white/85">{t.intro}</p>
      </section>
      <div className="rounded-2xl border border-[#c25e33]/30 bg-[#c25e33]/8 p-4 text-sm">
        <p>🩺 {t.avertissement}</p>
        <p className="mt-1 font-semibold">🚑 {t.urgence}</p>
      </div>
      <MedecineProphetique langue={lang} />
    </div>
  );
}
