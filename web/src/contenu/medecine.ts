// Médecine prophétique et herboristerie (contenu éditorial, pas encore relu par un professionnel de santé).
// Les textes prophétiques viennent des recueils vérifiés (data/themes/medecine.json) ; les informations de
// santé viennent d'autorités publiques (EMA/HMPC, EFSA, CDC, FDA, TGA, MSKCC, OMS) citées dans chaque fiche.
// Aucune dose n'est donnée : seuls un médecin ou un pharmacien peuvent conseiller une personne précise.

import type { Bilingue } from "@/i18n/langues";

export interface Source {
  titre: string;
  url: string;
}

export interface Fiche {
  id: string;
  icone: string;
  nom: Bilingue;
  arabe?: string;
  /** Identifiant d'un hadith de data/themes/medecine.json. */
  hadith?: string;
  tradition: Bilingue;
  science: Bilingue;
  precautions: Bilingue[];
  sources: Source[];
}

const EMA = (nom: string, slug: string): Source => ({ titre: `EMA / HMPC, ${nom}`, url: `https://www.ema.europa.eu/en/medicines/herbal/${slug}` });

/** Remèdes cités dans les hadiths. */
export const FICHES_SUNNA: Fiche[] = [
  {
    id: "miel",
    icone: "🍯",
    nom: { fr: "Le miel", en: "Honey" },
    arabe: "العَسَل",
    hadith: "miel",
    tradition: { fr: "Le Coran dit des abeilles qu'il sort de leur ventre une boisson aux couleurs variées, dans laquelle il y a une guérison pour les gens (sourate 16, verset 69). Le Prophète ﷺ l'a conseillé à un homme qui souffrait du ventre.", en: "The Qur'an says that from the bellies of bees comes a drink of varying colours in which there is healing for people (surah 16, verse 69). The Prophet ﷺ advised it for a man with stomach trouble." },
    science: { fr: "Le miel est un aliment. Il ne remplace pas un traitement prescrit.", en: "Honey is a food. It does not replace a prescribed treatment." },
    precautions: [
      { fr: "Jamais de miel avant l'âge de 12 mois, même un tout petit peu : il peut provoquer un botulisme du nourrisson.", en: "Never give honey to a baby under 12 months, not even a little: it can cause infant botulism." },
      { fr: "C'est un sucre : les personnes diabétiques en parlent à leur médecin.", en: "It is a sugar: people with diabetes should talk to their doctor." },
    ],
    sources: [{ titre: "CDC, botulisme", url: "https://www.cdc.gov/botulism/" }],
  },
  {
    id: "nigelle",
    icone: "🌑",
    nom: { fr: "La nigelle (habba sawda)", en: "Black seed (habba sawda)" },
    arabe: "الحَبَّة السَّوْداء",
    hadith: "habba",
    tradition: { fr: "Le Prophète ﷺ a dit que la graine noire contient une guérison pour toute maladie, sauf la mort.", en: "The Prophet ﷺ said that the black seed holds healing for every disease except death." },
    science: { fr: "Beaucoup d'études en laboratoire, mais les preuves chez l'humain restent limitées. La nigelle n'est pas un médicament autorisé.", en: "Many laboratory studies, but evidence in humans remains limited. Black seed is not an approved medicine." },
    precautions: [
      { fr: "Elle pourrait interagir avec certains médicaments (elle peut agir sur des enzymes du foie qui les transforment) : demande à ton pharmacien si tu suis un traitement.", en: "It may interact with some medicines (it can act on liver enzymes that process them): ask your pharmacist if you take a treatment." },
      { fr: "L'huile appliquée sur la peau peut donner des allergies ; à fortes doses chez l'animal, des atteintes du foie et des reins ont été observées.", en: "The oil on the skin can cause allergies; at high doses in animals, liver and kidney damage has been seen." },
    ],
    sources: [
      { titre: "MSKCC, Nigella sativa", url: "https://www.mskcc.org/cancer-care/integrative-medicine/herbs/nigella-sativa" },
      { titre: "NIH LiverTox", url: "https://www.ncbi.nlm.nih.gov/books/NBK547852/" },
    ],
  },
  {
    id: "talbina",
    icone: "🥣",
    nom: { fr: "La talbina (bouillie d'orge)", en: "Talbina (barley porridge)" },
    arabe: "التَّلْبِينَة",
    hadith: "talbina",
    tradition: { fr: "ʿÂʾicha la conseillait au malade et à la personne en deuil, en rapportant qu'elle apaise le cœur du malade et allège une partie de sa tristesse.", en: "ʿAʾisha recommended it for the sick and the grieving, reporting that it soothes the heart of the sick and relieves some of their sadness." },
    science: { fr: "L'orge contient des bêta-glucanes. L'Autorité européenne de sécurité des aliments a reconnu que 3 g par jour de bêta-glucanes d'orge font baisser le cholestérol LDL chez l'adulte.", en: "Barley contains beta-glucans. The European Food Safety Authority recognised that 3 g a day of barley beta-glucans lowers LDL cholesterol in adults." },
    precautions: [{ fr: "L'orge contient du gluten : à éviter en cas de maladie cœliaque.", en: "Barley contains gluten: avoid it with coeliac disease." }],
    sources: [{ titre: "EFSA, bêta-glucanes d'orge et cholestérol", url: "https://www.efsa.europa.eu/en/efsajournal/pub/2471" }],
  },
  {
    id: "dattes",
    icone: "🌴",
    nom: { fr: "Les dattes ʿajwa", en: "ʿAjwa dates" },
    arabe: "تَمْر العَجْوَة",
    hadith: "ajwa",
    tradition: { fr: "Le Prophète ﷺ a dit que celui qui mange chaque matin sept dattes ʿajwa ne sera atteint ce jour-là ni par le poison ni par la sorcellerie.", en: "The Prophet ﷺ said that whoever eats seven ʿajwa dates each morning will not be harmed that day by poison or magic." },
    science: { fr: "La datte est un fruit riche en fibres et en sucres. Ce hadith parle d'une protection, pas d'un antidote : en cas d'intoxication, on appelle les secours.", en: "Dates are a fruit rich in fibre and sugars. This hadith speaks of protection, not of an antidote: in case of poisoning, call emergency services." },
    precautions: [{ fr: "Les personnes diabétiques adaptent la quantité avec leur médecin.", en: "People with diabetes should adjust the amount with their doctor." }],
    sources: [],
  },
  {
    id: "olive",
    icone: "🫒",
    nom: { fr: "L'huile d'olive", en: "Olive oil" },
    arabe: "زَيْت الزَّيْتُون",
    hadith: "olive",
    tradition: { fr: "Le Prophète ﷺ a dit d'en assaisonner les plats et de s'en oindre, car elle vient d'un arbre béni.", en: "The Prophet ﷺ said to season food with it and anoint oneself with it, for it comes from a blessed tree." },
    science: { fr: "Une allégation de santé est autorisée en Europe : les polyphénols de l'olive contribuent à protéger les lipides du sang contre le stress oxydatif, pour une huile qui en contient assez et à raison de 20 g par jour.", en: "A health claim is authorised in Europe: olive polyphenols help protect blood lipids from oxidative stress, for an oil rich enough in them and at 20 g a day." },
    precautions: [{ fr: "C'est une graisse : elle remplace d'autres graisses plutôt que de s'y ajouter.", en: "It is a fat: it replaces other fats rather than adding to them." }],
    sources: [{ titre: "EFSA, polyphénols de l'olive", url: "https://www.efsa.europa.eu/en/efsajournal/pub/2033" }],
  },
  {
    id: "costus",
    icone: "🪵",
    nom: { fr: "Le costus (al-qust al-hindi)", en: "Costus (al-qust al-hindi)" },
    arabe: "القُسْط الهِنْدِي",
    hadith: "qust",
    tradition: { fr: "Le Prophète ﷺ a recommandé le costus indien, qui contient une guérison pour sept maladies, notamment à respirer en cas de mal de gorge.", en: "The Prophet ﷺ recommended Indian costus, which holds healing for seven diseases, including sniffing it for throat trouble." },
    science: { fr: "On l'identifie en général à la racine de Saussurea costus. Les études humaines sont rares.", en: "It is usually identified as the root of Saussurea costus. Human studies are rare." },
    precautions: [
      { fr: "Danger réel : des produits vendus sous ce nom ont été confondus avec des plantes à acide aristolochique, qui détruit les reins et provoque des cancers. L'agence australienne du médicament classe Saussurea parmi les plantes à risque de cette confusion.", en: "Real danger: products sold under this name have been mixed up with plants containing aristolochic acid, which destroys the kidneys and causes cancer. Australia's medicines agency lists Saussurea among plants at risk of this mix-up." },
      { fr: "N'achète jamais de racine ou de poudre sans traçabilité et analyse ; demande l'avis d'un pharmacien.", en: "Never buy root or powder without traceability and testing; ask a pharmacist." },
    ],
    sources: [
      { titre: "TGA (Australie), alerte Aristolochia", url: "https://www.tga.gov.au/news/safety-alerts/aristolochia-alert-practitioners" },
      { titre: "FDA, Import Alert 54-10", url: "https://www.accessdata.fda.gov/cms_ia/importalert_141.html" },
    ],
  },
  {
    id: "sene",
    icone: "🍃",
    nom: { fr: "Le séné (sana)", en: "Senna (sana)" },
    arabe: "السَّنَا",
    hadith: "sana",
    tradition: { fr: "Un hadith rapporté par Ibn Mâja recommande le séné et le sannût. Lis ses jugements : les savants ne sont pas tous d'accord sur sa chaîne.", en: "A hadith reported by Ibn Majah recommends senna and sannut. Read its gradings: scholars do not all agree on its chain." },
    science: { fr: "L'Agence européenne du médicament reconnaît les feuilles de séné pour la constipation occasionnelle, en usage court.", en: "The European Medicines Agency recognises senna leaf for occasional constipation, used short term." },
    precautions: [
      { fr: "Adultes et plus de 12 ans seulement, pas plus d'une semaine.", en: "Adults and over-12s only, for no more than one week." },
      { fr: "Interdit pendant la grossesse, l'allaitement, et en cas d'occlusion, de maladie inflammatoire de l'intestin, de douleur abdominale inexpliquée ou de déshydratation.", en: "Not during pregnancy, breastfeeding, or with bowel obstruction, inflammatory bowel disease, unexplained abdominal pain or dehydration." },
      { fr: "Un usage prolongé rend l'intestin paresseux et dépendant des laxatifs.", en: "Prolonged use makes the bowel lazy and dependent on laxatives." },
    ],
    sources: [EMA("Sennae folium", "sennae-folium")],
  },
  {
    id: "truffes",
    icone: "🍄",
    nom: { fr: "Les truffes du désert (kamʾa)", en: "Desert truffles (kamʾa)" },
    arabe: "الكَمْأَة",
    hadith: "kamaa",
    tradition: { fr: "Le Prophète ﷺ a dit que les truffes sont comme la manne et que leur eau est une guérison pour l'œil.", en: "The Prophet ﷺ said truffles are like manna and their water is a healing for the eye." },
    science: { fr: "Il n'existe pas de préparation validée pour les yeux à partir de truffes.", en: "There is no validated eye preparation made from truffles." },
    precautions: [{ fr: "Ne mets jamais un liquide non stérile dans l'œil : risque d'infection grave. Pour tout problème aux yeux, consulte.", en: "Never put a non-sterile liquid in the eye: risk of serious infection. For any eye problem, see a doctor." }],
    sources: [],
  },
  {
    id: "zamzam",
    icone: "💧",
    nom: { fr: "L'eau de Zamzam", en: "Zamzam water" },
    arabe: "مَاء زَمْزَم",
    hadith: "zamzam",
    tradition: { fr: "Le hadith dit que l'eau de Zamzam est pour ce pour quoi on la boit. Ses jugements varient selon les savants : lis-les.", en: "The hadith says Zamzam water is for whatever it is drunk for. Its gradings vary among scholars: read them." },
    science: { fr: "C'est une eau à boire avec une intention et des invocations ; elle ne remplace pas un traitement.", en: "It is water to drink with intention and supplication; it does not replace a treatment." },
    precautions: [{ fr: "Méfie-toi des bouteilles vendues sans origine claire : rapporte-la toi-même ou fais-la venir par une source sûre.", en: "Beware of bottles sold with no clear origin: bring it back yourself or get it from a trustworthy source." }],
    sources: [],
  },
  {
    id: "siwak",
    icone: "🪥",
    nom: { fr: "Le siwak", en: "The siwak" },
    arabe: "السِّوَاك",
    hadith: "siwak",
    tradition: { fr: "Le Prophète ﷺ a dit que s'il ne craignait pas de rendre les choses difficiles à sa communauté, il lui aurait ordonné le siwak à chaque prière.", en: "The Prophet ﷺ said that were it not too hard on his community, he would have ordered the siwak at every prayer." },
    science: { fr: "Bâton tiré de l'arbre Salvadora persica. Des études montrent qu'il réduit la plaque dentaire ; un rapport de consensus de l'OMS (2000) demandait davantage de recherches.", en: "A stick from the Salvadora persica tree. Studies show it reduces plaque; a WHO consensus report (2000) called for more research." },
    precautions: [{ fr: "Un usage trop vigoureux peut abîmer la gencive : frotte doucement et garde tes contrôles chez le dentiste.", en: "Too vigorous use can damage the gums: rub gently and keep your dental check-ups." }],
    sources: [{ titre: "Revue sur le siwak (Saudi Dental Journal, 2012)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3723367" }],
  },
];

/** Herboristerie générale : plantes sans texte prophétique précis, évaluées par l'Agence européenne du médicament. */
export const FICHES_PLANTES: Fiche[] = [
  {
    id: "thym",
    icone: "🌿",
    nom: { fr: "Le thym", en: "Thyme" },
    tradition: { fr: "Plante très utilisée en tisane dans les cuisines et les remèdes de grand-mère du Maghreb et d'ailleurs.", en: "A plant widely used in herbal teas in North African kitchens and home remedies, and elsewhere." },
    science: { fr: "Usage traditionnel reconnu par l'EMA contre la toux grasse liée au rhume.", en: "Traditional use recognised by the EMA for productive cough with colds." },
    precautions: [{ fr: "La plupart des préparations sont pour les plus de 12 ans ; consulte si la toux dure plus d'une semaine, avec fièvre, essoufflement ou crachats sales.", en: "Most preparations are for over-12s; see a doctor if the cough lasts over a week, with fever, breathlessness or discoloured sputum." }],
    sources: [EMA("Thymi herba", "thymi-herba")],
  },
  {
    id: "gingembre",
    icone: "🫚",
    nom: { fr: "Le gingembre", en: "Ginger" },
    tradition: { fr: "Le Coran mentionne une boisson mêlée de gingembre parmi les délices du Paradis (sourate 76, verset 17). C'est une description du Paradis, pas une prescription médicale.", en: "The Qur'an mentions a drink mixed with ginger among the delights of Paradise (surah 76, verse 17). This describes Paradise; it is not a medical prescription." },
    science: { fr: "L'EMA reconnaît la poudre de gingembre pour prévenir les nausées du mal des transports ; d'autres usages (ballonnements, perte d'appétit) sont traditionnels.", en: "The EMA recognises ginger powder to prevent motion-sickness nausea; other uses (bloating, loss of appetite) are traditional." },
    precautions: [{ fr: "Pas d'usage chez les moins de 18 ans selon la monographie ; allergies cutanées ou nausées possibles.", en: "Not for under-18s according to the monograph; skin allergy or nausea possible." }],
    sources: [EMA("Zingiberis rhizoma", "zingiberis-rhizoma")],
  },
  {
    id: "menthe",
    icone: "🌱",
    nom: { fr: "La menthe poivrée (huile)", en: "Peppermint (oil)" },
    tradition: { fr: "La menthe accompagne le thé et la digestion dans de nombreux pays musulmans.", en: "Mint goes with tea and digestion in many Muslim countries." },
    science: { fr: "L'EMA reconnaît l'huile de menthe poivrée par voie orale contre les spasmes, les ballonnements et les douleurs du ventre, surtout dans le syndrome de l'intestin irritable.", en: "The EMA recognises oral peppermint oil for cramps, bloating and stomach pain, especially in irritable bowel syndrome." },
    precautions: [{ fr: "Jamais chez l'enfant de moins de 2 ans ; certaines formes sont déconseillées jusqu'à 11 ou 18 ans. Une huile essentielle n'est pas une tisane : elle est très concentrée.", en: "Never for children under 2; some forms are not advised up to age 11 or 18. An essential oil is not a tea: it is highly concentrated." }],
    sources: [EMA("Menthae piperitae aetheroleum", "menthae-piperitae-aetheroleum")],
  },
  {
    id: "camomille",
    icone: "🌼",
    nom: { fr: "La camomille (matricaire)", en: "Chamomile (matricaria)" },
    tradition: { fr: "Tisane de tradition très ancienne pour les petits maux du ventre et l'apaisement.", en: "A very old herbal tea tradition for minor stomach troubles and soothing." },
    science: { fr: "Usage traditionnel reconnu par l'EMA pour les petits troubles digestifs, certaines irritations de la bouche et de la peau.", en: "Traditional use recognised by the EMA for minor digestive troubles and some mouth and skin irritations." },
    precautions: [{ fr: "Allergies possibles, parfois graves, surtout chez les personnes allergiques aux plantes de la famille des marguerites (astéracées). Consulte si les symptômes durent plus d'une semaine.", en: "Allergies are possible, sometimes severe, especially in people allergic to the daisy family (Asteraceae). See a doctor if symptoms last more than a week." }],
    sources: [EMA("Matricariae flos", "matricariae-flos")],
  },
];

export const REGLES_PLANTES: Bilingue[] = [
  { fr: "« Naturel » ne veut pas dire « sans danger » : une plante contient des substances actives.", en: "\"Natural\" does not mean \"safe\": a plant contains active substances." },
  { fr: "Signale à ton médecin et à ton pharmacien toutes les plantes que tu prends : certaines changent l'effet des médicaments.", en: "Tell your doctor and pharmacist about every plant you take: some change how medicines work." },
  { fr: "Grossesse, allaitement, enfants, personnes âgées, maladies chroniques : demande toujours un avis avant.", en: "Pregnancy, breastfeeding, children, elderly people, chronic illness: always ask for advice first." },
  { fr: "Achète en pharmacie ou chez un herboriste sérieux, avec le nom latin de la plante sur l'étiquette.", en: "Buy from a pharmacy or a reputable herbalist, with the plant's Latin name on the label." },
  { fr: "N'arrête jamais un traitement prescrit pour le remplacer par une plante.", en: "Never stop a prescribed treatment to replace it with a plant." },
];

export const PRINCIPES: { icone: string; titre: Bilingue; texte: Bilingue }[] = [
  { icone: "🤲", titre: { fr: "La guérison vient d'Allah", en: "Healing comes from Allah" }, texte: { fr: "Le remède est un moyen ; c'est Allah qui guérit. Se soigner n'est pas contraire à la confiance en Lui.", en: "A remedy is a means; it is Allah who heals. Seeking treatment does not contradict trust in Him." } },
  { icone: "🩺", titre: { fr: "Se soigner auprès des gens compétents", en: "Seek care from competent people" }, texte: { fr: "Le Prophète ﷺ s'est fait soigner et a payé celui qui lui a posé des ventouses. Le médecin fait partie des moyens qu'Allah a mis à notre disposition.", en: "The Prophet ﷺ received treatment and paid the one who cupped him. The doctor is among the means Allah has given us." } },
  { icone: "📚", titre: { fr: "Une question débattue par les savants", en: "A question scholars have debated" }, texte: { fr: "Certains savants considèrent les conseils médicaux des hadiths comme une révélation, d'autres comme la médecine connue à l'époque. Les deux positions existent depuis longtemps ; renseigne-toi auprès de savants de confiance.", en: "Some scholars see the medical advice in hadiths as revelation, others as the medicine known at the time. Both views are long-standing; ask trusted scholars." } },
  { icone: "📖", titre: { fr: "Le Coran, guérison pour les cœurs", en: "The Qur'an, a healing for hearts" }, texte: { fr: "La roqya (lecture du Coran et des invocations sur le malade) est une sunna. Elle accompagne les soins, elle ne les remplace pas.", en: "Ruqya (reciting the Qur'an and supplications over the sick) is a sunna. It goes with care, it does not replace it." } },
];

export const HIJAMA = {
  quoi: { fr: "La hijama consiste à poser des ventouses sur la peau. Dans la forme « humide », de petites incisions sont faites pour retirer un peu de sang. Le Prophète ﷺ s'est fait poser des ventouses et en a parlé comme d'un remède.", en: "Hijama means placing cups on the skin. In the \"wet\" form, small incisions are made to draw a little blood. The Prophet ﷺ was cupped and spoke of it as a remedy." },
  science: { fr: "Quelques essais trouvent un effet sur certaines douleurs (cou, dos), mais la plupart sont de faible qualité. Les preuves ne permettent pas de dire qu'elle soigne d'autres maladies.", en: "Some trials find an effect on certain pains (neck, back), but most are of low quality. The evidence does not show it treats other diseases." },
  loi: { fr: "En France, une décision de justice relayée par la presse médicale a rappelé que la hijama avec incisions ne peut être réalisée que par des médecins, et les agences régionales de santé alertent sur ses risques. Les règles changent d'un pays à l'autre : renseigne-toi sur celles du tien.", en: "In France, a court decision reported by the medical press confirmed that wet cupping with incisions may only be performed by doctors, and regional health agencies warn about its risks. Rules differ by country: check yours." },
  pourquoiPasTuto: { fr: "Tu ne trouveras ici aucun tutoriel pour faire des incisions toi-même. Couper la peau expose à l'infection, aux cicatrices, à la transmission de maladies par le sang et aux malaises. Ce n'est pas un geste qui s'apprend dans une application : il demande une formation encadrée, du matériel stérile et un cadre légal.", en: "You will find no tutorial here for making incisions yourself. Cutting the skin risks infection, scars, blood-borne disease and fainting. It is not something learned in an app: it requires supervised training, sterile equipment and a legal framework." },
  seance: [
    { fr: "Un entretien sur ta santé, tes traitements et tes allergies, avec une prise de tension.", en: "A conversation about your health, treatments and allergies, with a blood pressure check." },
    { fr: "Le praticien se lave les mains, met des gants neufs et ouvre devant toi du matériel stérile à usage unique.", en: "The practitioner washes hands, puts on new gloves and opens sterile single-use equipment in front of you." },
    { fr: "La peau est désinfectée, les ventouses sont posées quelques minutes, puis retirées.", en: "The skin is disinfected, the cups are placed for a few minutes, then removed." },
    { fr: "Les petites plaies sont nettoyées et protégées ; tous les déchets partent dans des conteneurs spéciaux.", en: "The small wounds are cleaned and covered; all waste goes into special containers." },
    { fr: "On te donne des consignes : garder la zone propre, surveiller rougeur, chaleur ou fièvre, et consulter si elles apparaissent.", en: "You get instructions: keep the area clean, watch for redness, warmth or fever, and see a doctor if they appear." },
  ] as Bilingue[],
  contreIndications: [
    { fr: "Traitement qui fluidifie le sang (anticoagulants, antiagrégants) ou trouble de la coagulation.", en: "Blood-thinning treatment (anticoagulants, antiplatelets) or a clotting disorder." },
    { fr: "Anémie, grande fatigue, tension trop basse, malaises fréquents.", en: "Anaemia, severe fatigue, very low blood pressure, frequent fainting." },
    { fr: "Grossesse.", en: "Pregnancy." },
    { fr: "Diabète mal équilibré, problèmes de cicatrisation, immunité affaiblie.", en: "Poorly controlled diabetes, healing problems, weakened immunity." },
    { fr: "Maladie du cœur, cancer, maladie grave en cours : avis du médecin obligatoire.", en: "Heart disease, cancer, ongoing serious illness: a doctor's opinion is a must." },
    { fr: "Peau abîmée, infectée ou avec des varices à l'endroit prévu ; enfants.", en: "Damaged, infected skin or varicose veins at the site; children." },
  ] as Bilingue[],
  choisir: [
    { fr: "Le praticien a-t-il le droit de faire ce geste dans ton pays ? Pose la question, simplement.", en: "Is the practitioner legally allowed to do this in your country? Just ask." },
    { fr: "Le matériel est-il neuf, stérile, emballé, ouvert devant toi, puis jeté ?", en: "Is the equipment new, sterile, sealed, opened in front of you, then thrown away?" },
    { fr: "Te demande-t-il tes traitements et tes antécédents ? Te dit-il d'en parler à ton médecin si besoin ?", en: "Do they ask about your treatments and history? Do they tell you to talk to your doctor if needed?" },
    { fr: "Fuis celui qui promet de tout guérir ou te demande d'arrêter un traitement.", en: "Avoid anyone who promises to cure everything or asks you to stop a treatment." },
  ] as Bilingue[],
  apprendre: { fr: "Si tu veux en faire ton métier, commence par les études de santé qui y donnent légalement accès dans ton pays (en France : la médecine). Les formations courtes vendues en ligne ne donnent pas ce droit.", en: "If you want to make it your profession, start with the health studies that legally give access to it in your country (in France: medicine). Short courses sold online do not give that right." },
  sources: [
    { titre: "Revue systématique sur la hijama humide (PubMed 27557333)", url: "https://pubmed.ncbi.nlm.nih.gov/27557333/" },
  ] as Source[],
};
