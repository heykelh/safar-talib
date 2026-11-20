// Illustrations des monuments phares de chaque ville, dessinées en SVG (repère 120 x 120, sol à y = 100).
// Style épuré : formes simples et reconnaissables, sans aucun personnage.

import type { ReactElement, SVGProps } from "react";

export { NOMS_MONUMENTS } from "@/contenu/monuments";

// Couleurs de ciel associées à chaque ville (haut, bas)
export const CIELS: Record<string, [string, string]> = {
  "la-mecque": ["#f8d9a0", "#fbeedd"],
  medine: ["#bfe6d6", "#eef8f3"],
  jerusalem: ["#a9d3f0", "#e8f4fc"],
  damas: ["#f3c9a8", "#fbeee3"],
  koufa: ["#f2dcae", "#fbf3e2"],
  bagdad: ["#b6e3e3", "#eef9f8"],
  boukhara: ["#9fd4e8", "#e6f5fa"],
  "le-caire": ["#f6d29b", "#fcf1df"],
  fes: ["#c6e6c9", "#f0f9f0"],
  cordoue: ["#f4c3ae", "#fcece5"],
  tombouctou: ["#f7c98f", "#fdeedb"],
};

// Couleur du sol sous chaque monument
const SOLS: Record<string, string> = {
  "la-mecque": "#ece6da",
  medine: "#e4ddcf",
  jerusalem: "#dccfb2",
  damas: "#dcc9a6",
  koufa: "#dcc39a",
  bagdad: "#ddd6c6",
  boukhara: "#d9c19c",
  "le-caire": "#dcc8a0",
  fes: "#dcd6c6",
  cordoue: "#ddcdaf",
  tombouctou: "#e2bf8f",
};

function Croissant({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <line x1={x} y1={y + r + 3} x2={x} y2={y + r * 2 + 6} stroke="#c9962b" strokeWidth={1.2} />
      <circle cx={x} cy={y} r={r} fill="#d9a93a" />
      <circle cx={x + r * 0.55} cy={y - r * 0.2} r={r * 0.85} fill="var(--ciel, #fff)" />
    </g>
  );
}

function Arcades({ x, y, largeur, n, hauteur, couleur }: { x: number; y: number; largeur: number; n: number; hauteur: number; couleur: string }) {
  const pas = largeur / n;
  return (
    <g fill={couleur}>
      {Array.from({ length: n }, (_, i) => {
        const ax = x + i * pas + pas * 0.2;
        const w = pas * 0.6;
        return <path key={i} d={`M${ax},${y + hauteur} V${y + w / 2} A${w / 2},${w / 2} 0 0 1 ${ax + w},${y + w / 2} V${y + hauteur} Z`} />;
      })}
    </g>
  );
}

const DESSINS: Record<string, () => ReactElement> = {
  "la-mecque": () => (
    <g>
      <ellipse cx={60} cy={99} rx={56} ry={9} fill="#f7f4ee" />
      <ellipse cx={60} cy={99} rx={56} ry={9} fill="none" stroke="#e6dfd2" />
      <rect x={6} y={60} width={108} height={30} rx={2} fill="#efe8db" />
      <Arcades x={6} y={64} largeur={108} n={11} hauteur={22} couleur="#d9cfbd" />
      {[14, 106].map((mx) => (
        <g key={mx}>
          <rect x={mx - 3} y={22} width={6} height={68} fill="#f6f2ea" />
          <rect x={mx - 4.5} y={38} width={9} height={3} fill="#d8cfbf" />
          <rect x={mx - 4.5} y={56} width={9} height={3} fill="#d8cfbf" />
          <path d={`M${mx - 3},22 L${mx},12 L${mx + 3},22 Z`} fill="#c9962b" />
        </g>
      ))}
      {/* La Ka'ba */}
      <polygon points="42,60 52,54 84,54 74,60" fill="#2b2b2b" />
      <polygon points="74,60 84,54 84,90 74,96" fill="#1c1c1c" />
      <rect x={42} y={60} width={32} height={36} fill="#0e0e0e" />
      <rect x={42} y={66} width={32} height={4.5} fill="#d4af37" />
      <polygon points="74,66 84,60 84,64.5 74,70.5" fill="#b8962c" />
      <rect x={61} y={80} width={8} height={14} rx={0.6} fill="#d4af37" />
      <path d="M44,73 h10 M46,76 h8" stroke="#3a3a3a" strokeWidth={0.8} />
    </g>
  ),
  medine: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e9e3d6" />
      {[30, 90].map((cx) => (
        <path key={cx} d={`M${cx - 10},74 A10,8 0 0 1 ${cx + 10},74 Z`} fill="#c7ccd4" />
      ))}
      <rect x={10} y={74} width={100} height={22} fill="#f8f5ee" />
      <Arcades x={10} y={78} largeur={100} n={10} hauteur={18} couleur="#e2dccf" />
      <rect x={46} y={60} width={28} height={14} fill="#3fa36b" />
      <path d="M44,62 C44,36 76,36 76,62 Z" fill="#2e8b57" />
      <path d="M50,58 C50,44 60,40 60,40" stroke="#5cc28a" strokeWidth={2} fill="none" strokeLinecap="round" />
      <Croissant x={60} y={30} />
      {[20, 100].map((mx) => (
        <g key={mx}>
          <rect x={mx - 3} y={26} width={6} height={70} fill="#f3efe6" />
          <rect x={mx - 4.5} y={44} width={9} height={3} fill="#d9d2c4" />
          <rect x={mx - 4.5} y={62} width={9} height={3} fill="#d9d2c4" />
          <path d={`M${mx - 3.5},26 C${mx - 3.5},18 ${mx + 3.5},18 ${mx + 3.5},26 Z`} fill="#2e8b57" />
          <line x1={mx} y1={19} x2={mx} y2={13} stroke="#c9962b" strokeWidth={1.2} />
        </g>
      ))}
    </g>
  ),
  jerusalem: () => (
    <g>
      <rect x={4} y={94} width={112} height={8} rx={2} fill="#e8dcc4" />
      <rect x={16} y={66} width={88} height={28} fill="#2f6fb3" />
      <rect x={16} y={66} width={88} height={5} fill="#f2f2ee" />
      <rect x={16} y={89} width={88} height={5} fill="#f2f2ee" />
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} d={`M${22 + i * 12},88 V78 a3,3 0 0 1 6,0 V88 Z`} fill="#8fc0ea" />
      ))}
      <rect x={38} y={52} width={44} height={14} fill="#285e9c" />
      <rect x={38} y={52} width={44} height={3} fill="#f2f2ee" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={42 + i * 8} y={57} width={4} height={6} rx={2} fill="#8fc0ea" />
      ))}
      <path d="M36,54 C36,18 84,18 84,54 Z" fill="url(#or-dome)" />
      <path d="M44,48 C46,32 56,26 60,25" stroke="#fbe6a2" strokeWidth={2.5} fill="none" strokeLinecap="round" opacity={0.8} />
      <Croissant x={60} y={14} />
    </g>
  ),
  damas: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e3d5bb" />
      <rect x={10} y={66} width={100} height={30} fill="#e6d3b3" />
      <Arcades x={10} y={72} largeur={100} n={12} hauteur={24} couleur="#c9b28b" />
      <polygon points="44,66 60,50 76,66" fill="#d8c29a" />
      <path d="M50,54 C50,36 70,36 70,54 Z" fill="#8a9aa8" />
      <line x1={60} y1={41} x2={60} y2={34} stroke="#c9962b" strokeWidth={1.4} />
      {/* minaret de la Mariée (carré) */}
      <rect x={14} y={30} width={10} height={36} fill="#e9dcc4" />
      <rect x={13} y={30} width={12} height={3} fill="#c9b28b" />
      <rect x={16} y={22} width={6} height={8} fill="#e9dcc4" />
      <path d="M16,22 L19,15 L22,22 Z" fill="#8a9aa8" />
      {/* minaret de Jésus (élancé) */}
      <rect x={95} y={20} width={10} height={46} fill="#e9dcc4" />
      <rect x={94} y={34} width={12} height={3} fill="#c9b28b" />
      <rect x={97} y={12} width={6} height={8} fill="#e9dcc4" />
      <path d="M96,12 L100,2 L104,12 Z" fill="#8a9aa8" />
    </g>
  ),
  koufa: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e7d4ad" />
      <rect x={8} y={70} width={104} height={26} fill="#d8b98a" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={9 + i * 8} y={66} width={5} height={5} fill="#d8b98a" />
      ))}
      {[10, 110].map((tx) => (
        <rect key={tx} x={tx - 6} y={60} width={12} height={36} rx={5} fill="#cfae7c" />
      ))}
      <rect x={44} y={52} width={32} height={44} fill="#c9a46e" />
      <path d="M50,96 V70 Q60,56 70,70 V96 Z" fill="#2b5e8c" />
      <path d="M54,96 V73 Q60,64 66,73 V96 Z" fill="#3f7fb8" />
      <rect x={44} y={52} width={32} height={4} fill="#b48f5c" />
      <rect x={84} y={22} width={9} height={48} fill="#c9a46e" />
      <rect x={84} y={34} width={9} height={4} fill="#2b5e8c" />
      <rect x={84} y={48} width={9} height={4} fill="#2b5e8c" />
      <rect x={82} y={28} width={13} height={3} fill="#b48f5c" />
      <path d="M84,22 C84,14 93,14 93,22 Z" fill="#d9a93a" />
    </g>
  ),
  bagdad: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e5e0d4" />
      <rect x={10} y={70} width={78} height={26} fill="#f1eee8" />
      <Arcades x={10} y={74} largeur={78} n={8} hauteur={22} couleur="#d9d3c6" />
      <rect x={28} y={58} width={42} height={12} fill="#1f9e9a" />
      <path d="M26,60 C26,22 72,22 72,60 Z" fill="#26b5b0" />
      {[36, 49, 62].map((x) => (
        <path key={x} d={`M${x},58 Q49,${x === 49 ? 26 : 34} 49,28`} stroke="#1a8f8b" strokeWidth={1} fill="none" />
      ))}
      <Croissant x={49} y={20} />
      {/* tour de l'horloge */}
      <rect x={90} y={24} width={16} height={72} fill="#e9e1d2" />
      <rect x={88} y={56} width={20} height={3} fill="#cfc4ae" />
      <circle cx={98} cy={38} r={6} fill="#fff" stroke="#1f9e9a" strokeWidth={1.5} />
      <path d="M98,38 V34.5 M98,38 L100.5,39.5" stroke="#17212e" strokeWidth={1} strokeLinecap="round" />
      <path d="M90,24 C90,14 106,14 106,24 Z" fill="#26b5b0" />
      <line x1={98} y1={15} x2={98} y2={9} stroke="#c9962b" strokeWidth={1.2} />
    </g>
  ),
  boukhara: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e3cfae" />
      <rect x={8} y={80} width={40} height={16} fill="#cfa273" />
      {/* minaret Kalyan */}
      <polygon points="48,96 66,96 62,22 52,22" fill="#c69563" />
      {[86, 76, 66, 56, 46, 36].map((y) => (
        <rect key={y} x={49 + (96 - y) * 0.025} y={y} width={16 - (96 - y) * 0.05} height={2} fill="#a97a4e" />
      ))}
      <rect x={52} y={40} width={10} height={2.5} fill="#2aa7b8" />
      <rect x={50} y={16} width={14} height={8} fill="#c69563" />
      {[52, 56, 60].map((x) => (
        <rect key={x} x={x} y={18} width={2.5} height={5} rx={1.2} fill="#6e4b2c" />
      ))}
      <rect x={49} y={14} width={16} height={2.5} fill="#a97a4e" />
      <path d="M52,14 C52,8 62,8 62,14 Z" fill="#c69563" />
      {/* mosquée et sa coupole bleue */}
      <path d="M78,62 C78,38 106,38 106,62 Z" fill="#1e90a8" />
      <rect x={72} y={60} width={40} height={36} fill="#cfa273" />
      <path d="M82,96 V74 Q92,60 102,74 V96 Z" fill="#2aa7b8" />
      <path d="M86,96 V77 Q92,68 98,77 V96 Z" fill="#1b6f86" />
      <rect x={72} y={60} width={40} height={4} fill="#b88b5e" />
    </g>
  ),
  "le-caire": () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e6d5b2" />
      <rect x={8} y={68} width={104} height={28} fill="#e3cfa6" />
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} d={`M${12 + i * 10},96 V80 Q${15 + i * 10},72 ${18 + i * 10},80 V96 Z`} fill="#c4a874" />
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <path key={i} d={`M${9 + i * 6},68 l3,-4 l3,4 Z`} fill="#e3cfa6" />
      ))}
      {/* minaret mamelouk */}
      <rect x={22} y={36} width={9} height={32} fill="#e8d6af" />
      <rect x={20} y={36} width={13} height={3} fill="#b89668" />
      <rect x={23.5} y={22} width={6} height={14} fill="#e8d6af" />
      <rect x={22} y={22} width={9} height={2.5} fill="#b89668" />
      <path d="M23.5,22 C23.5,14 29.5,14 29.5,22 Z" fill="#e8d6af" />
      <line x1={26.5} y1={15} x2={26.5} y2={10} stroke="#c9962b" strokeWidth={1.2} />
      {/* minaret à deux têtes */}
      <rect x={84} y={30} width={12} height={38} fill="#e8d6af" />
      <rect x={82} y={30} width={16} height={3} fill="#b89668" />
      <rect x={85} y={20} width={10} height={10} fill="#e8d6af" />
      {[86.5, 93.5].map((x) => (
        <g key={x}>
          <rect x={x - 2} y={12} width={4} height={8} fill="#e8d6af" />
          <path d={`M${x - 2.5},12 C${x - 2.5},6 ${x + 2.5},6 ${x + 2.5},12 Z`} fill="#e8d6af" />
        </g>
      ))}
      {/* petit minaret central */}
      <rect x={56} y={46} width={8} height={22} fill="#e8d6af" />
      <rect x={54.5} y={46} width={11} height={2.5} fill="#b89668" />
      <path d="M56,46 C56,39 64,39 64,46 Z" fill="#e8d6af" />
    </g>
  ),
  fes: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e6e1d4" />
      <rect x={8} y={72} width={104} height={24} fill="#f5f2ea" />
      {(
        [
          [8, 58],
          [56, 104],
        ] as const
      ).map(([a, b]) => (
        <g key={a}>
          <polygon points={`${a},72 ${a + 10},60 ${b - 10},60 ${b},72`} fill="#2e8b57" />
          {Array.from({ length: Math.floor((b - a) / 4) }, (_, i) => (
            <line key={i} x1={a + 2 + i * 4} y1={72} x2={a + 10 + (i * 4 * (b - a - 20)) / (b - a)} y2={60} stroke="#226b43" strokeWidth={0.7} />
          ))}
        </g>
      ))}
      <path d="M48,96 V82 Q54,74 60,82 V96 Z" fill="#2e8b57" opacity={0.85} />
      {/* minaret carré */}
      <rect x={78} y={20} width={18} height={52} fill="#f5f2ea" />
      <rect x={78} y={26} width={18} height={6} fill="#2e8b57" />
      <path d="M83,48 V42 Q87,37 91,42 V48 Z" fill="#2e8b57" />
      <rect x={82} y={12} width={10} height={8} fill="#f5f2ea" />
      <rect x={82} y={12} width={10} height={2} fill="#2e8b57" />
      {[8, 5, 2.5].map((y, i) => (
        <circle key={y} cx={87} cy={y + 1} r={2 - i * 0.4} fill="#d9a93a" />
      ))}
    </g>
  ),
  cordoue: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e7d9bf" />
      <rect x={8} y={42} width={104} height={54} fill="#eadfc8" />
      {[18, 44, 70, 96].map((cx) => (
        <g key={cx}>
          {/* arcs en fer à cheval, claveaux rouges et blancs */}
          <path d={`M${cx - 10},70 A11,11 0 1 1 ${cx + 10},70`} fill="none" stroke="#f3e6cc" strokeWidth={6} />
          <path d={`M${cx - 10},70 A11,11 0 1 1 ${cx + 10},70`} fill="none" stroke="#b5442e" strokeWidth={6} strokeDasharray="4 4" />
          <path d={`M${cx - 8},92 A9,9 0 1 1 ${cx + 8},92`} fill="none" stroke="#f3e6cc" strokeWidth={5} />
          <path d={`M${cx - 8},92 A9,9 0 1 1 ${cx + 8},92`} fill="none" stroke="#b5442e" strokeWidth={5} strokeDasharray="3.5 3.5" />
          <rect x={cx - 12} y={70} width={3} height={26} fill="#7c5a3c" />
          <rect x={cx + 9} y={70} width={3} height={26} fill="#7c5a3c" />
        </g>
      ))}
      <rect x={8} y={42} width={104} height={4} fill="#d6c6a6" />
      <rect x={14} y={14} width={14} height={28} fill="#efe4cc" />
      <rect x={12} y={14} width={18} height={3} fill="#d6c6a6" />
      <path d="M17,22 V30 a4,4 0 0 1 8,0 V22 Z" fill="#b5442e" opacity={0.7} />
      <path d="M16,14 C16,6 26,6 26,14 Z" fill="#efe4cc" />
    </g>
  ),
  tombouctou: () => (
    <g>
      <rect x={4} y={96} width={112} height={6} rx={2} fill="#e6c79c" />
      <path d="M8,96 V66 h96 V96 Z" fill="#b9824f" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${9 + i * 8},66 q3.5,-6 7,0 Z`} fill="#b9824f" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={14 + i * 16} y={68} width={4} height={28} fill="#a87445" />
      ))}
      {/* tour pyramidale et ses torons de bois */}
      <polygon points="66,96 98,96 92,26 72,26" fill="#a86f40" />
      {[34, 46, 58, 70, 82].map((y) => {
        const decalage = ((y - 26) / 70) * 6;
        return (
          <g key={y}>
            <rect x={70 - decalage} y={y} width={6} height={2} fill="#6b4423" />
            <rect x={88 + decalage} y={y} width={6} height={2} fill="#6b4423" />
            <rect x={78} y={y + 5} width={8} height={2} fill="#6b4423" />
          </g>
        );
      })}
      {Array.from({ length: 4 }, (_, i) => (
        <path key={i} d={`M${72 + i * 5},26 q2.5,-6 5,0 Z`} fill="#a86f40" />
      ))}
      <polygon points="20,96 36,96 33,52 23,52" fill="#ad7647" />
      {[60, 72].map((y) => (
        <rect key={y} x={21} y={y} width={14} height={2} fill="#6b4423" />
      ))}
      <path d="M48,96 V84 Q53,78 58,84 V96 Z" fill="#5d3a1f" />
    </g>
  ),
};

interface Props extends Omit<SVGProps<SVGSVGElement>, "viewBox"> {
  slug: string;
  ciel?: boolean; // dessine le fond de ciel
  titre?: string;
}

export function Monument({ slug, className, ciel = true, titre, style, ...reste }: Props) {
  const dessin = DESSINS[slug];
  if (!dessin) return null;
  const [haut, bas] = CIELS[slug] ?? ["#dfeefa", "#ffffff"];
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={titre ? "img" : undefined}
      aria-label={titre}
      aria-hidden={titre ? undefined : true}
      style={{ ["--ciel" as string]: ciel ? bas : "#fff", ...style }}
      {...reste}
    >
      <defs>
        <linearGradient id={`ciel-${slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={haut} />
          <stop offset="1" stopColor={bas} />
        </linearGradient>
        <linearGradient id="or-dome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5d66b" />
          <stop offset="0.55" stopColor="#e0aa2e" />
          <stop offset="1" stopColor="#b9811a" />
        </linearGradient>
      </defs>
      {ciel && (
        <>
          <rect width={120} height={120} fill={`url(#ciel-${slug})`} />
          <circle cx={98} cy={22} r={9} fill="#fff" opacity={0.55} />
          <rect y={100} width={120} height={20} fill={SOLS[slug] ?? "#e8dcc4"} />
        </>
      )}
      {dessin()}
    </svg>
  );
}
