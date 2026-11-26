import { notFound } from "next/navigation";
import { CarnetVoyage } from "@/components/CarnetVoyage";
import { MesApprentissages } from "@/components/MesApprentissages";
import { villesPourCarte } from "@/contenu/villes";
import { estLangue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { nawawi } from "@/lib/contenu";

export default async function PageCarnet({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!estLangue(lang)) notFound();
  const t = textes(lang);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <section>
        <h1 className="text-4xl md:text-5xl">📔 {t.carnetTitre}</h1>
        <p className="mt-2 text-encre-douce">{t.carnetIntro}</p>
      </section>
      <MesApprentissages langue={lang} />
      <CarnetVoyage langue={lang} villes={villesPourCarte(lang)} totalHadiths={nawawi.hadiths.length} />
    </div>
  );
}
