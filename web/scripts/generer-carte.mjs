// Génère la carte vectorielle à partir des données Natural Earth (domaine public, via le paquet world-atlas).
// Résultat : src/data/carte.json (déjà fourni dans le dépôt). À relancer seulement pour modifier la carte :
//   pnpm carte
//
// Contenu : le tracé des terres (côtes), les grands fleuves (tracés approximatifs et décoratifs)
// et la position de chaque ville, dans un repère de LARGEUR x HAUTEUR unités.

import { readFileSync, writeFileSync } from "node:fs";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";

const racine = new URL("../", import.meta.url);
const monde = JSON.parse(readFileSync(new URL("node_modules/world-atlas/land-50m.json", racine), "utf-8"));
const terre = feature(monde, monde.objects.land);
const lieux = JSON.parse(readFileSync(new URL("src/contenu/lieux.json", racine), "utf-8"));

// Emprise : de l'Atlantique (Sénégal) à Boukhara, du golfe de Guinée à l'Anatolie.
const OUEST = -19, EST = 69, SUD = 2, NORD = 47;
const LARGEUR = 1600;

const projection = geoMercator().fitWidth(LARGEUR, {
  type: "MultiPoint",
  coordinates: [[OUEST, SUD], [EST, SUD], [EST, NORD], [OUEST, NORD]],
});
const [, yNord] = projection([0, NORD]);
const [, ySud] = projection([0, SUD]);
projection.translate([projection.translate()[0], projection.translate()[1] - yNord]);
const HAUTEUR = Math.round(ySud - yNord);
projection.clipExtent([[-20, -20], [LARGEUR + 20, HAUTEUR + 20]]);

const chemin = geoPath(projection).digits(0);
const terres = chemin(terre);

// Fleuves : points [lat, lon] de villes riveraines connues, reliés par une courbe douce. Décoratif.
const FLEUVES = {
  nil: [[31.4, 30.4], [30.05, 31.25], [27.18, 31.18], [26.16, 32.72], [25.7, 32.64], [24.09, 32.9], [21.8, 31.35], [19.17, 30.48], [18.1, 31.55], [19.53, 33.33], [17.7, 33.98], [15.6, 32.53], [13.17, 32.67], [9.53, 31.65], [5.0, 31.6]],
  niger: [[9.1, -10.7], [12.65, -8.0], [13.45, -6.27], [14.5, -4.2], [16.7, -3.0], [16.27, -0.05], [13.51, 2.11], [11.87, 3.39], [9.13, 4.83], [7.8, 6.74], [5.3, 6.4]],
  euphrate: [[38.8, 38.75], [37.03, 37.98], [35.95, 39.0], [35.33, 40.14], [34.45, 40.92], [34.13, 42.38], [33.42, 43.3], [32.48, 44.42], [31.31, 45.28], [31.05, 46.26], [31.0, 47.43], [30.5, 47.8], [29.95, 48.55]],
  tigre: [[38.5, 39.8], [37.9, 40.23], [37.33, 42.19], [36.34, 43.13], [34.6, 43.68], [34.2, 43.87], [33.31, 44.36], [32.5, 45.82], [31.83, 47.15], [31.0, 47.43]],
  amou_daria: [[37.2, 67.3], [38.5, 64.9], [39.6, 63.0], [41.5, 60.6], [43.5, 59.0]],
  senegal: [[12.5, -11.4], [14.4, -11.4], [15.6, -13.3], [16.5, -15.0], [16.0, -16.5]],
};

// Courbe de Catmull-Rom convertie en courbes de Bézier : passe par tous les points, sans angles.
function courbe(points) {
  const p = points.map(([lat, lon]) => projection([lon, lat]));
  let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] ?? p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1)).join(",")} ${c2.map((v) => v.toFixed(1)).join(",")} ${p2.map((v) => v.toFixed(1)).join(",")}`;
  }
  return d;
}
const fleuves = Object.fromEntries(Object.entries(FLEUVES).map(([nom, pts]) => [nom, courbe(pts)]));

// Zones de végétation (ellipses floues, peintes sous les côtes) : [lat, lon, rayon en degrés]
const VERDURE = [
  [36.5, -4, 4.5], [35.5, 4, 4], [36.8, 10, 3], [38.5, 22, 4], [38.5, 33, 5], [35, 36.5, 2.2], [40.5, 45, 5],
  [30.5, 31.2, 1.6], [27, 31.4, 1.2], [33.5, 44.2, 2.4], [31.5, 46.5, 1.8], [38, 50, 3], [38.5, 64, 2.5], [39.5, 58, 3],
  [9, -8, 6], [8, 2, 6], [9, 12, 6], [9, 22, 6], [8, 32, 6], [12, -14, 3.5], [15.5, 44, 2],
];
const verdure = VERDURE.map(([lat, lon, r]) => {
  const [x, y] = projection([lon, lat]);
  const [x2] = projection([lon + r, lat]);
  return [Math.round(x), Math.round(y), Math.round(Math.abs(x2 - x))];
});

const villes = Object.fromEntries(
  lieux.map((l) => {
    const [x, y] = projection([l.lon, l.lat]);
    return [l.slug, { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }];
  }),
);

const sortie = { largeur: LARGEUR, hauteur: HAUTEUR, terres, fleuves, verdure, villes };
writeFileSync(new URL("src/data/carte.json", racine), JSON.stringify(sortie) + "\n");
console.log(`Carte ${LARGEUR}x${HAUTEUR} : côtes ${(terres.length / 1024).toFixed(0)} Ko, ${Object.keys(fleuves).length} fleuves, ${lieux.length} villes.`);
