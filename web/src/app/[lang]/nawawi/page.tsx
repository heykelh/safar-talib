import Link from "next/link";
import { notFound } from "next/navigation";
import { FicheSavant } from "@/components/FicheSavant";
import { ListeNawawi } from "@/components/ListeNawawi";
import { Monument } from "@/components/Monuments";
import { chemin, estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { apercu, nawawi } from "@/lib/contenu";

export default async function PageNawawi({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  const elements = nawawi.hadiths.map((h) => ({ numero: h.numero, apercu: apercu(h, lang), en_correction: h.en_correction }));
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <Link href={chemin(lang, "/ville/medine/")} className="inline-flex items-center gap-2 text-sm font-semibold text-encre-douce hover:text-emeraude">
        <Monument slug="medine" className="h-8 w-8 rounded-full" /> ← {lang === "fr" ? "Médine" : "Medina"}
      </Link>
      <section className="grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-start">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl">{t.nawawiTitre}</h1>
          <p className="text-lg text-encre-douce">{t.nawawiIntro}</p>
        </div>
        <FicheSavant langue={lang} id="nawawi" />
      </section>
      <ListeNawawi langue={lang} elements={elements} />
    </div>
  );
}
