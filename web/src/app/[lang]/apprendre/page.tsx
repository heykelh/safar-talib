import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!estLangue(lang)) return {};
  return { title: `${textes(lang).menuApprendre} | Safar at-Talib` };
}

export default async function PageApprendre({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  const cartes = [
    { href: "/ramadan/", icone: "🌙", titre: t.ramTitre, texte: t.appRamadan, degrade: "from-nuit-claire to-nuit", grande: true },
    { href: "/omra-hajj/", icone: "🕋", titre: t.pelTitre, texte: t.appPelerinage, degrade: "from-[#b07f1c] to-[#6e4f0d]", grande: true },
    { href: "/invocations/", icone: "🤲", titre: t.invTitre, texte: t.appInvocations, degrade: "from-[#0f766e] to-[#134e4a]", grande: true },
    { href: "/dhikr/", icone: "📿", titre: t.dhikrTitre, texte: t.appDhikr, degrade: "from-[#b45309] to-[#78350f]" },
    { href: "/sadaqa-jariya/", icone: "💧", titre: "Sadaqa jariya", texte: t.appJariya, degrade: "from-[#1d6fa5] to-[#0f3f62]" },
    { href: "/medecine-prophetique/", icone: "🌿", titre: t.appMedecineTitre, texte: t.appMedecine, degrade: "from-[#4d7c0f] to-[#365314]", grande: true },
    { href: "/hadiths/", icone: "📚", titre: t.bibTitre, texte: t.appBibliotheque, degrade: "from-emeraude to-[#0b4f4a]" },
    { href: "/preche/", icone: "🎙️", titre: t.prechTitre, texte: t.appPreche, degrade: "from-[#7a58b0] to-[#432d6b]" },
    { href: "/nawawi/", icone: "📜", titre: t.nawawiTitre, texte: t.appNawawi, degrade: "from-[#c25e33] to-[#7c3416]" },
    { href: "/coran/", icone: "📖", titre: t.toutLeCoran, texte: t.appCoran, degrade: "from-[#2f8f5b] to-[#1c5e3a]" },
    { href: "/quete/", icone: "🧭", titre: t.jeuTitre, texte: t.appQuete, degrade: "from-[#2479b8] to-[#154c74]" },
    { href: "/rappels/", icone: "🔔", titre: t.rapTitre, texte: t.rapIntro, degrade: "from-[#d06a4e] to-[#8c3b25]" },
    { href: "/charte/", icone: "🤲", titre: t.charteTitre, texte: t.appCharte, degrade: "from-[#6b6b6b] to-[#3d3d3d]" },
  ];
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <section className="feuille-entree space-y-2">
        <h1 className="text-4xl md:text-5xl">🎓 {t.appTitre}</h1>
        <p className="max-w-3xl text-lg text-encre-douce">{t.appIntro}</p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cartes.map((c, i) => (
          <Link
            key={c.href}
            href={chemin(lang, c.href)}
            className={`monte group relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br ${c.degrade} p-6 text-white shadow-lg transition hover:-translate-y-1 hover:shadow-2xl ${c.grande ? "sm:col-span-2 sm:min-h-56" : "min-h-48"}`}
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <span className="absolute -right-4 -bottom-6 text-[7rem] opacity-15 transition group-hover:scale-110 group-hover:rotate-6" aria-hidden>
              {c.icone}
            </span>
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 text-2xl">{c.icone}</span>
            <p className="mt-3 font-pixel text-2xl leading-tight">{c.titre}</p>
            <p className="mt-1 max-w-md text-sm text-white/80">{c.texte}</p>
            <span className="mt-3 inline-flex items-center gap-1 font-bold text-or-clair">
              {t.ouvrir} <span className="transition group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
