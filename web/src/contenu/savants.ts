import type { Bilingue } from "@/i18n/langues";

// Biographies courtes. Contenu éditorial (pas un texte sacré) : faits historiques établis,
// rédigés prudemment. Statut : pas encore relu par le comité (affiché dans l'application).
// Dates : H = calendrier hégirien, puis l'équivalent grégorien.

export interface Savant {
  id: string;
  nom: Bilingue;
  nomAr: string;
  dates: Bilingue;
  bio: Bilingue;
  oeuvres?: Bilingue;
}

export const SAVANTS: Record<string, Savant> = {
  "ibn-abbas": {
    id: "ibn-abbas",
    nom: { fr: "Abdallah ibn Abbas", en: "Abdullah ibn Abbas" },
    nomAr: "عبد الله بن عباس",
    dates: { fr: "Mort en 68 H (687), à Taïf", en: "Died 68 AH (687), in Ta'if" },
    bio: {
      fr: "Cousin du Prophète ﷺ et l'un de ses Compagnons. Il était encore jeune à la mort du Prophète ﷺ, puis il a consacré sa vie à apprendre auprès des autres Compagnons. On le surnomme « l'interprète du Coran » (Turjuman al-Qur'an) tant son explication du Livre a marqué les générations suivantes.",
      en: "A cousin of the Prophet ﷺ and one of his Companions. He was still young when the Prophet ﷺ passed away, and then devoted his life to learning from the other Companions. He is called \"the interpreter of the Qur'an\" (Turjuman al-Qur'an), so deeply did his explanation of the Book shape later generations.",
    },
  },
  malik: {
    id: "malik",
    nom: { fr: "L'imam Malik ibn Anas", en: "Imam Malik ibn Anas" },
    nomAr: "مالك بن أنس",
    dates: { fr: "93 à 179 H (711 à 795), Médine", en: "93 to 179 AH (711 to 795), Medina" },
    bio: {
      fr: "Né et mort à Médine, il y a enseigné toute sa vie, d'où son titre d'« imam de la demeure de l'Hégire » (imam Dar al-Hijra). Son école de jurisprudence, l'école malikite, est aujourd'hui la plus suivie en Afrique du Nord et en Afrique de l'Ouest.",
      en: "Born and buried in Medina, he taught there all his life, hence his title \"imam of the abode of the Hijra\" (imam Dar al-Hijra). His school of jurisprudence, the Maliki school, is today the most followed in North and West Africa.",
    },
    oeuvres: { fr: "Al-Muwatta', l'un des premiers grands recueils de hadiths et de jurisprudence.", en: "Al-Muwatta', one of the first great collections of hadith and jurisprudence." },
  },
  nawawi: {
    id: "nawawi",
    nom: { fr: "L'imam an-Nawawi", en: "Imam an-Nawawi" },
    nomAr: "يحيى بن شرف النووي",
    dates: { fr: "631 à 676 H (1233 à 1277), Nawa et Damas", en: "631 to 676 AH (1233 to 1277), Nawa and Damascus" },
    bio: {
      fr: "Yahya ibn Sharaf an-Nawawi est né à Nawa, un village au sud de Damas, d'où son nom. Arrivé jeune à Damas pour étudier, il y est devenu l'un des plus grands savants de l'école chaféite, spécialiste du hadith et de la jurisprudence. Il a enseigné à la Dar al-Hadith al-Ashrafiyya de Damas. Il est mort à Nawa vers l'âge de 45 ans, et ses livres sont encore lus partout dans le monde musulman.",
      en: "Yahya ibn Sharaf an-Nawawi was born in Nawa, a village south of Damascus, hence his name. He came to Damascus young to study and became one of the greatest scholars of the Shafi'i school, a specialist in hadith and jurisprudence. He taught at the Dar al-Hadith al-Ashrafiyya in Damascus. He died in Nawa at around 45, and his books are still read throughout the Muslim world.",
    },
    oeuvres: {
      fr: "Les Quarante hadiths (al-Arba'un), Riyad as-Salihin (Les Jardins des vertueux), al-Adhkar (les invocations), et un célèbre commentaire du Sahih de Muslim.",
      en: "The Forty Hadith (al-Arba'un), Riyad as-Salihin (The Gardens of the Righteous), al-Adhkar (invocations), and a famous commentary on Sahih Muslim.",
    },
  },
  "ibn-kathir": {
    id: "ibn-kathir",
    nom: { fr: "Ibn Kathir", en: "Ibn Kathir" },
    nomAr: "ابن كثير",
    dates: { fr: "701 à 774 H (1301 à 1373), Damas", en: "701 to 774 AH (1301 to 1373), Damascus" },
    bio: {
      fr: "Savant de Damas, à la fois exégète, spécialiste du hadith et historien. Son explication du Coran, qui s'appuie sur le Coran lui-même, les hadiths et les paroles des Compagnons, est l'une des plus lues au monde.",
      en: "A scholar of Damascus who was at once a Qur'an commentator, a hadith specialist and a historian. His explanation of the Qur'an, which relies on the Qur'an itself, hadiths and the words of the Companions, is one of the most widely read in the world.",
    },
    oeuvres: { fr: "Tafsir al-Qur'an al-'Azim, et al-Bidaya wa an-Nihaya (une grande histoire du monde).", en: "Tafsir al-Qur'an al-'Azim, and al-Bidaya wa an-Nihaya (a great world history)." },
  },
  "abou-hanifa": {
    id: "abou-hanifa",
    nom: { fr: "L'imam Abou Hanifa", en: "Imam Abu Hanifa" },
    nomAr: "أبو حنيفة النعمان",
    dates: { fr: "80 à 150 H (699 à 767), Koufa et Bagdad", en: "80 to 150 AH (699 to 767), Kufa and Baghdad" },
    bio: {
      fr: "An-Nu'man ibn Thabit, dit Abou Hanifa, est né à Koufa où il était aussi commerçant. Il est à l'origine de l'école hanafite, aujourd'hui l'une des plus suivies au monde. Il est mort à Bagdad.",
      en: "An-Nu'man ibn Thabit, known as Abu Hanifa, was born in Kufa, where he was also a merchant. He is the founder of the Hanafi school, today one of the most followed in the world. He died in Baghdad.",
    },
  },
  asim: {
    id: "asim",
    nom: { fr: "'Asim ibn Abi an-Najud", en: "'Asim ibn Abi an-Najud" },
    nomAr: "عاصم بن أبي النجود",
    dates: { fr: "Mort en 127 H (745), Koufa", en: "Died 127 AH (745), Kufa" },
    bio: {
      fr: "Maître de la récitation du Coran à Koufa, il compte parmi les sept grands lecteurs. La lecture transmise par son élève Hafs (« Hafs 'an 'Asim ») est aujourd'hui la plus répandue dans le monde.",
      en: "A master of Qur'an recitation in Kufa, he is one of the seven great readers. The reading transmitted by his student Hafs (\"Hafs 'an 'Asim\") is the most widespread in the world today.",
    },
  },
  "ahmad-ibn-hanbal": {
    id: "ahmad-ibn-hanbal",
    nom: { fr: "L'imam Ahmad ibn Hanbal", en: "Imam Ahmad ibn Hanbal" },
    nomAr: "أحمد بن حنبل",
    dates: { fr: "164 à 241 H (780 à 855), Bagdad", en: "164 to 241 AH (780 to 855), Baghdad" },
    bio: {
      fr: "Né et mort à Bagdad, il a voyagé dans tout le monde musulman pour collecter les hadiths. Il est resté célèbre pour sa fermeté et sa patience lors des épreuves qu'il a subies. L'école hanbalite porte son nom.",
      en: "Born and buried in Baghdad, he travelled across the Muslim world to collect hadiths. He is remembered for his firmness and patience through the trials he endured. The Hanbali school bears his name.",
    },
    oeuvres: { fr: "Al-Musnad, un immense recueil de hadiths classés par Compagnon.", en: "Al-Musnad, a vast hadith collection arranged by Companion." },
  },
  razi: {
    id: "razi",
    nom: { fr: "Abou Bakr ar-Razi", en: "Abu Bakr ar-Razi" },
    nomAr: "أبو بكر الرازي",
    dates: { fr: "Vers 865 à 925, Rayy et Bagdad", en: "c. 865 to 925, Rayy and Baghdad" },
    bio: {
      fr: "Médecin né à Rayy (près de l'actuelle Téhéran), il a dirigé des hôpitaux (bimaristans) à Rayy et à Bagdad. Il est l'un des premiers à avoir distingué clairement la variole de la rougeole. Ses livres ont été traduits en latin et étudiés en Europe pendant des siècles.",
      en: "A physician born in Rayy (near today's Tehran), he ran hospitals (bimaristans) in Rayy and Baghdad. He was one of the first to clearly tell smallpox apart from measles. His books were translated into Latin and studied in Europe for centuries.",
    },
    oeuvres: { fr: "Al-Hawi, une immense encyclopédie médicale.", en: "Al-Hawi, a vast medical encyclopedia." },
  },
  shafii: {
    id: "shafii",
    nom: { fr: "L'imam ash-Shafi'i", en: "Imam ash-Shafi'i" },
    nomAr: "محمد بن إدريس الشافعي",
    dates: { fr: "150 à 204 H (767 à 820), Gaza, Médine, Le Caire", en: "150 to 204 AH (767 to 820), Gaza, Medina, Cairo" },
    bio: {
      fr: "Né à Gaza, il a étudié à La Mecque puis à Médine auprès de l'imam Malik, avant de s'installer en Égypte, où il est mort et repose aujourd'hui au Caire. L'école chaféite porte son nom.",
      en: "Born in Gaza, he studied in Mecca and then in Medina under Imam Malik, before settling in Egypt, where he died; he rests today in Cairo. The Shafi'i school bears his name.",
    },
    oeuvres: { fr: "Ar-Risala, considéré comme le premier ouvrage sur les fondements de la jurisprudence (usul al-fiqh).", en: "Ar-Risala, regarded as the first work on the principles of jurisprudence (usul al-fiqh)." },
  },
  "fatima-al-fihriyya": {
    id: "fatima-al-fihriyya",
    nom: { fr: "Fatima al-Fihriyya", en: "Fatima al-Fihriyya" },
    nomAr: "فاطمة الفهرية",
    dates: { fr: "IXe siècle, Kairouan puis Fès", en: "9th century, Kairouan then Fez" },
    bio: {
      fr: "Originaire de Kairouan (Tunisie), elle s'installe à Fès avec sa famille. Avec l'héritage reçu de son père, elle fonde en 859 la mosquée al-Qarawiyyin, qui deviendra un immense lieu d'enseignement. Sa sœur Maryam fonde de son côté la mosquée des Andalous.",
      en: "Originally from Kairouan (Tunisia), she settled in Fez with her family. With the inheritance she received from her father, she founded the al-Qarawiyyin mosque in 859, which became a great centre of learning. Her sister Maryam founded the Andalusian mosque.",
    },
  },
  qurtubi: {
    id: "qurtubi",
    nom: { fr: "L'imam al-Qurtubi", en: "Imam al-Qurtubi" },
    nomAr: "القرطبي",
    dates: { fr: "Mort en 671 H (1273), né à Cordoue, mort en Égypte", en: "Died 671 AH (1273), born in Cordoba, died in Egypt" },
    bio: {
      fr: "Savant malikite né à Cordoue, il quitte l'Andalousie et s'installe en Égypte, où il meurt. Son explication du Coran s'intéresse particulièrement aux règles que l'on peut tirer des versets.",
      en: "A Maliki scholar born in Cordoba, he left al-Andalus and settled in Egypt, where he died. His explanation of the Qur'an focuses especially on the rulings that can be drawn from the verses.",
    },
    oeuvres: { fr: "Al-Jami' li-Ahkam al-Qur'an.", en: "Al-Jami' li-Ahkam al-Qur'an." },
  },
  "ibn-rushd": {
    id: "ibn-rushd",
    nom: { fr: "Ibn Rushd (Averroès)", en: "Ibn Rushd (Averroes)" },
    nomAr: "ابن رشد",
    dates: { fr: "1126 à 1198, Cordoue et Marrakech", en: "1126 to 1198, Cordoba and Marrakesh" },
    bio: {
      fr: "Né à Cordoue dans une famille de juges, il fut lui-même juge (cadi) à Séville puis à Cordoue, médecin et philosophe. Il est mort à Marrakech.",
      en: "Born in Cordoba into a family of judges, he was himself a judge (qadi) in Seville and then Cordoba, as well as a physician and philosopher. He died in Marrakesh.",
    },
    oeuvres: {
      fr: "Bidayat al-Mujtahid, qui compare les avis des écoles de jurisprudence, et un livre de médecine, al-Kulliyyat.",
      en: "Bidayat al-Mujtahid, which compares the views of the schools of jurisprudence, and a medical book, al-Kulliyyat.",
    },
  },
  "ahmad-baba": {
    id: "ahmad-baba",
    nom: { fr: "Ahmad Baba de Tombouctou", en: "Ahmad Baba of Timbuktu" },
    nomAr: "أحمد بابا التنبكتي",
    dates: { fr: "963 à 1036 H (1556 à 1627), Tombouctou", en: "963 to 1036 AH (1556 to 1627), Timbuktu" },
    bio: {
      fr: "Né près de Tombouctou, il en devient l'un des plus grands savants, juriste malikite et grand collectionneur de livres. Après la conquête marocaine, il est déporté à Marrakech, où il continue d'enseigner. Il revient à Tombouctou en 1608 et y meurt en 1627. L'institut qui conserve aujourd'hui les manuscrits de la ville porte son nom.",
      en: "Born near Timbuktu, he became one of its greatest scholars, a Maliki jurist and a great book collector. After the Moroccan conquest he was deported to Marrakesh, where he kept teaching. He returned to Timbuktu in 1608 and died there in 1627. The institute that preserves the city's manuscripts today bears his name.",
    },
    oeuvres: { fr: "Nayl al-Ibtihaj, un dictionnaire des savants malikites.", en: "Nayl al-Ibtihaj, a biographical dictionary of Maliki scholars." },
  },
  bukhari: {
    id: "bukhari",
    nom: { fr: "L'imam al-Bukhari", en: "Imam al-Bukhari" },
    nomAr: "محمد بن إسماعيل البخاري",
    dates: { fr: "194 à 256 H (810 à 870), Boukhara et Samarcande", en: "194 to 256 AH (810 to 870), Bukhara and Samarkand" },
    bio: {
      fr: "Né à Boukhara, il voyage très jeune vers le Hijaz, l'Irak, le Cham et l'Égypte pour recueillir les hadiths et vérifier leurs chaînes de transmission. Il meurt près de Samarcande. La majorité des savants sunnites considèrent son recueil comme le livre le plus authentique après le Coran.",
      en: "Born in Bukhara, he travelled very young to the Hijaz, Iraq, the Levant and Egypt to collect hadiths and check their chains of transmission. He died near Samarkand. Most Sunni scholars regard his collection as the most authentic book after the Qur'an.",
    },
    oeuvres: { fr: "Al-Jami' as-Sahih, connu sous le nom de Sahih al-Bukhari.", en: "Al-Jami' as-Sahih, known as Sahih al-Bukhari." },
  },
};
