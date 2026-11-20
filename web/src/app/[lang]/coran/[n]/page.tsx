import Link from "next/link";
import { notFound } from "next/navigation";
import { LecteurCoran } from "@/components/LecteurCoran";
import index from "@/data/coran.json";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";

export const dynamicParams = false;

export function generateStaticParams() {
  return index.sourates.map((s) => ({ n: String(s.n) }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; n: string }> }) {
  const { lang, n } = await params;
  const s = index.sourates[Number(n) - 1];
  if (!estLangue(lang) || !s) return {};
  return { title: `${textes(lang).sourate} ${s.nom} | Safar at-Talib` };
}

export default async function PageSourate({ params }: { params: Promise<{ lang: string; n: string }> }) {
  const { lang, n } = await params;
  const numero = Number(n);
  const s = index.sourates[numero - 1];
  if (!estLangue(lang) || !s) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Link href={chemin(lang, "/coran/")} className="text-sm font-semibold text-encre-douce hover:text-emeraude">
        ← {t.toutLeCoran}
      </Link>
      <header className="carte-sombre motif p-6 text-center">
        <p className="text-sm text-white/60">{t.sourateNumero(s.n)}</p>
        <h1 className="mt-1 text-4xl">{s.nom}</h1>
        <p lang="ar" dir="rtl" className="mt-1 font-arabe text-3xl text-or-clair">
          {s.nomAr}
        </p>
        <p className="mt-2 text-sm text-white/70">
          {lang === "en" && s.nomEn !== s.nom ? `${s.nomEn} · ` : ""}
          {t.versets(s.versets)} · {t.revelation[s.revelation] ?? s.revelation}
        </p>
      </header>
      <LecteurCoran langue={lang} mode="sourate" sourate={s.n} />
    </div>
  );
}
