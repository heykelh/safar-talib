"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import carte from "@/data/carte.json";
import { chemin, type Langue } from "@/i18n/langues";
import { textes } from "@/i18n/textes";
import { usePosition, useTampons } from "@/lib/progression";
import { Monument } from "./Monuments";

export interface VilleCarte {
  slug: string;
  nom: string;
  nomCarte: string;
  nomAr: string;
  science: string;
  accroche: string;
  monument: string;
}

interface Vue {
  x: number;
  y: number;
  w: number;
  h: number;
}

const L = carte.largeur;
const H = carte.hauteur;
const VUE_ENSEMBLE: Vue = { x: 0, y: 0, w: L, h: H };
const ZOOM_MIN = 320; // largeur minimale de la vue (zoom maximal)
const positions = carte.villes as Record<string, { x: number; y: number }>;

// Décalages d'affichage pour les villes très proches (en unités de carte, à l'échelle de la vue d'ensemble)
const DECALAGES: Record<string, [number, number]> = {
  bagdad: [12, -14],
  koufa: [-10, 14],
  damas: [6, -10],
  jerusalem: [2, 4],
  medine: [4, -6],
  "la-mecque": [-2, 6],
};
// Côté de l'étiquette pour chaque ville (droite par défaut)
const ETIQUETTES: Record<string, "gauche" | "bas"> = { jerusalem: "bas", koufa: "gauche", fes: "gauche", "le-caire": "gauche", boukhara: "gauche" };

const ROUTES: [string, string][] = [
  ["la-mecque", "medine"],
  ["medine", "jerusalem"],
  ["medine", "koufa"],
  ["jerusalem", "damas"],
  ["jerusalem", "le-caire"],
  ["damas", "bagdad"],
  ["bagdad", "koufa"],
  ["bagdad", "boukhara"],
  ["le-caire", "fes"],
  ["fes", "cordoue"],
  ["fes", "tombouctou"],
  ["tombouctou", "le-caire"],
];

const facilite = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

function borner(v: Vue): Vue {
  const w = Math.min(Math.max(v.w, ZOOM_MIN), L);
  const h = (w / L) * H;
  return { w, h, x: Math.min(Math.max(v.x, 0), L - w), y: Math.min(Math.max(v.y, 0), H - h) };
}

/** Courbe légèrement arquée entre deux villes, comme une route de caravane. */
function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const k = 0.18;
  return { cx: mx - dy * k, cy: my + dx * k };
}

export function CarteVoyage({ langue, villes }: { langue: Langue; villes: VilleCarte[] }) {
  const t = textes(langue);
  const [position, setPosition] = usePosition(villes[0]!.slug);
  const { tampons } = useTampons();
  const [vue, setVue] = useState<Vue>(VUE_ENSEMBLE);
  const [choisie, setChoisie] = useState<string | null>(null);
  const [voyageur, setVoyageur] = useState<{ x: number; y: number } | null>(null);
  const [aideVisible, setAideVisible] = useState(true);
  const conteneur = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const animation = useRef<number | null>(null);
  const pointeurs = useRef(new Map<number, { x: number; y: number }>());
  const geste = useRef<{ debut: { x: number; y: number }; vue: Vue; distance?: number; bouge: boolean } | null>(null);
  const vueRef = useRef(vue);
  vueRef.current = vue;

  const k = vue.w / L; // échelle des épingles : taille constante à l'écran
  const centre = useCallback((slug: string) => {
    const p = positions[slug] ?? { x: 0, y: 0 };
    const [dx, dy] = DECALAGES[slug] ?? [0, 0];
    return { x: p.x + dx, y: p.y + dy };
  }, []);

  // Animation de la vue (zoom fluide)
  const animerVers = useCallback((cible: Vue, duree = 900) => {
    if (animation.current) cancelAnimationFrame(animation.current);
    const depart = vueRef.current;
    const fin = borner(cible);
    const t0 = performance.now();
    const pas = (maintenant: number) => {
      const p = Math.min(1, (maintenant - t0) / duree);
      const e = facilite(p);
      setVue({
        x: depart.x + (fin.x - depart.x) * e,
        y: depart.y + (fin.y - depart.y) * e,
        w: depart.w + (fin.w - depart.w) * e,
        h: depart.h + (fin.h - depart.h) * e,
      });
      if (p < 1) animation.current = requestAnimationFrame(pas);
    };
    animation.current = requestAnimationFrame(pas);
  }, []);

  // La caravane voyage le long d'une courbe jusqu'à la ville choisie
  const faireVoyager = useCallback(
    (depuis: string, vers: string) => {
      const a = centre(depuis);
      const b = centre(vers);
      const { cx, cy } = arc(a, b);
      const duree = Math.min(2200, Math.max(900, Math.hypot(b.x - a.x, b.y - a.y) * 3));
      const t0 = performance.now();
      const pas = (maintenant: number) => {
        const p = Math.min(1, (maintenant - t0) / duree);
        const e = facilite(p);
        const x = (1 - e) ** 2 * a.x + 2 * (1 - e) * e * cx + e ** 2 * b.x;
        const y = (1 - e) ** 2 * a.y + 2 * (1 - e) * e * cy + e ** 2 * b.y;
        setVoyageur({ x, y });
        if (p < 1) requestAnimationFrame(pas);
        else setVoyageur(null);
      };
      requestAnimationFrame(pas);
    },
    [centre],
  );

  function choisir(slug: string) {
    setAideVisible(false);
    setChoisie(slug);
    if (slug !== position) {
      faireVoyager(position, slug);
      setPosition(slug);
    }
    const c = centre(slug);
    const largeur = conteneur.current && conteneur.current.clientWidth < 640 ? 560 : 720;
    animerVers({ x: c.x - largeur / 2, y: c.y - ((largeur / L) * H) / 2 + 20, w: largeur, h: (largeur / L) * H });
  }

  function vueEnsemble() {
    setChoisie(null);
    animerVers(VUE_ENSEMBLE);
  }

  function zoomer(facteur: number, autour?: { x: number; y: number }) {
    const v = vueRef.current;
    const p = autour ?? { x: v.x + v.w / 2, y: v.y + v.h / 2 };
    const w = v.w * facteur;
    const h = (w / L) * H;
    setVue(borner({ x: p.x - ((p.x - v.x) / v.w) * w, y: p.y - ((p.y - v.y) / v.h) * h, w, h }));
  }

  // Conversion d'un point de l'écran en coordonnées de carte (le SVG « couvre » son cadre)
  function versCarte(clientX: number, clientY: number) {
    const el = svg.current;
    if (!el) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const v = vueRef.current;
    const echelle = Math.max(r.width / v.w, r.height / v.h);
    const ox = (r.width - v.w * echelle) / 2;
    const oy = (r.height - v.h * echelle) / 2;
    return { x: v.x + (clientX - r.left - ox) / echelle, y: v.y + (clientY - r.top - oy) / echelle };
  }

  function echelleEcran() {
    const el = svg.current;
    if (!el) return 1;
    const r = el.getBoundingClientRect();
    const v = vueRef.current;
    return Math.max(r.width / v.w, r.height / v.h);
  }

  const surPointeurBas = (e: React.PointerEvent) => {
    if (animation.current) cancelAnimationFrame(animation.current);
    pointeurs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointeurs.current.values()];
    if (pts.length === 1) geste.current = { debut: pts[0]!, vue: vueRef.current, bouge: false };
    if (pts.length === 2) geste.current = { debut: pts[0]!, vue: vueRef.current, distance: Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y), bouge: true };
  };
  const surPointeurDeplace = (e: React.PointerEvent) => {
    if (!pointeurs.current.has(e.pointerId) || !geste.current) return;
    pointeurs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointeurs.current.values()];
    const g = geste.current;
    if (pts.length === 2 && g.distance) {
      const d = Math.hypot(pts[0]!.x - pts[1]!.x, pts[0]!.y - pts[1]!.y);
      const milieu = versCarte((pts[0]!.x + pts[1]!.x) / 2, (pts[0]!.y + pts[1]!.y) / 2);
      const w = g.vue.w * (g.distance / d);
      const h = (w / L) * H;
      setVue(borner({ x: milieu.x - ((milieu.x - g.vue.x) / g.vue.w) * w, y: milieu.y - ((milieu.y - g.vue.y) / g.vue.h) * h, w, h }));
      return;
    }
    const dx = e.clientX - g.debut.x;
    const dy = e.clientY - g.debut.y;
    if (Math.hypot(dx, dy) > 6) {
      if (!g.bouge) {
        g.bouge = true;
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      }
      const s = echelleEcran();
      setVue(borner({ ...g.vue, x: g.vue.x - dx / s, y: g.vue.y - dy / s }));
      setAideVisible(false);
    }
  };
  const surPointeurHaut = (e: React.PointerEvent) => {
    pointeurs.current.delete(e.pointerId);
    if (pointeurs.current.size === 0) {
      const g = geste.current;
      geste.current = null;
      if (g && !g.bouge) {
        const cible = (e.target as Element).closest?.("[data-ville]");
        const slug = cible?.getAttribute("data-ville");
        if (slug) choisir(slug);
      }
    }
  };

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const surMolette = (e: WheelEvent) => {
      e.preventDefault();
      zoomer(e.deltaY > 0 ? 1.15 : 1 / 1.15, versCarte(e.clientX, e.clientY));
    };
    el.addEventListener("wheel", surMolette, { passive: false });
    return () => el.removeEventListener("wheel", surMolette);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const routes = useMemo(
    () =>
      ROUTES.map(([a, b]) => {
        const pa = centre(a);
        const pb = centre(b);
        const { cx, cy } = arc(pa, pb);
        return `M${pa.x},${pa.y} Q${cx},${cy} ${pb.x},${pb.y}`;
      }),
    [centre],
  );

  const ici = voyageur ?? centre(position);
  const villeChoisie = villes.find((v) => v.slug === choisie);

  return (
    <div className="space-y-4">
      <div ref={conteneur} className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(12,27,46,0.55)] sm:aspect-[16/10] lg:aspect-[16/9]">
        <svg
          ref={svg}
          viewBox={`${vue.x} ${vue.y} ${vue.w} ${vue.h}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full touch-none select-none"
          style={{ cursor: geste.current?.bouge ? "grabbing" : "grab" }}
          onPointerDown={surPointeurBas}
          onPointerMove={surPointeurDeplace}
          onPointerUp={surPointeurHaut}
          onPointerCancel={surPointeurHaut}
          role="img"
          aria-label={t.carteTitre}
        >
          <defs>
            <radialGradient id="mer" cx="55%" cy="40%" r="75%">
              <stop offset="0" stopColor="#8fd0e3" />
              <stop offset="0.55" stopColor="#4f9cc6" />
              <stop offset="1" stopColor="#24628f" />
            </radialGradient>
            <linearGradient id="terre" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0" stopColor="#efe0bf" />
              <stop offset="0.6" stopColor="#ebd2a2" />
              <stop offset="1" stopColor="#e2c08a" />
            </linearGradient>
            <filter id="ombre-terre" x="-5%" y="-5%" width="110%" height="110%">
              <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#0c2a45" floodOpacity="0.35" />
            </filter>
            <filter id="flou-verdure" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <clipPath id="contour-terre">
              <path d={carte.terres} />
            </clipPath>
            <radialGradient id="halo-or">
              <stop offset="0" stopColor="#ffe08a" stopOpacity="0.95" />
              <stop offset="1" stopColor="#ffe08a" stopOpacity="0" />
            </radialGradient>
            {villes.map((v) => (
              <clipPath key={v.slug} id={`medaillon-${v.slug}`}>
                <circle cx={0} cy={-46} r={21} />
              </clipPath>
            ))}
          </defs>

          <rect x={-200} y={-200} width={L + 400} height={H + 400} fill="url(#mer)" />
          {/* lignes de vagues très discrètes */}
          {Array.from({ length: 18 }, (_, i) => (
            <path key={i} d={`M-50,${i * 55 + 20} q40,-8 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0`} fill="none" stroke="#ffffff" strokeOpacity={0.07} strokeWidth={2} />
          ))}

          <path d={carte.terres} fill="url(#terre)" filter="url(#ombre-terre)" />
          <g clipPath="url(#contour-terre)">
            <g filter="url(#flou-verdure)" opacity={0.75}>
              {(carte.verdure as [number, number, number][]).map(([x, y, r], i) => (
                <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={y > H * 0.7 ? "#9cc97a" : "#a9cf86"} />
              ))}
            </g>
            {/* reflets de dunes dans les déserts */}
            {Array.from({ length: 40 }, (_, i) => {
              const x = ((i * 397) % 1300) + 120;
              const y = ((i * 211) % 420) + 300;
              return <path key={i} d={`M${x},${y} q22,-5 44,0`} fill="none" stroke="#c9a46a" strokeOpacity={0.22} strokeWidth={2} strokeLinecap="round" />;
            })}
          </g>
          <path d={carte.terres} fill="none" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={1.6 * Math.max(k, 0.4)} />

          {Object.entries(carte.fleuves).map(([nom, d]) => (
            <g key={nom}>
              <path d={d} fill="none" stroke="#4b9bd0" strokeWidth={4 * Math.max(k, 0.5)} strokeLinecap="round" strokeOpacity={0.9} />
              <path d={d} fill="none" stroke="#a7d8f2" strokeWidth={1.5 * Math.max(k, 0.5)} strokeLinecap="round" />
            </g>
          ))}

          {routes.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="#b07d17" strokeOpacity={0.75} strokeWidth={3 * k} strokeLinecap="round" className="route-caravane" style={{ strokeDasharray: `${2 * k} ${10 * k}` }} />
          ))}

          {/* La caravane : un point d'or lumineux */}
          <g transform={`translate(${ici.x},${ici.y}) scale(${k})`} pointerEvents="none">
            <circle r={26} fill="url(#halo-or)" />
            {!voyageur && <circle r={10} fill="none" stroke="#e3b54a" strokeWidth={3} className="pulsation" />}
            <circle r={7} fill="#f2c94c" stroke="#fff" strokeWidth={2.5} />
          </g>

          {villes.map((v, i) => {
            const c = centre(v.slug);
            const selection = choisie === v.slug;
            const tampon = tampons.includes(v.slug);
            const cote = ETIQUETTES[v.slug];
            const gauche = cote === "gauche";
            const largeurEtiquette = v.nomCarte.length * 9.2 + 20;
            const etiquette = cote === "bas" ? { x: -largeurEtiquette / 2, y: 22 } : gauche ? { x: -32 - largeurEtiquette, y: -40 } : { x: 32, y: -40 };
            const echelle = k * (selection ? 1.18 : 1);
            const couleur = selection ? "#0f766e" : tampon ? "#c9962b" : "#ffffff";
            return (
              <g key={v.slug} transform={`translate(${c.x},${c.y}) scale(${echelle})`}>
                <g
                  data-ville={v.slug}
                  className="epingle cursor-pointer"
                  style={{ animationDelay: `${0.15 + i * 0.07}s` }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${v.nom}${t.deuxPoints} ${v.science}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      choisir(v.slug);
                    }
                  }}
                >
                  <ellipse cx={0} cy={2} rx={9} ry={3.5} fill="#0c1b2e" opacity={0.3} />
                  <path d="M0,0 C-6,-12 -27,-24 -27,-46 A27,27 0 1 1 27,-46 C27,-24 6,-12 0,0 Z" fill={couleur} stroke="#ffffff" strokeWidth={2} />
                  <circle cx={0} cy={-46} r={22} fill="#fff" />
                  <g clipPath={`url(#medaillon-${v.slug})`}>
                    <Monument slug={v.slug} x={-22} y={-68} width={44} height={44} />
                  </g>
                  {tampon && (
                    <g transform="translate(20,-68)">
                      <circle r={9} fill="#c9962b" stroke="#fff" strokeWidth={2} />
                      <path d="M0,-5 L1.5,-1.5 L5,-1.5 L2.2,0.8 L3.2,4.5 L0,2.3 L-3.2,4.5 L-2.2,0.8 L-5,-1.5 L-1.5,-1.5 Z" fill="#fff" />
                    </g>
                  )}
                  <g transform={`translate(${etiquette.x},${etiquette.y})`}>
                    <rect
                      x={0}
                      y={-15}
                      width={largeurEtiquette}
                      height={28}
                      rx={14}
                      fill={selection ? "#0f766e" : "rgba(255,255,255,0.94)"}
                      stroke="rgba(12,27,46,0.08)"
                    />
                    <text x={largeurEtiquette / 2} y={5} textAnchor="middle" fontFamily="var(--font-pixel)" fontSize={17} fill={selection ? "#fff" : "#17212e"}>
                      {v.nomCarte}
                    </text>
                  </g>
                </g>
              </g>
            );
          })}
        </svg>

        {/* Commandes de zoom */}
        <div className="absolute top-3 right-3 flex flex-col gap-2 sm:top-auto sm:bottom-3">
          {[
            { libelle: "+", action: () => zoomer(1 / 1.5), aide: t.zoomPlus },
            { libelle: "−", action: () => zoomer(1.5), aide: t.zoomMoins },
          ].map((b) => (
            <button key={b.libelle} type="button" onClick={b.action} aria-label={b.aide} className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-xl font-bold text-encre shadow-lg backdrop-blur transition hover:bg-white active:scale-95">
              {b.libelle}
            </button>
          ))}
          <button type="button" onClick={vueEnsemble} aria-label={t.vueEnsemble} className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-encre shadow-lg backdrop-blur transition hover:bg-white active:scale-95">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
            </svg>
          </button>
        </div>

        {aideVisible && !villeChoisie && (
          <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-nuit/75 px-4 py-2 text-sm text-white backdrop-blur feuille-entree">{t.carteAide}</div>
        )}

        {villeChoisie && (
          <div key={villeChoisie.slug} className="feuille-entree absolute inset-x-3 bottom-3 sm:right-auto sm:max-w-md">
            <div className="carte-ui flex gap-4 p-4">
              <Monument slug={villeChoisie.slug} className="h-24 w-24 shrink-0 rounded-2xl" titre={villeChoisie.monument} />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-pixel text-xl leading-tight">{villeChoisie.nom}</p>
                    <p lang="ar" dir="rtl" className="font-arabe text-lg leading-tight text-emeraude">
                      {villeChoisie.nomAr}
                    </p>
                  </div>
                  <button type="button" onClick={() => setChoisie(null)} aria-label={t.fermer} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-encre/5 hover:bg-encre/10">
                    ×
                  </button>
                </div>
                <p className="mt-1 text-sm text-encre-douce">{villeChoisie.accroche}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link href={chemin(langue, `/ville/${villeChoisie.slug}/`)} className="bouton bouton-principal px-4 py-2 text-sm">
                    {t.entrerVille} →
                  </Link>
                  <span className={`pastille ${tampons.includes(villeChoisie.slug) ? "bg-or/15 text-[#8a6412]" : "bg-encre/5 text-encre-douce"}`}>
                    {tampons.includes(villeChoisie.slug) ? `★ ${t.tamponObtenu}` : `☆ ${t.tamponAGagner}`}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Raccourcis vers chaque ville */}
      <div className="defile-x -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1">
        {villes.map((v) => (
          <button
            key={v.slug}
            type="button"
            onClick={() => choisir(v.slug)}
            className={`flex shrink-0 snap-start items-center gap-2 rounded-full border py-1 pr-4 pl-1 text-sm font-semibold transition ${choisie === v.slug ? "border-emeraude bg-emeraude text-white" : "border-encre/10 bg-white hover:border-emeraude/40"}`}
          >
            <Monument slug={v.slug} className="h-8 w-8 rounded-full" />
            {v.nomCarte}
            {tampons.includes(v.slug) && <span className="text-or">★</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
