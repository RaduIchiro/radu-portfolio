# Radu Ichiro Serban Nakamura — Portfolio

**Site en ligne : https://radu-portfolio-dusky.vercel.app**

Site portfolio personnel d'une seule page, en anglais et en français. Il partage le style « bureau du trader » de mon [portefeuille long terme](https://radu-investments.vercel.app), en version « verre liquide » façon macOS (panneaux translucides et floutés sur un fond d'écran doux, boutons de fenêtre rouge, jaune, vert) : un écran d'ordinateur (barre de menu, dossiers, dock, fenêtres, texte sélectionné) avec des objets en papier posés dessus (post-it, feuille, surligneurs).

**Stack :** React 18 · TypeScript (strict, `noUncheckedIndexedAccess`) · Vite 6 · CSS Modules · polices auto-hébergées (Poppins, IBM Plex Mono). Globe dessiné à la main en canvas, objets en SVG, sans bibliothèque.

## Fonctionnalités

- Accueil façon bureau : nom en texte « sélectionné », photo dans une petite fenêtre, widget avec l'heure réelle de Bucarest, Paris et Nagoya, menu clic droit de raccourcis, dossiers vers chaque section
- Défilement section par section sur ordinateur (molette, pavé tactile, clavier : une section par geste, arrêt pile sur la section) ; défilement normal au doigt sur téléphone
- Navigation par un dock en bas de l'écran (agrandissement au survol, un point indique la section affichée) et barre de menu avec lien vers le portefeuille, pause, langue, thème et heure de Nagoya
- Sommaire en quatre objets dessinés en SVG (badge, mallette, pot de surligneurs, globe de bureau) avec étiquettes au surligneur
- Chaque section est une fenêtre : à propos (feuille de papier, faits clés surlignés), expériences (liste de fichiers dont le détail sort en post-it), compétences (étiquettes au surligneur par catégorie, sans niveau inventé), études (globe animé Bucarest → Paris → Nagoya relié aux trois étapes)
- Pied de page de contact : grande phrase, e-mail, LinkedIn, portefeuille et CV (si présents)
- Curseur guide « Radu » : trois bulles d'aide (changer de langue, bouton pause, ouvrir un fichier), une seule à la fois, chacune une seule fois par visiteur
- Bouton anglais / français, thème jour / nuit (jour par défaut), bouton pause (préférences mémorisées)
- Animations d'entrée et petites boucles (souris de démonstration qui utilise le bureau, titre resélectionné, dossiers et objets qui flottent, icône du dock qui rebondit, globe) ; uniquement `transform` et `opacity` en dehors du canvas et du SVG ; les boucles s'arrêtent hors de l'écran, avec le bouton pause et avec « réduire les animations »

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
- `SECTION_ORDER` : ordre des sections et couleur de leur étiquette
- `COPY.en` / `COPY.fr` : tous les textes, expériences, compétences et études, en anglais et en français

Pour ajouter les CV, placez les fichiers PDF dans `public/` (par exemple `public/cv-en.pdf`) et indiquez le chemin dans `SETTINGS` (`cvEn: "/cv-en.pdf"`). Laisser une valeur vide (`""`) masque l'élément correspondant.

## Structure

```
src/
├── App.tsx                 # assemblage des sections
├── main.tsx                # point d'entrée, polices et styles globaux
├── content.ts              # tout le contenu éditable et ses types
├── components/             # une section ou un élément par fichier, chacun avec son CSS Module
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
