# Safar at-Talib (سَفَرُ الطَّالِب) : le voyage de l'étudiant en science

Application web gratuite, en français et en anglais, installable sur téléphone, pour apprendre la science islamique en voyageant de ville en ville sur une carte interactive. Chaque ville est une science, illustrée par sa mosquée phare : on y rencontre ses savants, on réussit son épreuve pour gagner son tampon, et on repart avec une bonne action à faire dans la vraie vie. L'accueil propose chaque jour un passage du Coran (texte du mushaf de Médine, vérifié verset par verset) et une bonne action du jour.

Onze villes : La Mecque, Médine, Jérusalem, Damas, Koufa, Bagdad, Boukhara, Le Caire, Fès, Cordoue, Tombouctou. Médine ouvre sur les 40 hadiths de l'imam an-Nawawi (texte arabe, traductions française et anglaise, épreuve du mot manquant).

Avant toute contribution, lire la [charte éditoriale](CHARTE.md).

## Structure

```
safar-talib/
├── CHARTE.md                    règles éditoriales, non négociables
├── data/
│   ├── sources.json             sources autorisées, épinglées sur un commit
│   ├── manifeste.json           empreintes sha256 des fichiers téléchargés
│   ├── bronze/                  fichiers bruts téléchargés (non versionnés)
│   ├── coran/ecarts-connus.json écarts expliqués entre les deux saisies du Coran
│   ├── relecture/registre.csv   statut de relecture de chaque texte
│   └── quetes/nawawi.json       quêtes liées aux hadiths (fr + en)
├── pipeline/
│   ├── ingest.py                bronze : téléchargement + empreintes
│   ├── build.py                 hadiths : contrôles + publication pour l'app
│   └── coran.py                 Coran : contrôles, contre-vérification, publication
└── web/                         application Next.js (export statique)
    ├── public/coran/sourates/   les 114 sourates (générées par coran.py)
    ├── scripts/generer-carte.mjs génère la carte depuis Natural Earth
    └── src/
        ├── app/[lang]/          pages en /fr/... et /en/...
        ├── contenu/             villes, savants, coordonnées (contenu éditorial)
        ├── data/                nawawi.json, coran.json (pipeline) et carte.json (carte)
        ├── i18n/                textes de l'interface en français et en anglais
        └── components/          carte interactive, quiz, quêtes, carnet...
```

## Installation (Windows, PowerShell)

Prérequis : Python 3.12, Node 22.6 ou plus, pnpm.

```powershell
# 1. Données (aucune dépendance Python externe)
python pipeline\ingest.py
python pipeline\build.py
python pipeline\coran.py
python pipeline\bibliotheque.py

# 2. Application
cd web
pnpm install
pnpm test
pnpm dev
```

Ouvrir http://localhost:3000 : la page d'accueil envoie vers /fr/ ou /en/ selon la langue du navigateur.

Build de production : `pnpm build` (le site complet est généré dans `web\out`).

Le premier `ingest.py` télécharge environ 100 Mo (les grands recueils de hadiths). Les lancements suivants ne retéléchargent que ce qui manque ou a été abîmé.

## Ce que font les pipelines

- `coran.py` : contre-vérifie le texte du Coran, calcule la **phonétique** de chaque verset par des règles fixes (`pipeline/phonetique.py`, en deux rendus : « à la française » et savant) et la contre-vérifie avec une translittération publiée. Les écarts examinés sont listés dans `data/coran/ecarts-phonetique.json` ; tout nouvel écart arrête le pipeline.
- `bibliotheque.py` : contrôle les grands recueils (Bukhari, Muslim, Abu Dawud, Tirmidhi, an-Nasa'i, Ibn Majah, al-Muwatta', Qudsi), calcule une empreinte par chapitre (`web/src/data/bibliotheque.json`) et recopie les sélections thématiques de `data/themes/*.json` (Ramadan, Hajj, sermon, prêches). L'application lit les chapitres sur le CDN de la source au commit épinglé et refuse tout texte dont l'empreinte diffère.

## Application mobile (Android et iPhone) et rappels

Les rappels (dhikr du matin et du soir, bonne action du jour, vendredi) sont des notifications locales programmées sur le téléphone, sans serveur. Ils demandent l'application mobile, construite avec Capacitor.

1. Dans `web/capacitor.config.ts`, mets l'adresse de ton site Vercel dans `server.url` et choisis un `appId` définitif.
2. Android (Windows) : installe Android Studio, puis :
   ```powershell
   cd web
   npx cap add android
   pnpm mobile
   pnpm mobile:android
   ```
   Android Studio s'ouvre : bouton ▶ pour tester sur ton téléphone, puis Build > Generate Signed App Bundle pour le Play Store.
3. iPhone : il faut un Mac avec Xcode (`npx cap add ios`, `pnpm mobile`, `pnpm mobile:ios`).

Coûts : Google Play 25 $ une seule fois ; Apple 99 $ par an. Le site web, lui, reste gratuit.

## Invocations, dhikr, sadaqa jariya, médecine prophétique

- `data/themes/invocations.json`, `adhkar.json`, `jariya.json`, `medecine.json` : choix des hadiths (référence + mot-clé de contrôle + extrait arabe facultatif `debut`/`fin`). `python pipeline/bibliotheque.py` vérifie chaque hadith, découpe l'extrait et calcule sa phonétique.
- `web/src/contenu/invocations.ts` (invocations du Coran), `puits.ts` (guide des puits, idées de sadaqa jariya), `medecine.ts` (fiches, hijama) : contenu éditorial à faire relire, avec sources.
- Pages : `/invocations/`, `/dhikr/`, `/sadaqa-jariya/`, `/medecine-prophetique/`.

## Modifier la carte

La carte est déjà générée (`web/src/data/carte.json`). Pour ajouter une ville ou changer le dessin : modifier `web/src/contenu/lieux.json` (coordonnées) et `web/src/contenu/villes.ts` (contenu), puis lancer `pnpm carte` (environ une minute). Le test `pnpm test` vérifie que chaque ville a sa place sur la carte.

Données géographiques : Natural Earth (domaine public), via le paquet `world-atlas`. Les tracés des fleuves sont approximatifs et décoratifs.

## Relire un contenu

Contenus éditoriaux ajoutés : `web/src/contenu/pelerinage.ts` ('umra et Hajj), `web/src/contenu/preches.ts` (structure du sermon et prêches à retenir), les textes du Ramadan dans `web/src/i18n/textes.ts`, les sélections de hadiths dans `data/themes/`. Tout est marqué « pas encore relu » dans l'application.


Textes sacrés et traductions : ajouter une ligne dans `data/relecture/registre.csv`, puis relancer `python pipeline\build.py` :

```csv
recueil,numero,element,statut,relu_par,date,remarque
nawawi,1,texte_ar,valide,Nom du relecteur,2026-11-20,Conforme à l'édition de référence
nawawi,1,traduction_en,a_corriger,Nom du relecteur,2026-11-20,Le mot X traduit mal le terme Y
```

- `element` : `texte_ar`, `traduction_fr`, `traduction_en` ou `quete`
- `statut` : `non_relu`, `valide` ou `a_corriger`
- Un élément `a_corriger` retire le hadith de l'application jusqu'à vérification.

Contenu éditorial (villes, savants, quiz, quêtes des villes) : fichiers `web/src/contenu/villes.ts` et `web/src/contenu/savants.ts`. Ils sont affichés avec la mention « pas encore relu » tant que le comité ne les a pas validés.

Questions de la Quête : les questions rédigées à la main sont dans `web/src/lib/quete/banque.ts` (une question par ligne, en français et en anglais). Les questions sur les sourates et les hadiths sont générées par `web/src/lib/quete/generateurs.ts` à partir des données vérifiées. `pnpm test` contrôle chaque question : réponses distinctes, bonne réponse présente, deux langues, ordre exact des sourates, hadith reconstitué mot pour mot.

## Garde-fous

`build.py` refuse de publier si :

- un fichier brut ne correspond plus à son empreinte enregistrée ;
- il n'y a pas exactement 42 hadiths, numérotés de 1 à 42, dans chaque langue ;
- un texte est vide, contient un caractère de contrôle, ou n'est pas dans la langue attendue ;
- le texte publié diffère du texte source ;
- un statut `valide` n'a pas de relecteur.

`pnpm test` vérifie aussi que le quiz ne déforme jamais un hadith (dans les deux langues), que chaque ville a son texte en français et en anglais, que chaque quiz a une bonne réponse valide, et que chaque savant cité existe.

## Déploiement gratuit

Cloudflare Pages (gratuit, usage commercial autorisé, utile si des publicités arrivent un jour) :

- Répertoire racine : `web`
- Commande de build : `pnpm build`
- Dossier de sortie : `out`

Vercel Hobby fonctionne aussi techniquement, mais son offre gratuite interdit tout usage commercial.

## Sécurité des dépendances

`web/.npmrc` refuse les paquets publiés il y a moins de 24 heures (`minimum-release-age=1440`). Le fichier `pnpm-lock.yaml` est généré avec cette règle.

## Sources

- Coran : texte du Complexe du roi Fahd (qurancomplex.gov.sa), version 13, et saisie de contrôle de Khaled Hosny, via [fawazahmed0/quran-api](https://github.com/fawazahmed0/quran-api), version `93e6f64`. Traductions du sens : Muhammad Hamidullah (français) et Saheeh International (anglais), via tanzil.net. **À vérifier avant toute publicité** : les conditions d'utilisation de ces deux traductions, qui appartiennent à leurs éditeurs.
- Hadiths : [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api), licence Unlicense (domaine public), version `df57907`. Les traductions française et anglaise viennent de cette source et ne sont pas encore relues.
- Carte : Natural Earth (domaine public).
- Polices : Pixelify Sans, Amiri et Amiri Quran (licence SIL Open Font), servies depuis l'application.

Wa Allahu a'lam : et Allah sait mieux.
