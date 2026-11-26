import type { Categorie } from "@/lib/quete/types";

export const STYLE_CATEGORIE: Record<Categorie, { emoji: string; degrade: string }> = {
  coran: { emoji: "📖", degrade: "from-emeraude to-[#0b4f4a]" },
  hadith: { emoji: "📜", degrade: "from-[#b07f1c] to-[#6e4f0d]" },
  sira: { emoji: "🌴", degrade: "from-[#c25e33] to-[#7c3416]" },
  pratique: { emoji: "🕌", degrade: "from-nuit-claire to-nuit" },
  histoire: { emoji: "🏛️", degrade: "from-[#7a58b0] to-[#432d6b]" },
  comportement: { emoji: "💚", degrade: "from-[#2f8f5b] to-[#1c5e3a]" },
  vocabulaire: { emoji: "🔤", degrade: "from-[#2479b8] to-[#154c74]" },
};

export const ICONES_BADGES: Record<string, string> = {
  pas: "👣",
  etoile: "⭐",
  flamme: "🔥",
  livre: "📚",
  lampe: "🪔",
  boussole: "🧭",
  chameau: "🐪",
  caravane: "🐫",
  croissant: "🌙",
  coran: "📖",
  plume: "🪶",
  palmier: "🌴",
  coeur: "💚",
};
