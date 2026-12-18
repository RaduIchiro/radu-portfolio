# Radu Ichiro — Portfolio

🇬🇧 [Read in English](README.md)

**Site en ligne : https://radu-portfolio-dusky.vercel.app**

Site portfolio personnel d'une seule page, en anglais et en français. Il reprend la base de mon [portefeuille long terme](https://radu-investments.vercel.app) (mêmes couleurs, polices, verre liquide façon macOS, mode nuit par défaut) mais avec sa propre idée : **chaque section est une application Mac**. L'accueil est un écran de verrouillage, puis viennent Notes, Fichiers, Réglages, Plans et Mail, et le dock en bas de l'écran sert de menu.

**Stack :** React 18 · TypeScript (strict, `noUncheckedIndexedAccess`) · Vite 6 · CSS Modules · police système SF Pro partout (chiffres tabulaires). Globe dessiné à la main en canvas, icônes d'apps en SVG, sans bibliothèque.

## Fonctionnalités

- **Écran de verrouillage** (accueil) : date et grande heure de Nagoya, photo ronde, nom, rôle, bouton vers les expériences, widget avec l'heure réelle de Bucarest, Paris et Nagoya, widget « En bref » (langues, autorisation de travail), widget « Itinéraire » : sur grand écran, une souris de Mac clique sur l'avion, qui décolle et vole en grandes courbes jusqu'au centre de chaque carte postale dessinée (Palais du Parlement en haut à gauche, tour Eiffel en haut à droite, château de Nagoya en bas à gauche), s'y arrête une seconde, puis repart en laissant une traînée pointillée qui s'efface petit à petit, comme sur l'écran d'un avion de ligne ; en vol, la souris fait un clic droit sur l'avion et choisit « Paris » dans un menu ; après l'atterrissage à Nagoya, elle clique dessus (une bulle affiche l'itinéraire), puis le ramène par glisser-déposer jusqu'à Bucarest et tout recommence ; sur téléphone il vole dans le widget, et un fond d'écran vivant (des lumières qui dérivent lentement)
- **Notes** (à propos) : deux notes dans la barre latérale, l'histoire et les faits clés
- **Fichiers** (expériences) : liste de fichiers avec date (Garde républicaine, Maison Scheffer, portefeuille, et deux stages d'observation d'une semaine : Hitachi Vantara à Lisbonne en 2021, Praetorian Trajan à Paris en 2022), aperçu du fichier choisi, étiquettes dans la barre latérale pour filtrer, lien vers le portefeuille
- **Réglages** (compétences) : catégories dans la barre latérale (langues, outils, business et finance, compétences humaines, jeux de stratégie avec les échecs et le shogi, IA · Claude), listes groupées (outils : GitHub, Vercel, TradingView, Interactive Brokers, Excel, PowerPoint ; anglais avec un lien vers le score TOEFL, sans nom ni numéro de rendez-vous ; échecs avec la fiche de la Fédération française des échecs) avec la source de chaque compétence (aucun niveau inventé) ; à la souris, un aperçu apparaît après un court arrêt sur une compétence ; un clic ouvre sa page (textes, liens vers le site), qui grandit depuis la ligne cliquée et s'y referme (bouton retour ou Échap)
- **Plans** (études) : l'itinéraire Bucarest → Paris → Nagoya dans la barre latérale, relié au globe animé
- **Mail** (contact) : un nouveau message déjà adressé, bouton « M'écrire », LinkedIn, portefeuille et CV (si présents), puis une ligne de mentions
- Défilement section par section sur ordinateur (molette, pavé tactile, clavier) ; défilement normal au doigt sur téléphone, où les barres latérales deviennent une rangée de pastilles ; sur téléphone, toutes les zones à toucher font au moins 40 à 44 px, les infos clés de l'accueil sont posées sur une carte givrée deux par deux pour rester lisibles devant le globe, et le guide s'efface quand le menu est ouvert
- Dock en bas de l'écran : un bouton Accueil, puis une icône par section (le nom de la section s'affiche au survol, un point indique celle qui est affichée) et barre de menu avec pause, langue, thème et heure de Nagoya
- Curseur guide « Radu » : trois bulles d'aide (changer de langue, bouton pause, ouvrir un fichier), une seule à la fois, chacune une seule fois par visiteur
- Bouton anglais / français, thème nuit / jour (nuit par défaut), bouton pause (préférences mémorisées)
- Animations : l'écran de verrouillage glisse vers le haut au défilement, chaque fenêtre sort de son icône du dock, les chiffres de l'heure glissent à chaque minute, une notification Mail descend sur l'accueil (une bulle indique pendant 3 secondes qu'il faut appuyer dessus pour trouver mon e-mail), les épingles de l'itinéraire tombent une à une et sautent quand le globe passe sur leur ville
- Animations sur `transform` et `opacity` uniquement en dehors du canvas et du SVG ; les boucles s'arrêtent hors de l'écran, avec le bouton pause et avec « réduire les animations »
- Mouvements « à ressort » comme sur les appareils Apple (courbes CSS `linear()`, sans bibliothèque) : les boutons et les icônes du dock réagissent dès qu'on appuie et rebondissent légèrement au relâchement, les lignes des listes s'allument à l'appui comme dans le Finder, et le passage d'une section à l'autre peut être relancé en plein mouvement sans à-coup
- Réglages d'accessibilité respectés : « réduire les animations » garde seulement des fondus doux, « réduire la transparence » rend le verre opaque et sans flou, « augmenter le contraste » marque le bord des panneaux

## Prérequis

- Node.js 22.12 ou plus récent
- npm

## Installation et développement

```bash
npm ci             # installe exactement les versions du fichier de verrouillage
npm run dev        # serveur local sur http://localhost:5173
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run typecheck` | Vérification TypeScript sans compilation |
| `npm run build` | Vérification des types puis build de production dans `dist/` |
| `npm run preview` | Sert le build de production en local |

## Modifier le contenu

Tous les textes et réglages sont dans **`src/content.ts`** :

- `SETTINGS` : nom, initiales, e-mail, LinkedIn, lien du portefeuille, photo, CV, langue et thème par défaut
- `SECTION_ORDER` : ordre des sections (et des apps du dock)
- `COPY.en` / `COPY.fr` : tous les textes, expériences, compétences et études, en anglais et en français

Pour ajouter les CV, placez les fichiers PDF dans `public/` (par exemple `public/cv-en.pdf`) et indiquez le chemin dans `SETTINGS` (`cvEn: "/cv-en.pdf"`). Laisser une valeur vide (`""`) masque l'élément correspondant.

## Structure

```
src/
├── App.tsx                 # assemblage des sections
├── main.tsx                # point d'entrée, polices et styles globaux
├── content.ts              # tout le contenu éditable et ses types
├── components/             # une app (section) ou un élément par fichier, chacun avec son CSS Module
├── hooks/                  # préférences, visibilité, section affichée, media queries, boucle canvas
├── lib/                    # rendu du globe, file des bulles d'aide, utilitaires
└── styles/global.css       # variables de thème (mêmes que le portefeuille), base
public/
├── favicon.svg
├── og-image.png            # image d'aperçu quand le lien est partagé (1200×630)
├── portrait.jpg
└── theme.js                # applique le thème enregistré avant l'affichage
```

## Déploiement (Vercel)

Le projet est détecté automatiquement par Vercel comme projet **Vite** (build `npm run build`, sortie `dist`, installation `npm ci` fixée dans `vercel.json`, aucune variable d'environnement). Chaque commit sur `main` déclenche un déploiement de production, et chaque autre branche un déploiement de prévisualisation.

## Sécurité

`vercel.json` ajoute les en-têtes de protection, dont une politique de contenu stricte : seuls les fichiers du site sont chargés et aucun script n'est écrit dans la page. Ajouter un service externe (police, statistiques, vidéo, formulaire…) demande d'abord de l'autoriser dans `vercel.json`.
