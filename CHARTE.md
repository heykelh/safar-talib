# Charte éditoriale de Safar at-Talib

Safar at-Talib est un outil d'apprentissage fait par des humains, avec l'aide de programmes informatiques. Il peut se tromper. Cette charte s'impose à tout contenu et à tout code du projet.

## 1. Aucun texte sacré écrit de mémoire

Aucun verset du Coran, aucun hadith, aucune invocation n'est tapé à la main ni généré par une intelligence artificielle. Ces textes viennent uniquement d'une source déclarée dans `data/sources.json`, épinglée sur une version précise, et dont l'empreinte (sha256) est enregistrée dans `data/manifeste.json`.

## 1 bis. Le Coran

Le texte affiché est celui du mushaf de Médine (rasm uthmani, lecture Hafs), version 13 du Complexe du roi Fahd. À chaque construction, `pipeline/coran.py` le compare, verset par verset, lettres ET voyelles, à une seconde saisie indépendante (Khaled Hosny), qui n'est jamais affichée. Les écarts connus et expliqués sont listés dans `data/coran/ecarts-connus.json` ; tout écart nouveau bloque la publication.

Une seule correction d'affichage est appliquée : retirer l'espace parasite que la conversion du dépôt source a inséré entre un tanwin et l'alif qui le suit dans le même mot. La contre-vérification prouve que ces lettres forment bien un seul mot.

Les passages proposés à la lecture sont tirés au hasard parmi les 556 sections du Coran. Aucun texte n'est généré. Les traductions sont présentées comme « traduction du sens ».

## 2. Le texte source n'est jamais modifié

Le pipeline publie le texte octet pour octet. Une erreur repérée ne se corrige pas en silence : elle s'inscrit dans `data/relecture/registre.csv` avec le statut `a_corriger`, et le texte est retiré de l'application jusqu'à vérification.

## 3. Relecture humaine obligatoire

Chaque élément (texte arabe, traduction, quête) a un statut : `non_relu`, `valide` ou `a_corriger`.

- Un statut `valide` exige le nom du relecteur. Le pipeline refuse sinon.
- Tant qu'un contenu n'est pas relu, l'application l'affiche avec la mention « pas encore relu ».
- L'application affiche le statut de relecture sur chaque page.

## 3 bis. Contenu éditorial

L'histoire des villes, les biographies des savants, les quiz et les quêtes sont du contenu éditorial, rédigé par l'équipe (`web/src/contenu/`). Ils s'en tiennent à des faits historiques établis et ne citent ni verset ni hadith : les textes sacrés viennent uniquement des sources du pipeline. Ces contenus sont relus par le comité comme le reste.

## 3 ter. La Quête (le jeu)

La Quête est un jeu de questions sans fin. Ses règles :

- Les questions sur les sourates (ordre, numéro, nombre de versets) sont calculées par le code à partir du texte vérifié du mushaf de Médine. Les nombres de versets suivent la lecture de Hafs, et l'application le précise.
- Les hadiths sont des textes à trous tirés mot pour mot de la source : on masque un mot, on ne réécrit rien.
- Les autres questions (sîra, pratique, vocabulaire, situations) sont rédigées à la main dans `web/src/lib/quete/banque.ts`. Elles s'en tiennent aux faits qui font consensus, ne citent ni verset ni hadith, et restent marquées « pas encore relue » jusqu'à leur relecture.
- Aucune question sur un point où les savants divergent (par exemple le classement mecquois ou médinois de certaines sourates).
- Les situations portent sur le bon comportement, pas sur des avis juridiques détaillés.
- Le score n'a pas de limite et reste sur l'appareil. Pas de classement : les points encouragent, ils ne mesurent pas la valeur d'une personne.

## 3 quater. Phonétique, bibliothèque et parcours

- La phonétique du Coran est calculée par des règles fixes à partir du texte arabe vérifié, jamais saisie à la main ni générée par une IA. Elle est contre-vérifiée avec une translittération publiée, et l'application rappelle qu'elle ne remplace pas l'apprentissage du tajwid.
- Les grands recueils de hadiths sont affichés mot pour mot depuis la source, après vérification d'une empreinte par chapitre. Une traduction dont la source ne nomme pas le traducteur est signalée comme telle.
- Les parcours de la 'umra, du Hajj et du Ramadan s'en tiennent aux étapes sur lesquelles les écoles s'accordent, signalent les divergences (par exemple le nombre de rak'at des tarawih) et renvoient vers les savants pour les détails.
- Les rappels du téléphone sont programmés sur l'appareil : aucune donnée n'est envoyée.

## 3 quinquies. Invocations, dhikr, sadaqa jariya, médecine prophétique

- Les invocations suivent l'organisation et les références de la Citadelle du musulman (Hisn al-Muslim), mais les textes affichés viennent uniquement des recueils de hadiths vérifiés et du Coran. L'extrait arabe est découpé automatiquement dans le hadith source par le pipeline, qui échoue s'il ne le trouve pas.
- La phonétique des invocations est calculée par le même moteur que celle du Coran (mode « écriture standard ») ; elle peut contenir des erreurs et ne remplace pas l'apprentissage auprès d'un enseignant.
- Le guide des puits résume des sources techniques citées (WaterAid, OMS, FAO). Il ne remplace ni une étude du terrain ni des puisatiers qualifiés.
- La médecine prophétique présente les hadiths, puis ce que disent les autorités de santé (EMA, EFSA, CDC, FDA, TGA). Aucune dose n'est donnée. Aucun tutoriel d'incision pour la hijama : seulement le déroulé d'une séance sérieuse, les contre-indications, l'hygiène et le cadre légal. Rien ici ne remplace un médecin ou un pharmacien.

## 4. Aucune fatwa

Safar at-Talib aide à apprendre et à pratiquer. L'application ne tranche pas les questions de jurisprudence. Quand les savants divergent, elle présente les avis avec leurs sources, sans choisir, et renvoie vers les gens de science.

## 5. Les degrés d'authenticité ne s'inventent pas

Un degré (sahih, hasan, da'if...) n'est affiché que s'il figure dans la source, avec le nom du savant qui l'a donné. Si plusieurs savants divergent, tous les avis sont affichés. Si la source n'en donne pas, l'application le dit.

## 6. Les actes restent privés

Les bonnes actions notées dans l'application restent sur l'appareil de la personne. Pas de serveur, pas de classement, pas de comparaison, pour préserver la sincérité de l'intention.

## 7. Respect dans la représentation

Aucune représentation des prophètes, de leurs épouses ni des compagnons, ni d'aucun personnage. Les villes sont illustrées par leur monument phare, dessiné simplement. Pas de musique instrumentale. Le texte arabe est toujours affiché en police nette.

## 8. Humilité

Chaque écran rappelle que l'outil peut se tromper et invite à vérifier par soi-même.

Wa Allahu a'lam : et Allah sait mieux.
