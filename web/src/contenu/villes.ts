import type { Bilingue } from "@/i18n/langues";
import { NOMS_MONUMENTS } from "./monuments.ts";

// Les villes du voyage. Contenu éditorial (histoire, quiz, quêtes) : faits historiques établis,
// rédigés prudemment, sans citation de verset ni de hadith (ceux-ci viennent uniquement des sources
// déclarées du pipeline). Statut : pas encore relu par le comité (affiché dans l'application).

export interface Question {
  question: Bilingue;
  choix: Bilingue[];
  bonne: number; // index de la bonne réponse dans `choix`
  explication: Bilingue;
}

export interface Ville {
  slug: string;
  nom: Bilingue;
  nomAr: string;
  science: Bilingue;
  accroche: Bilingue;
  histoire: Bilingue[];
  savants: string[];
  leSavaisTu: Bilingue;
  quiz: Question[];
  quetes: Bilingue[];
  lien?: { chemin: string; libelle: Bilingue };
}

const q = (question: Bilingue, choix: Bilingue[], bonne: number, explication: Bilingue): Question => ({ question, choix, bonne, explication });

export const VILLES: Ville[] = [
  {
    slug: "la-mecque",
    nom: { fr: "La Mecque", en: "Mecca" },
    nomAr: "مكة المكرمة",
    science: { fr: "Le Coran", en: "The Qur'an" },
    accroche: { fr: "Là où la révélation a commencé.", en: "Where the revelation began." },
    histoire: [
      {
        fr: "La Mecque abrite la Ka'ba, vers laquelle les musulmans du monde entier se tournent pour prier. C'est là qu'est né le Prophète ﷺ, vers l'an 570.",
        en: "Mecca is home to the Ka'ba, which Muslims all over the world face in prayer. The Prophet ﷺ was born there, around the year 570.",
      },
      {
        fr: "Vers 610, la révélation commence dans la grotte de Hira, sur une montagne proche de la ville. Le Coran sera révélé petit à petit pendant environ 23 ans.",
        en: "Around 610, the revelation began in the cave of Hira, on a mountain near the city. The Qur'an was then revealed gradually over about 23 years.",
      },
    ],
    savants: ["ibn-abbas"],
    leSavaisTu: {
      fr: "Les premiers versets révélés sont ceux du début de la sourate al-'Alaq, qui commencent par l'ordre de lire. Le voyage vers la science commence donc par la lecture !",
      en: "The first verses revealed are the opening of Surat al-'Alaq, which begin with the command to read. The journey to knowledge starts with reading!",
    },
    quiz: [
      q({ fr: "Dans quelle grotte la révélation a-t-elle commencé ?", en: "In which cave did the revelation begin?" }, [{ fr: "Hira", en: "Hira" }, { fr: "Thawr", en: "Thawr" }, { fr: "Uhud", en: "Uhud" }], 0, { fr: "La révélation a commencé dans la grotte de Hira, près de La Mecque. Thawr est la grotte où le Prophète ﷺ s'est abrité pendant l'Hégire, et Uhud est une montagne près de Médine.", en: "The revelation began in the cave of Hira, near Mecca. Thawr is the cave where the Prophet ﷺ sheltered during the Hijra, and Uhud is a mountain near Medina." }),
      q({ fr: "Pendant combien de temps environ le Coran a-t-il été révélé ?", en: "Over roughly how long was the Qur'an revealed?" }, [{ fr: "7 ans", en: "7 years" }, { fr: "23 ans", en: "23 years" }, { fr: "40 ans", en: "40 years" }], 1, { fr: "Le Coran a été révélé progressivement pendant environ 23 ans.", en: "The Qur'an was revealed gradually over about 23 years." }),
      q({ fr: "Quel Compagnon est surnommé « l'interprète du Coran » ?", en: "Which Companion is called \"the interpreter of the Qur'an\"?" }, [{ fr: "Abdallah ibn Abbas", en: "Abdullah ibn Abbas" }, { fr: "Abou Hurayra", en: "Abu Hurayra" }, { fr: "Bilal", en: "Bilal" }], 0, { fr: "Abdallah ibn Abbas, cousin du Prophète ﷺ, est surnommé Turjuman al-Qur'an.", en: "Abdullah ibn Abbas, the Prophet's ﷺ cousin, is called Turjuman al-Qur'an." }),
    ],
    quetes: [
      { fr: "Lis ou écoute quelques versets aujourd'hui, en prenant le temps de réfléchir à leur sens.", en: "Read or listen to a few verses today, taking time to reflect on their meaning." },
      { fr: "Apprends par cœur un court verset ou une courte sourate, avec l'aide de quelqu'un qui récite bien.", en: "Memorise a short verse or surah, with help from someone who recites well." },
      { fr: "Invite un proche à lire quelques versets avec toi aujourd'hui.", en: "Invite someone close to you to read a few verses with you today." },
    ],
  },
  {
    slug: "medine",
    nom: { fr: "Médine", en: "Medina" },
    nomAr: "المدينة المنورة",
    science: { fr: "Le hadith", en: "Hadith" },
    accroche: { fr: "La ville du Prophète ﷺ.", en: "The city of the Prophet ﷺ." },
    histoire: [
      {
        fr: "En 622, le Prophète ﷺ et ses Compagnons quittent La Mecque pour Yathrib, qui prend le nom de Médine. Cette migration, l'Hégire, marque l'an 1 du calendrier musulman.",
        en: "In 622, the Prophet ﷺ and his Companions left Mecca for Yathrib, which became known as Medina. This migration, the Hijra, marks year 1 of the Muslim calendar.",
      },
      {
        fr: "Les habitants de Médine, les Ansar, ont accueilli les migrants de La Mecque en partageant leurs biens. Plus tard, l'imam Malik y a enseigné toute sa vie.",
        en: "The people of Medina, the Ansar, welcomed the migrants from Mecca and shared what they had. Later, Imam Malik taught there all his life.",
      },
    ],
    savants: ["malik", "nawawi"],
    leSavaisTu: {
      fr: "Le recueil des « Quarante hadiths » de l'imam an-Nawawi contient en réalité 42 hadiths !",
      en: "Imam an-Nawawi's \"Forty Hadith\" actually contains 42 hadiths!",
    },
    quiz: [
      q({ fr: "Quelle année marque le début du calendrier hégirien ?", en: "Which year marks the start of the Hijri calendar?" }, [{ fr: "570", en: "570" }, { fr: "610", en: "610" }, { fr: "622", en: "622" }], 2, { fr: "Le calendrier hégirien commence avec l'Hégire, en 622.", en: "The Hijri calendar starts with the Hijra, in 622." }),
      q({ fr: "Comment appelle-t-on les habitants de Médine qui ont accueilli les migrants ?", en: "What are the people of Medina who welcomed the migrants called?" }, [{ fr: "Les Ansar", en: "The Ansar" }, { fr: "Les Muhajirun", en: "The Muhajirun" }, { fr: "Les Tabi'un", en: "The Tabi'un" }], 0, { fr: "Les Ansar (« ceux qui aident ») ont accueilli les Muhajirun (« les migrants »). Les Tabi'un sont la génération qui a suivi les Compagnons.", en: "The Ansar (\"the helpers\") welcomed the Muhajirun (\"the migrants\"). The Tabi'un are the generation that followed the Companions." }),
      q({ fr: "Quel livre a écrit l'imam Malik ?", en: "Which book did Imam Malik write?" }, [{ fr: "Al-Muwatta'", en: "Al-Muwatta'" }, { fr: "Riyad as-Salihin", en: "Riyad as-Salihin" }, { fr: "Ar-Risala", en: "Ar-Risala" }], 0, { fr: "L'imam Malik a écrit al-Muwatta'. Riyad as-Salihin est d'an-Nawawi, et ar-Risala d'ash-Shafi'i.", en: "Imam Malik wrote al-Muwatta'. Riyad as-Salihin is by an-Nawawi, and ar-Risala by ash-Shafi'i." }),
    ],
    quetes: [
      { fr: "Comme les Ansar, accueille quelqu'un avec chaleur aujourd'hui : un nouveau voisin, un collègue, une personne seule.", en: "Like the Ansar, welcome someone warmly today: a new neighbour, a colleague, someone who is alone." },
      { fr: "Partage ton repas ou un goûter avec un voisin ou un collègue.", en: "Share your meal or a snack with a neighbour or a colleague." },
      { fr: "Fais le premier pas vers quelqu'un avec qui tu étais en froid.", en: "Take the first step towards someone you have drifted apart from." },
    ],
    lien: { chemin: "/nawawi/", libelle: { fr: "Les 40 hadiths de l'imam an-Nawawi", en: "The forty hadiths of Imam an-Nawawi" } },
  },
  {
    slug: "jerusalem",
    nom: { fr: "Jérusalem (al-Qods)", en: "Jerusalem (al-Quds)" },
    nomAr: "القدس",
    science: { fr: "L'histoire des prophètes", en: "The stories of the prophets" },
    accroche: { fr: "La ville de la première qibla.", en: "The city of the first qibla." },
    histoire: [
      {
        fr: "Jérusalem abrite la mosquée al-Aqsa, troisième lieu saint de l'islam. Les premiers musulmans priaient en direction de Jérusalem, avant que la qibla ne soit tournée vers la Ka'ba, un peu plus d'un an après l'Hégire.",
        en: "Jerusalem is home to al-Aqsa mosque, the third holiest site in Islam. The first Muslims prayed towards Jerusalem, before the qibla was turned towards the Ka'ba a little over a year after the Hijra.",
      },
      {
        fr: "C'est vers Jérusalem que le Prophète ﷺ fut transporté lors du voyage nocturne (al-Isra'), suivi de l'ascension (al-Mi'raj). La ville est liée à de nombreux prophètes.",
        en: "It was to Jerusalem that the Prophet ﷺ was carried during the Night Journey (al-Isra'), followed by the Ascension (al-Mi'raj). The city is linked to many prophets.",
      },
    ],
    savants: [],
    leSavaisTu: {
      fr: "Le Dôme du Rocher, avec sa célèbre coupole dorée, a été construit vers 691-692, sous le calife omeyyade Abd al-Malik.",
      en: "The Dome of the Rock, with its famous golden dome, was built around 691 to 692, under the Umayyad caliph Abd al-Malik.",
    },
    quiz: [
      q({ fr: "Vers quelle ville priaient les premiers musulmans ?", en: "Towards which city did the first Muslims pray?" }, [{ fr: "Jérusalem", en: "Jerusalem" }, { fr: "Médine", en: "Medina" }, { fr: "Damas", en: "Damascus" }], 0, { fr: "La première qibla était Jérusalem, avant la Ka'ba.", en: "The first qibla was Jerusalem, before the Ka'ba." }),
      q({ fr: "Comment s'appelle le voyage nocturne du Prophète ﷺ ?", en: "What is the Prophet's ﷺ Night Journey called?" }, [{ fr: "Al-Hijra", en: "Al-Hijra" }, { fr: "Al-Isra'", en: "Al-Isra'" }, { fr: "Al-Hajj", en: "Al-Hajj" }], 1, { fr: "Al-Isra' est le voyage nocturne vers Jérusalem, suivi d'al-Mi'raj, l'ascension.", en: "Al-Isra' is the Night Journey to Jerusalem, followed by al-Mi'raj, the Ascension." }),
      q({ fr: "Quel rang occupe al-Aqsa parmi les lieux saints de l'islam ?", en: "Where does al-Aqsa rank among the holy sites of Islam?" }, [{ fr: "Le premier", en: "First" }, { fr: "Le deuxième", en: "Second" }, { fr: "Le troisième", en: "Third" }], 2, { fr: "Après la mosquée sacrée de La Mecque et la mosquée du Prophète ﷺ à Médine, al-Aqsa est le troisième lieu saint.", en: "After the Sacred Mosque in Mecca and the Prophet's ﷺ mosque in Medina, al-Aqsa is the third holiest site." }),
    ],
    quetes: [
      { fr: "Aujourd'hui, invoque Allah pour ceux qui souffrent dans le monde, et aide concrètement une personne dans le besoin près de chez toi.", en: "Today, pray for those who suffer in the world, and give real help to someone in need near you." },
      { fr: "Apprends l'histoire d'un prophète dans une source fiable, puis raconte-la à un enfant ou à un proche.", en: "Learn the story of a prophet from a reliable source, then tell it to a child or someone close to you." },
      { fr: "Donne quelque chose, même petit, à une association qui aide les personnes en détresse.", en: "Give something, even small, to a charity that helps people in distress." },
    ],
  },
  {
    slug: "damas",
    nom: { fr: "Damas", en: "Damascus" },
    nomAr: "دمشق",
    science: { fr: "Les invocations et les grands recueils", en: "Invocations and the great collections" },
    accroche: { fr: "La ville où enseignait l'imam an-Nawawi.", en: "The city where Imam an-Nawawi taught." },
    histoire: [
      {
        fr: "Damas fut la capitale des califes omeyyades de 661 à 750. La grande mosquée des Omeyyades y a été construite au début du VIIIe siècle.",
        en: "Damascus was the capital of the Umayyad caliphs from 661 to 750. The Great Umayyad Mosque was built there in the early 8th century.",
      },
      {
        fr: "Pendant des siècles, ses écoles ont attiré les étudiants. L'imam an-Nawawi y a étudié et enseigné, et Ibn Kathir y a écrit son explication du Coran.",
        en: "For centuries its schools drew students. Imam an-Nawawi studied and taught there, and Ibn Kathir wrote his explanation of the Qur'an there.",
      },
    ],
    savants: ["nawawi", "ibn-kathir"],
    leSavaisTu: {
      fr: "L'imam an-Nawawi a aussi écrit al-Adhkar, un livre entier consacré aux invocations du quotidien.",
      en: "Imam an-Nawawi also wrote al-Adhkar, a whole book devoted to everyday invocations.",
    },
    quiz: [
      q({ fr: "Quelle dynastie avait Damas pour capitale ?", en: "Which dynasty had Damascus as its capital?" }, [{ fr: "Les Abbassides", en: "The Abbasids" }, { fr: "Les Omeyyades", en: "The Umayyads" }, { fr: "Les Fatimides", en: "The Fatimids" }], 1, { fr: "Les Omeyyades ont gouverné depuis Damas de 661 à 750. Les Abbassides ont ensuite fondé Bagdad.", en: "The Umayyads ruled from Damascus from 661 to 750. The Abbasids then founded Baghdad." }),
      q({ fr: "D'où vient le nom « an-Nawawi » ?", en: "Where does the name \"an-Nawawi\" come from?" }, [{ fr: "De son village natal, Nawa", en: "From his home village, Nawa" }, { fr: "De son métier", en: "From his trade" }, { fr: "De sa tribu", en: "From his tribe" }], 0, { fr: "An-Nawawi signifie « celui de Nawa », son village au sud de Damas.", en: "An-Nawawi means \"the one from Nawa\", his village south of Damascus." }),
      q({ fr: "Pour quoi Ibn Kathir est-il surtout connu ?", en: "What is Ibn Kathir best known for?" }, [{ fr: "Son explication du Coran", en: "His explanation of the Qur'an" }, { fr: "Ses traités de médecine", en: "His medical treatises" }, { fr: "Sa grammaire arabe", en: "His Arabic grammar" }], 0, { fr: "Son Tafsir est l'une des explications du Coran les plus lues au monde.", en: "His Tafsir is one of the most widely read explanations of the Qur'an." }),
    ],
    quetes: [
      { fr: "Demande à une personne de confiance (imam, parent) de t'apprendre une invocation du matin, puis récite-la demain matin.", en: "Ask someone you trust (an imam, a parent) to teach you a morning invocation, then recite it tomorrow morning." },
      { fr: "Prends cinq minutes de calme aujourd'hui pour te souvenir d'Allah, loin de ton téléphone.", en: "Take five quiet minutes today to remember Allah, away from your phone." },
      { fr: "Recopie à la main une invocation que tu connais bien et garde-la près de toi.", en: "Copy out by hand an invocation you know well and keep it close to you." },
    ],
  },
  {
    slug: "koufa",
    nom: { fr: "Koufa", en: "Kufa" },
    nomAr: "الكوفة",
    science: { fr: "La langue arabe et la récitation", en: "Arabic language and recitation" },
    accroche: { fr: "La ville des grammairiens et des lecteurs.", en: "The city of grammarians and reciters." },
    histoire: [
      {
        fr: "Fondée vers 638 au bord de l'Euphrate, Koufa est vite devenue une grande ville de savoir. Son école de grammaire arabe rivalisait avec celle de Bassora.",
        en: "Founded around 638 on the Euphrates, Kufa quickly became a great city of learning. Its school of Arabic grammar rivalled that of Basra.",
      },
      {
        fr: "Plusieurs grands maîtres de la récitation du Coran y ont vécu, dont 'Asim. L'imam Abou Hanifa y est né.",
        en: "Several great masters of Qur'an recitation lived there, including 'Asim. Imam Abu Hanifa was born there.",
      },
    ],
    savants: ["asim", "abou-hanifa"],
    leSavaisTu: {
      fr: "La grande majorité des exemplaires du Coran imprimés aujourd'hui suivent la lecture de Hafs d'après 'Asim, un maître de Koufa. Au Maghreb et en Afrique de l'Ouest, beaucoup lisent aussi selon Warsh.",
      en: "Most printed copies of the Qur'an today follow the reading of Hafs from 'Asim, a master from Kufa. In the Maghreb and West Africa, many also read according to Warsh.",
    },
    quiz: [
      q({ fr: "Quelle lecture du Coran est la plus répandue aujourd'hui ?", en: "Which reading of the Qur'an is the most widespread today?" }, [{ fr: "Warsh d'après Nafi'", en: "Warsh from Nafi'" }, { fr: "Hafs d'après 'Asim", en: "Hafs from 'Asim" }, { fr: "Qalun d'après Nafi'", en: "Qalun from Nafi'" }], 1, { fr: "Hafs d'après 'Asim est la plus répandue. Warsh est très lue au Maghreb et en Afrique de l'Ouest.", en: "Hafs from 'Asim is the most widespread. Warsh is widely read in the Maghreb and West Africa." }),
      q({ fr: "Quel imam fondateur d'école est né à Koufa ?", en: "Which founding imam was born in Kufa?" }, [{ fr: "Abou Hanifa", en: "Abu Hanifa" }, { fr: "Malik", en: "Malik" }, { fr: "Ash-Shafi'i", en: "Ash-Shafi'i" }], 0, { fr: "Abou Hanifa est né à Koufa en 80 H. Malik est né à Médine et ash-Shafi'i à Gaza.", en: "Abu Hanifa was born in Kufa in 80 AH. Malik was born in Medina and ash-Shafi'i in Gaza." }),
      q({ fr: "Au bord de quel fleuve se trouve Koufa ?", en: "On which river does Kufa lie?" }, [{ fr: "Le Nil", en: "The Nile" }, { fr: "Le Tigre", en: "The Tigris" }, { fr: "L'Euphrate", en: "The Euphrates" }], 2, { fr: "Koufa est au bord de l'Euphrate. Bagdad, elle, est sur le Tigre.", en: "Kufa lies on the Euphrates. Baghdad is on the Tigris." }),
    ],
    quetes: [
      { fr: "Apprends un mot arabe du Coran et son sens, puis enseigne-le à quelqu'un aujourd'hui.", en: "Learn one Arabic word from the Qur'an and its meaning, then teach it to someone today." },
      { fr: "Écoute un récitateur en suivant le texte des yeux en même temps.", en: "Listen to a reciter while following the text with your eyes." },
      { fr: "Si quelqu'un te corrige aujourd'hui, accepte-le avec le sourire.", en: "If someone corrects you today, accept it with a smile." },
    ],
  },
  {
    slug: "bagdad",
    nom: { fr: "Bagdad", en: "Baghdad" },
    nomAr: "بغداد",
    science: { fr: "Les sciences et la médecine", en: "Sciences and medicine" },
    accroche: { fr: "La ville de la Maison de la sagesse.", en: "The city of the House of Wisdom." },
    histoire: [
      {
        fr: "Bagdad a été fondée en 762 par le calife abbasside al-Mansur, sur le Tigre. On l'appelait « la ville ronde ».",
        en: "Baghdad was founded in 762 by the Abbasid caliph al-Mansur, on the Tigris. It was called \"the round city\".",
      },
      {
        fr: "La Maison de la sagesse (Bayt al-Hikma) y rassemblait savants et traducteurs. Ses hôpitaux, les bimaristans, soignaient les malades et formaient les médecins.",
        en: "The House of Wisdom (Bayt al-Hikma) brought scholars and translators together there. Its hospitals, the bimaristans, cared for the sick and trained physicians.",
      },
    ],
    savants: ["ahmad-ibn-hanbal", "razi"],
    leSavaisTu: {
      fr: "Le mot « algèbre » vient de l'arabe al-jabr, tiré du titre d'un livre d'al-Khwarizmi, savant de la Maison de la sagesse.",
      en: "The word \"algebra\" comes from the Arabic al-jabr, from the title of a book by al-Khwarizmi, a scholar of the House of Wisdom.",
    },
    quiz: [
      q({ fr: "Quelle dynastie a fondé Bagdad ?", en: "Which dynasty founded Baghdad?" }, [{ fr: "Les Omeyyades", en: "The Umayyads" }, { fr: "Les Abbassides", en: "The Abbasids" }, { fr: "Les Ottomans", en: "The Ottomans" }], 1, { fr: "Le calife abbasside al-Mansur a fondé Bagdad en 762.", en: "The Abbasid caliph al-Mansur founded Baghdad in 762." }),
      q({ fr: "Comment appelait-on les hôpitaux dans le monde musulman médiéval ?", en: "What were hospitals called in the medieval Muslim world?" }, [{ fr: "Les bimaristans", en: "Bimaristans" }, { fr: "Les madrasas", en: "Madrasas" }, { fr: "Les caravansérails", en: "Caravanserais" }], 0, { fr: "Les bimaristans étaient des hôpitaux. Les madrasas sont des écoles et les caravansérails des relais pour voyageurs.", en: "Bimaristans were hospitals. Madrasas are schools and caravanserais are inns for travellers." }),
      q({ fr: "Quel recueil de hadiths a compilé l'imam Ahmad ibn Hanbal ?", en: "Which hadith collection did Imam Ahmad ibn Hanbal compile?" }, [{ fr: "Al-Musnad", en: "Al-Musnad" }, { fr: "Le Sahih", en: "The Sahih" }, { fr: "Al-Muwatta'", en: "Al-Muwatta'" }], 0, { fr: "L'imam Ahmad a compilé al-Musnad.", en: "Imam Ahmad compiled al-Musnad." }),
    ],
    quetes: [
      { fr: "Rends visite à une personne malade, ou prends de ses nouvelles par un appel ou un message.", en: "Visit someone who is ill, or check on them with a call or a message." },
      { fr: "Prends soin de ta santé aujourd'hui : marche un peu, bois de l'eau, couche-toi à une heure raisonnable.", en: "Look after your health today: walk a little, drink water, go to bed at a reasonable time." },
      { fr: "Aide quelqu'un dans ses études ou son travail en partageant ce que tu sais.", en: "Help someone with their studies or work by sharing what you know." },
    ],
  },
  {
    slug: "boukhara",
    nom: { fr: "Boukhara", en: "Bukhara" },
    nomAr: "بخارى",
    science: { fr: "La vérification des hadiths", en: "Verifying hadiths" },
    accroche: { fr: "La ville natale de l'imam al-Bukhari.", en: "The birthplace of Imam al-Bukhari." },
    histoire: [
      {
        fr: "Boukhara, en Asie centrale (Ouzbékistan actuel), était une grande ville de savoir sur les routes de la soie.",
        en: "Bukhara, in Central Asia (today's Uzbekistan), was a great city of learning on the Silk Roads.",
      },
      {
        fr: "L'imam al-Bukhari y est né en 194 H. Il a parcouru le monde musulman pour recueillir les hadiths et vérifier, un par un, les hommes qui les avaient transmis.",
        en: "Imam al-Bukhari was born there in 194 AH. He travelled the Muslim world to gather hadiths and check, one by one, the people who had passed them on.",
      },
    ],
    savants: ["bukhari"],
    leSavaisTu: {
      fr: "La chaîne de personnes qui ont transmis un hadith s'appelle l'isnad. Les savants vérifiaient la fiabilité et la mémoire de chacune d'elles.",
      en: "The chain of people who passed on a hadith is called the isnad. Scholars checked the reliability and memory of each one.",
    },
    quiz: [
      q({ fr: "Comment s'appelle la chaîne de transmission d'un hadith ?", en: "What is a hadith's chain of transmission called?" }, [{ fr: "Le matn", en: "The matn" }, { fr: "L'isnad", en: "The isnad" }, { fr: "Le tafsir", en: "The tafsir" }], 1, { fr: "L'isnad est la chaîne de transmetteurs. Le matn est le texte du hadith, et le tafsir l'explication du Coran.", en: "The isnad is the chain of narrators. The matn is the text of the hadith, and tafsir is the explanation of the Qur'an." }),
      q({ fr: "Comment s'appelle le recueil de l'imam al-Bukhari ?", en: "What is Imam al-Bukhari's collection called?" }, [{ fr: "Al-Jami' as-Sahih", en: "Al-Jami' as-Sahih" }, { fr: "Al-Musnad", en: "Al-Musnad" }, { fr: "Al-Adhkar", en: "Al-Adhkar" }], 0, { fr: "Son recueil s'appelle al-Jami' as-Sahih, plus connu sous le nom de Sahih al-Bukhari.", en: "His collection is al-Jami' as-Sahih, better known as Sahih al-Bukhari." }),
      q({ fr: "Dans quel pays actuel se trouve Boukhara ?", en: "Which present-day country is Bukhara in?" }, [{ fr: "L'Iran", en: "Iran" }, { fr: "L'Ouzbékistan", en: "Uzbekistan" }, { fr: "La Turquie", en: "Turkey" }], 1, { fr: "Boukhara se trouve en Ouzbékistan.", en: "Bukhara is in Uzbekistan." }),
    ],
    quetes: [
      { fr: "Aujourd'hui, ne partage aucun message religieux sur les réseaux sans avoir vérifié sa source.", en: "Today, do not share any religious message online without checking its source." },
      { fr: "Quand tu entends une rumeur sur quelqu'un, vérifie-la avant de la croire ou de la répéter.", en: "When you hear a rumour about someone, check it before believing or repeating it." },
      { fr: "Note une chose apprise aujourd'hui, avec la source d'où elle vient.", en: "Write down one thing you learned today, along with where it came from." },
    ],
  },
  {
    slug: "le-caire",
    nom: { fr: "Le Caire", en: "Cairo" },
    nomAr: "القاهرة",
    science: { fr: "La jurisprudence (fiqh)", en: "Jurisprudence (fiqh)" },
    accroche: { fr: "La ville d'al-Azhar.", en: "The city of al-Azhar." },
    histoire: [
      {
        fr: "Le Caire a été fondé en 969. La mosquée al-Azhar, construite juste après (970-972), est devenue l'un des plus célèbres lieux d'enseignement du monde musulman.",
        en: "Cairo was founded in 969. The al-Azhar mosque, built right after (970 to 972), became one of the most famous places of learning in the Muslim world.",
      },
      {
        fr: "L'imam ash-Shafi'i a passé ses dernières années en Égypte, et il repose au Caire.",
        en: "Imam ash-Shafi'i spent his last years in Egypt, and he rests in Cairo.",
      },
    ],
    savants: ["shafii"],
    leSavaisTu: {
      fr: "L'imam ash-Shafi'i a été l'élève de l'imam Malik à Médine. Les grands savants ne s'opposaient pas : ils apprenaient les uns des autres.",
      en: "Imam ash-Shafi'i was a student of Imam Malik in Medina. The great scholars were not rivals: they learned from one another.",
    },
    quiz: [
      q({ fr: "Comment s'appelle la célèbre mosquée-université du Caire ?", en: "What is the famous mosque-university of Cairo called?" }, [{ fr: "Al-Azhar", en: "Al-Azhar" }, { fr: "Al-Qarawiyyin", en: "Al-Qarawiyyin" }, { fr: "Sankoré", en: "Sankore" }], 0, { fr: "Al-Azhar est au Caire. Al-Qarawiyyin est à Fès et Sankoré à Tombouctou.", en: "Al-Azhar is in Cairo. Al-Qarawiyyin is in Fez and Sankore in Timbuktu." }),
      q({ fr: "Où est né l'imam ash-Shafi'i ?", en: "Where was Imam ash-Shafi'i born?" }, [{ fr: "Au Caire", en: "In Cairo" }, { fr: "À Gaza", en: "In Gaza" }, { fr: "À Bagdad", en: "In Baghdad" }], 1, { fr: "Ash-Shafi'i est né à Gaza en 150 H.", en: "Ash-Shafi'i was born in Gaza in 150 AH." }),
      q({ fr: "Quel livre d'ash-Shafi'i porte sur les fondements de la jurisprudence ?", en: "Which book by ash-Shafi'i deals with the principles of jurisprudence?" }, [{ fr: "Ar-Risala", en: "Ar-Risala" }, { fr: "Al-Muwatta'", en: "Al-Muwatta'" }, { fr: "Al-Hawi", en: "Al-Hawi" }], 0, { fr: "Ar-Risala est considéré comme le premier ouvrage d'usul al-fiqh.", en: "Ar-Risala is regarded as the first work of usul al-fiqh." }),
    ],
    quetes: [
      { fr: "La prochaine fois que tu n'es pas d'accord avec quelqu'un, écoute son avis jusqu'au bout, avec respect, avant de répondre.", en: "Next time you disagree with someone, listen to their view all the way through, respectfully, before you reply." },
      { fr: "Pose une question à une personne de science (imam, enseignant) sur un sujet qui te tient à cœur.", en: "Ask a person of knowledge (an imam, a teacher) about something that matters to you." },
      { fr: "Aujourd'hui, ne coupe la parole à personne.", en: "Today, do not interrupt anyone." },
    ],
  },
  {
    slug: "fes",
    nom: { fr: "Fès", en: "Fez" },
    nomAr: "فاس",
    science: { fr: "La transmission du savoir", en: "Passing on knowledge" },
    accroche: { fr: "La ville d'al-Qarawiyyin, fondée par une femme.", en: "The city of al-Qarawiyyin, founded by a woman." },
    histoire: [
      {
        fr: "Fès, au Maroc, a été fondée à la fin du VIIIe siècle. En 859, Fatima al-Fihriyya y fonde la mosquée al-Qarawiyyin avec son héritage.",
        en: "Fez, in Morocco, was founded at the end of the 8th century. In 859, Fatima al-Fihriyya founded the al-Qarawiyyin mosque there with her inheritance.",
      },
      {
        fr: "Al-Qarawiyyin est souvent présentée comme le plus ancien établissement d'enseignement encore en activité au monde.",
        en: "Al-Qarawiyyin is often described as the oldest educational institution in the world still in operation.",
      },
    ],
    savants: ["fatima-al-fihriyya"],
    leSavaisTu: {
      fr: "La sœur de Fatima, Maryam al-Fihriyya, a fondé une autre grande mosquée de Fès, la mosquée des Andalous.",
      en: "Fatima's sister, Maryam al-Fihriyya, founded another great mosque in Fez, the Andalusian mosque.",
    },
    quiz: [
      q({ fr: "Qui a fondé la mosquée al-Qarawiyyin ?", en: "Who founded the al-Qarawiyyin mosque?" }, [{ fr: "Fatima al-Fihriyya", en: "Fatima al-Fihriyya" }, { fr: "Le calife al-Mansur", en: "The caliph al-Mansur" }, { fr: "L'imam Malik", en: "Imam Malik" }], 0, { fr: "Fatima al-Fihriyya l'a fondée en 859 avec son héritage.", en: "Fatima al-Fihriyya founded it in 859 with her inheritance." }),
      q({ fr: "En quelle année al-Qarawiyyin a-t-elle été fondée ?", en: "In which year was al-Qarawiyyin founded?" }, [{ fr: "622", en: "622" }, { fr: "859", en: "859" }, { fr: "1258", en: "1258" }], 1, { fr: "Al-Qarawiyyin a été fondée en 859.", en: "Al-Qarawiyyin was founded in 859." }),
      q({ fr: "Dans quel pays se trouve Fès ?", en: "Which country is Fez in?" }, [{ fr: "La Tunisie", en: "Tunisia" }, { fr: "L'Algérie", en: "Algeria" }, { fr: "Le Maroc", en: "Morocco" }], 2, { fr: "Fès est au Maroc. Fatima al-Fihriyya venait de Kairouan, en Tunisie.", en: "Fez is in Morocco. Fatima al-Fihriyya came from Kairouan, in Tunisia." }),
    ],
    quetes: [
      { fr: "Fais un don, même petit, à une œuvre qui transmet le savoir : une bibliothèque, une école, un cours d'arabe ou de soutien scolaire.", en: "Give something, even small, to a cause that passes on knowledge: a library, a school, an Arabic class or a tutoring programme." },
      { fr: "Offre un livre utile à quelqu'un.", en: "Give a useful book to someone." },
      { fr: "Remercie un enseignant qui t'a appris quelque chose, même il y a longtemps.", en: "Thank a teacher who taught you something, even long ago." },
    ],
  },
  {
    slug: "cordoue",
    nom: { fr: "Cordoue", en: "Cordoba" },
    nomAr: "قرطبة",
    science: { fr: "L'explication du Coran et les sciences", en: "Qur'an commentary and the sciences" },
    accroche: { fr: "La capitale d'al-Andalus.", en: "The capital of al-Andalus." },
    histoire: [
      {
        fr: "Cordoue fut la capitale de l'Andalousie musulmane (al-Andalus) sous les Omeyyades, à partir de 756. Sa grande mosquée a été commencée en 785.",
        en: "Cordoba was the capital of Muslim Spain (al-Andalus) under the Umayyads, from 756. Its great mosque was begun in 785.",
      },
      {
        fr: "La ville a vu naître de grands savants, comme l'exégète al-Qurtubi et le juge, médecin et philosophe Ibn Rushd.",
        en: "The city was the birthplace of great scholars, such as the Qur'an commentator al-Qurtubi and the judge, physician and philosopher Ibn Rushd.",
      },
    ],
    savants: ["qurtubi", "ibn-rushd"],
    leSavaisTu: {
      fr: "Le nom « al-Qurtubi » signifie simplement « celui de Cordoue » (Qurtuba en arabe).",
      en: "The name \"al-Qurtubi\" simply means \"the one from Cordoba\" (Qurtuba in Arabic).",
    },
    quiz: [
      q({ fr: "Que signifie le nom « al-Qurtubi » ?", en: "What does the name \"al-Qurtubi\" mean?" }, [{ fr: "Le savant", en: "The scholar" }, { fr: "Celui de Cordoue", en: "The one from Cordoba" }, { fr: "Le juge", en: "The judge" }], 1, { fr: "Qurtuba est le nom arabe de Cordoue.", en: "Qurtuba is the Arabic name of Cordoba." }),
      q({ fr: "Quel était le métier d'Ibn Rushd, en plus de philosophe ?", en: "Besides being a philosopher, what was Ibn Rushd's work?" }, [{ fr: "Juge et médecin", en: "Judge and physician" }, { fr: "Marchand et marin", en: "Merchant and sailor" }, { fr: "Architecte", en: "Architect" }], 0, { fr: "Ibn Rushd a été juge (cadi) à Séville et à Cordoue, et médecin.", en: "Ibn Rushd was a judge (qadi) in Seville and Cordoba, and a physician." }),
      q({ fr: "Comment appelait-on l'Espagne musulmane ?", en: "What was Muslim Spain called?" }, [{ fr: "Al-Maghrib", en: "Al-Maghrib" }, { fr: "Al-Andalus", en: "Al-Andalus" }, { fr: "Al-Cham", en: "Al-Sham" }], 1, { fr: "Al-Andalus désigne les terres musulmanes de la péninsule Ibérique. Al-Cham désigne le Levant.", en: "Al-Andalus refers to the Muslim lands of the Iberian Peninsula. Al-Sham refers to the Levant." }),
    ],
    quetes: [
      { fr: "Range ou nettoie un lieu partagé (salle de prière, cage d'escalier, cuisine commune) sans le dire à personne.", en: "Tidy or clean a shared space (prayer room, stairwell, shared kitchen) without telling anyone." },
      { fr: "Ramasse un déchet dans la rue ou dans un parc.", en: "Pick up a piece of litter in the street or a park." },
      { fr: "Fais un compliment sincère à quelqu'un sur son travail.", en: "Give someone a sincere compliment on their work." },
    ],
  },
  {
    slug: "tombouctou",
    nom: { fr: "Tombouctou", en: "Timbuktu" },
    nomAr: "تمبكتو",
    science: { fr: "Les manuscrits et l'histoire", en: "Manuscripts and history" },
    accroche: { fr: "La ville aux milliers de manuscrits.", en: "The city of countless manuscripts." },
    histoire: [
      {
        fr: "Tombouctou, au Mali, près du fleuve Niger, a été un grand centre de savoir du Sahel, surtout aux XVe et XVIe siècles. Ses trois grandes mosquées, Djingareyber, Sankoré et Sidi Yahia, sont inscrites au patrimoine mondial de l'UNESCO depuis 1988.",
        en: "Timbuktu, in Mali, near the Niger river, was a great centre of learning in the Sahel, especially in the 15th and 16th centuries. Its three great mosques, Djingareyber, Sankore and Sidi Yahia, have been UNESCO World Heritage sites since 1988.",
      },
      {
        fr: "La mosquée Djingareyber date de l'époque de Mansa Moussa, au XIVe siècle. La mosquée de Sankoré, autour de laquelle enseignaient les savants, a été reconstruite entre 1578 et 1582 par le cadi al-Aqib. Les familles de la ville conservent encore des centaines de milliers de manuscrits.",
        en: "The Djingareyber mosque dates from the time of Mansa Musa, in the 14th century. The Sankore mosque, around which scholars taught, was rebuilt between 1578 and 1582 by the qadi al-Aqib. The city's families still preserve hundreds of thousands of manuscripts.",
      },
    ],
    savants: ["ahmad-baba"],
    leSavaisTu: {
      fr: "Les manuscrits de Tombouctou ne parlent pas que de religion : on y trouve aussi de l'astronomie, des mathématiques, de la médecine et du droit.",
      en: "Timbuktu's manuscripts are not only about religion: they also cover astronomy, mathematics, medicine and law.",
    },
    quiz: [
      q({ fr: "Près de quel fleuve se trouve Tombouctou ?", en: "Which river is Timbuktu near?" }, [{ fr: "Le Niger", en: "The Niger" }, { fr: "Le Nil", en: "The Nile" }, { fr: "Le Sénégal", en: "The Senegal" }], 0, { fr: "Tombouctou se trouve près du Niger, au Mali.", en: "Timbuktu lies near the Niger, in Mali." }),
      q({ fr: "Quelles mosquées de Tombouctou sont inscrites à l'UNESCO ?", en: "Which Timbuktu mosques are UNESCO sites?" }, [{ fr: "Al-Azhar et al-Aqsa", en: "Al-Azhar and al-Aqsa" }, { fr: "Djingareyber, Sankoré et Sidi Yahia", en: "Djingareyber, Sankore and Sidi Yahia" }, { fr: "Al-Qarawiyyin", en: "Al-Qarawiyyin" }], 1, { fr: "Les trois grandes mosquées de Tombouctou sont Djingareyber, Sankoré et Sidi Yahia.", en: "Timbuktu's three great mosques are Djingareyber, Sankore and Sidi Yahia." }),
      q({ fr: "Où Ahmad Baba a-t-il été déporté après la conquête marocaine ?", en: "Where was Ahmad Baba deported after the Moroccan conquest?" }, [{ fr: "À Fès", en: "To Fez" }, { fr: "À Marrakech", en: "To Marrakesh" }, { fr: "Au Caire", en: "To Cairo" }], 1, { fr: "Ahmad Baba a été déporté à Marrakech, où il a continué d'enseigner, avant de revenir à Tombouctou en 1608.", en: "Ahmad Baba was deported to Marrakesh, where he kept teaching, before returning to Timbuktu in 1608." }),
    ],
    quetes: [
      { fr: "Demande à un aîné de ta famille de te raconter une histoire de vos ancêtres, et note-la pour la transmettre.", en: "Ask an elder in your family to tell you a story about your ancestors, and write it down to pass it on." },
      { fr: "Prends soin de tes livres, ou donne ceux que tu ne lis plus.", en: "Look after your books, or give away the ones you no longer read." },
      { fr: "Appelle un parent ou un aîné que tu n'as pas appelé depuis longtemps.", en: "Call a relative or an elder you have not called in a long time." },
    ],
  },
];

export function villeParSlug(slug: string): Ville | undefined {
  return VILLES.find((v) => v.slug === slug);
}

/** Version allégée d'une ville, dans une langue, pour la carte et les listes. */
export function villesPourCarte(langue: "fr" | "en") {
  return VILLES.map((v) => ({
    slug: v.slug,
    nom: v.nom[langue],
    nomCarte: v.nom[langue].split(" (")[0]!,
    nomAr: v.nomAr,
    science: v.science[langue],
    accroche: v.accroche[langue],
    monument: NOMS_MONUMENTS[v.slug]?.[langue] ?? "",
  }));
}
