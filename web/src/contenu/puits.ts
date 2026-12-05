// Guide « construire un puits » (contenu éditorial, à faire relire). Chiffres tirés des sources citées :
// WaterAid (Technical brief Hand-dug wells, 2013), OMS (fiche technique « puits creusé avec pompe à main »,
// 2020 ; notes techniques pour les urgences), OMS via OpenLearn (distances), FAO, RWSN / Danert (coûts).
// Un puits engage la santé de toute une communauté : ce guide aide à comprendre et à bien choisir ses
// partenaires, il ne remplace ni un hydrogéologue ni une entreprise qualifiée.

import type { Bilingue } from "@/i18n/langues";

export interface EtapePuits {
  id: string;
  icone: string;
  titre: Bilingue;
  points: Bilingue[];
  attention?: Bilingue;
}

export const ETAPES_PUITS: EtapePuits[] = [
  {
    id: "besoin",
    icone: "🤝",
    titre: { fr: "Partir du besoin de la communauté", en: "Start from the community's need" },
    points: [
      { fr: "Un puits réussi est un puits qui fonctionne encore dans dix ans. Avant de creuser, on décide avec les habitants qui gérera le point d'eau, comment l'entretien sera payé et qui saura réparer la pompe.", en: "A successful well is one that still works ten years later. Before digging, decide with the residents who will manage the water point, how upkeep will be paid for and who can repair the pump." },
      { fr: "On prévient les autorités locales de l'eau : beaucoup de pays imposent une déclaration, des normes ou des distances.", en: "Inform the local water authorities: many countries require a declaration, standards or set distances." },
      { fr: "Un comité de l'eau et une petite caisse de réparation sont la meilleure garantie de durée.", en: "A water committee and a small repair fund are the best guarantee of durability." },
    ],
  },
  {
    id: "technique",
    icone: "🛠️",
    titre: { fr: "Choisir la technique", en: "Choose the technique" },
    points: [
      { fr: "Puits creusé à la main : adapté aux argiles, sables et graviers, avec seulement de petits blocs. Profondeur d'environ 5 m à plus de 20 m. On creuse sur environ 1,5 m de diamètre pour obtenir un puits d'environ 1,2 m une fois revêtu.", en: "Hand-dug well: suited to clays, sands and gravels with only small boulders. Depth from about 5 m to over 20 m. Dig about 1.5 m wide to get a well of about 1.2 m inside once lined." },
      { fr: "Avantages : matériaux bon marché, artisans locaux, bons débits en général. Inconvénients : lent à construire, risque d'effondrement sans soutènement, profondeur limitée, contamination s'il n'est pas couvert.", en: "Pros: cheap materials, local artisans, generally good yields. Cons: slow to build, risk of collapse without support, limited depth, contamination if not covered." },
      { fr: "Forage manuel : selon le lieu, la technique et le sous-sol, de 20 $ à environ 3 000 $.", en: "Manual drilling: depending on location, technique and ground, from $20 to about $3,000." },
      { fr: "Forage mécanique avec pompe : plus profond et plus sûr pour la qualité de l'eau, mais plus cher. Une étude citée dans un rapport sur les coûts de l'eau donne un coût moyen de 5 788 $ pour un forage de 31 m et de 12 779 $ pour 55 m.", en: "Machine-drilled borehole with pump: deeper and safer for water quality, but more expensive. A study cited in a report on water supply costs gives a mean cost of $5,788 for a 31 m borehole and $12,779 for 55 m." },
    ],
  },
  {
    id: "emplacement",
    icone: "📍",
    titre: { fr: "Choisir l'emplacement", en: "Choose the location" },
    points: [
      { fr: "Faire étudier le terrain (hydrogéologie) : la présence et la profondeur de l'eau ne se devinent pas.", en: "Have the ground surveyed (hydrogeology): the presence and depth of water cannot be guessed." },
      { fr: "Éloigner le puits des latrines et des sources de pollution : jamais moins de 15 m, et 30 à 50 m recommandés. Le puits ne doit pas être en contrebas d'une latrine.", en: "Keep the well away from latrines and pollution: never less than 15 m, with 30 to 50 m recommended. The well should not be downhill of a latrine." },
      { fr: "Éloigner aussi les enclos à animaux, les décharges et les lieux de lessive ; une clôture, idéalement à 15 m, garde les animaux à distance.", en: "Also keep animal pens, dumps and washing areas away; a fence, ideally 15 m from the well, keeps animals out." },
    ],
  },
  {
    id: "creuser",
    icone: "⛏️",
    titre: { fr: "Creuser en sécurité", en: "Dig safely" },
    points: [
      { fr: "Les anneaux de béton préfabriqués, qui descendent à mesure qu'on creuse, sont la méthode la plus sûre ; ils s'imposent en terrain instable.", en: "Pre-cast concrete rings, which sink as digging goes on, are the safest method; they are a must in unstable ground." },
      { fr: "Ne jamais creuser sous le niveau de l'eau tant que le revêtement définitif ne va pas de ce niveau jusqu'à la surface.", en: "Never dig below the water table until the permanent lining runs from it up to the surface." },
      { fr: "On creuse souvent en saison sèche, quand l'eau est la plus basse ; mais le puits doit être revêtu avant la remontée des eaux.", en: "Digging is often done in the dry season, when water is lowest; but the well must be lined before the water rises." },
      { fr: "Sur le chantier : soutènement provisoire, siège de descente avec frein, trousse de secours, et compresseur placé pour que ses fumées n'entrent pas dans le puits.", en: "On site: temporary support, a bosun's chair with a brake, a first-aid kit, and a compressor placed so its fumes cannot enter the well." },
    ],
    attention: { fr: "Un puits est un espace confiné : effondrement, chute et manque d'air peuvent tuer. Ce travail se confie à des puisatiers expérimentés et équipés.", en: "A well is a confined space: collapse, falls and lack of air can kill. This work belongs to experienced, equipped well diggers." },
  },
  {
    id: "revetement",
    icone: "🧱",
    titre: { fr: "Revêtir et protéger le puits", en: "Line and protect the well" },
    points: [
      { fr: "Revêtements possibles : béton coulé sur place, anneaux préfabriqués, maçonnerie de briques cuites ou de blocs au-dessus de l'eau.", en: "Possible linings: concrete cast in place, pre-cast rings, masonry of fired bricks or blocks above the water." },
      { fr: "Au fond, une couche de gravier empêche le sable fin d'entrer ; derrière les anneaux, du gravier ajoute du stockage et filtre les limons.", en: "At the bottom, a gravel layer keeps fine sand out; behind the rings, gravel adds storage and filters silt." },
      { fr: "Les 3 premiers mètres sous la surface sont rendus étanches (argile damée ou béton) pour empêcher l'eau sale de s'infiltrer.", en: "The top 3 metres below ground are sealed (puddled clay or concrete) to stop dirty water seeping in." },
    ],
  },
  {
    id: "surface",
    icone: "🏗️",
    titre: { fr: "Construire la margelle et l'aire de propreté", en: "Build the headwall and apron" },
    points: [
      { fr: "La margelle dépasse d'environ 1 m au-dessus du sol.", en: "The headwall rises about 1 m above the ground." },
      { fr: "Une dalle d'au moins 1 m de large tout autour, en béton de 75 à 100 mm, de préférence armé, en pente avec un rebord.", en: "An apron at least 1 m wide all round, in concrete 75 to 100 mm thick, preferably reinforced, sloping and with a rim." },
      { fr: "Un caniveau d'au moins 4 m conduit l'eau perdue vers un puisard, un abreuvoir ou un potager.", en: "A drain at least 4 m long carries spilt water to a soakaway, a trough or a vegetable garden." },
      { fr: "Le puits est fermé par une dalle, avec une trappe d'inspection qui se verrouille.", en: "The well is closed with a cover slab and a lockable inspection hatch." },
    ],
  },
  {
    id: "pompe",
    icone: "🚰",
    titre: { fr: "Choisir le moyen de puiser", en: "Choose how to draw water" },
    points: [
      { fr: "Seau et treuil au-dessus d'une ouverture, pompe à corde ou pompe à main.", en: "Bucket and windlass over an opening, rope pump or hand pump." },
      { fr: "Une pompe à main suppose une nappe à 6 m au plus pour un puits creusé ; un puits équipé d'une pompe peut servir environ 300 personnes.", en: "A hand pump on a dug well needs a water table no deeper than 6 m; a well with a hand pump can serve about 300 people." },
      { fr: "Le choix dépend du débit et de la capacité de la communauté à payer l'entretien et les pièces.", en: "The choice depends on yield and on the community's ability to pay for upkeep and spare parts." },
    ],
  },
  {
    id: "desinfecter",
    icone: "🧪",
    titre: { fr: "Désinfecter et faire analyser l'eau", en: "Disinfect and test the water" },
    points: [
      { fr: "Tout puits neuf est désinfecté avant usage, en brossant aussi les parois.", en: "Every new well is disinfected before use, including scrubbing the walls." },
      { fr: "Avant la désinfection au chlore, l'eau doit être assez claire : une turbidité inférieure à 5 NTU est visée.", en: "Before chlorination the water must be clear enough: a turbidity below 5 NTU is the target." },
      { fr: "Faire analyser l'eau par un laboratoire avant de la déclarer potable, puis régulièrement.", en: "Have the water tested by a laboratory before declaring it drinkable, then regularly." },
    ],
    attention: { fr: "Le chlore se manipule avec des protections. Si l'on doit descendre dans le puits pendant la désinfection, il faut une tenue de protection, un appareil respiratoire et une ventilation forte.", en: "Chlorine is handled with protection. If someone must go down during disinfection, they need protective clothing, breathing apparatus and strong ventilation." },
  },
  {
    id: "durer",
    icone: "🔁",
    titre: { fr: "Faire durer le puits", en: "Make the well last" },
    points: [
      { fr: "Inspections régulières : latrine à moins de 30 m ? eau stagnante près de la dalle ? caniveau abîmé ? couvercle mal fermé ?", en: "Regular inspections: a latrine within 30 m? standing water near the apron? a damaged drain? a badly closed cover?" },
      { fr: "Réparer vite : une fissure dans la dalle laisse entrer la saleté dans l'eau.", en: "Repair quickly: a crack in the apron lets dirt into the water." },
      { fr: "Former un ou deux habitants à l'entretien de la pompe et garder des pièces de rechange.", en: "Train one or two residents to maintain the pump and keep spare parts." },
    ],
  },
  {
    id: "financer",
    icone: "💚",
    titre: { fr: "Financer un puits comme sadaqa jariya", en: "Funding a well as sadaqa jariya" },
    points: [
      { fr: "Choisir une organisation déclarée, qui publie ses comptes et ses rapports.", en: "Choose a registered organisation that publishes its accounts and reports." },
      { fr: "Demander : l'étude du terrain, la technique prévue, la distance aux latrines, l'analyse de l'eau, le plan d'entretien, des photos et la position GPS.", en: "Ask for: the ground survey, the planned technique, the distance to latrines, the water test, the maintenance plan, photos and the GPS position." },
      { fr: "Préférer un projet qui prévoit l'entretien sur plusieurs années plutôt que le seul creusement.", en: "Prefer a project that plans maintenance over several years rather than digging alone." },
    ],
  },
];

export const SOURCES_PUITS = [
  { titre: "WaterAid, Technical brief: Hand-dug wells (2013)", url: "https://www.pseau.org/outils/ouvrages/wateraid_hand_dug_wells_2013.pdf" },
  { titre: "OMS, fiche technique : puits creusé avec pompe à main (2020)", url: "https://www.who.int/docs/default-source/wash-documents/sanitary-inspection-packages/2-tfs-dug-well-with-hand-pump-d-200506.pdf" },
  { titre: "OpenLearn (d'après l'OMS) : protection des puits", url: "https://www.open.edu/openlearncreate/mod/oucontent/view.php?id=202&section=1.5.2" },
  { titre: "OMS / WEDC, notes techniques : nettoyer et désinfecter les puits", url: "https://wedc-knowledge.lboro.ac.uk/resources/who_notes/WHO_TNE_ALL.pdf" },
  { titre: "FAO, protection de la qualité de l'eau des puits", url: "https://www.fao.org/4/x5567e/x5567e09.htm" },
  { titre: "Danert, RWSN (2009) : forages manuels", url: "https://pt.ircwash.org/sites/default/files/Danert-2009-Realizing.pdf" },
  { titre: "Rapport sur les coûts des systèmes d'eau (DFID)", url: "https://assets.publishing.service.gov.uk/media/5cd99a52ed915d5c77c18a10/562_Urban_Water_Supply_Costs.pdf" },
];

export const IDEES_JARIYA: { icone: string; titre: Bilingue; texte: Bilingue }[] = [
  { icone: "💧", titre: { fr: "L'eau", en: "Water" }, texte: { fr: "Participer à un puits, à une fontaine ou à une citerne, ou simplement offrir de l'eau là où elle manque.", en: "Contribute to a well, a fountain or a cistern, or simply give water where it is lacking." } },
  { icone: "📚", titre: { fr: "Une science utile", en: "Useful knowledge" }, texte: { fr: "Enseigner ce que tu sais, partager un bon livre, aider quelqu'un à apprendre à lire le Coran.", en: "Teach what you know, share a good book, help someone learn to read the Qur'an." } },
  { icone: "📖", titre: { fr: "Un mushaf", en: "A mushaf" }, texte: { fr: "Offrir un Coran à une mosquée, une école ou une personne qui n'en a pas.", en: "Give a Qur'an to a mosque, a school or someone who has none." } },
  { icone: "🌳", titre: { fr: "Planter", en: "Planting" }, texte: { fr: "Planter un arbre fruitier ou soutenir un jardin partagé : chaque fruit mangé compte.", en: "Plant a fruit tree or support a shared garden: every fruit eaten counts." } },
  { icone: "🕌", titre: { fr: "Une mosquée", en: "A mosque" }, texte: { fr: "Participer à la construction ou à l'entretien d'une mosquée ou d'une salle de prière.", en: "Contribute to building or maintaining a mosque or prayer room." } },
  { icone: "🏠", titre: { fr: "Un toit pour le voyageur", en: "Shelter for the traveller" }, texte: { fr: "Soutenir un lieu d'accueil pour les personnes de passage ou sans abri.", en: "Support a shelter for travellers or homeless people." } },
  { icone: "🤲", titre: { fr: "Un enfant vertueux", en: "A righteous child" }, texte: { fr: "Éduquer ses enfants dans le bien, ou parrainer l'éducation d'un orphelin.", en: "Raise your children in goodness, or sponsor an orphan's education." } },
  { icone: "🔗", titre: { fr: "Partager cette application", en: "Sharing this app" }, texte: { fr: "Chaque personne qui apprend une invocation grâce à toi peut devenir une part de ta récompense.", en: "Everyone who learns a supplication thanks to you can become part of your reward." } },
];
