# Radu Ichiro Serban Nakamura — Portfolio

**Site en ligne : https://radu-portfolio-dusky.vercel.app**

Site portfolio personnel d'une seule page, style speakeasy Art déco, en anglais et en français.

**Stack :** React 18 · TypeScript (strict) · Vite 6 · CSS Modules · polices auto-hébergées (Limelight, Josefin Sans).

## Fonctionnalités

- Écran d'accueil : photo dans une arche Art déco, trois horloges à l'heure réelle (Bucarest, Paris, Nagoya), reflet doré sur le nom
- Poussière d'or animée sur toute la page (canvas)
- Expériences présentées comme une main de cartes que l'on retourne
- Compétences présentées comme une carte Art déco (panneaux par catégorie, style menu de speakeasy)
- Globe doré animé (Bucarest → Paris → Nagoya) relié aux tickets d'études
- Bouton anglais / français, thème nuit / jour, bouton pause des animations (préférences mémorisées)
- Respecte « réduire les animations » du système ; animations prévues pour tenir 60 images par seconde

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

- `SETTINGS` : nom, initiales, e-mail, lien LinkedIn, photo, CV, langue et thème par défaut
- `COPY.en` / `COPY.fr` : tous les textes, expériences, compétences et études, en anglais et en français

Pour ajouter une photo ou des CV, placez les fichiers dans `public/` (par exemple `public/photo.jpg`) et indiquez le chemin dans `SETTINGS` (`photo: "/photo.jpg"`). Laisser une valeur vide (`""`) masque l'élément correspondant.

## Structure

```
src/
├── App.tsx                 # assemblage des sections
├── main.tsx                # point d'entrée, polices et styles globaux
├── content.ts              # tout le contenu éditable et ses types
├── components/             # une section ou un élément par fichier, chacun avec son CSS Module
├── hooks/                  # préférences (langue, thème, pause), visibilité, media queries, boucle canvas
├── lib/                    # rendu du globe et de la poussière d'or, utilitaires
└── styles/global.css       # variables de thème, base, boutons
public/
├── favicon.svg
└── theme.js                # applique le thème enregistré avant l'affichage
```

## Déploiement (Vercel)

Le projet est détecté automatiquement par Vercel comme projet **Vite** :

- Commande de build : `npm run build`
- Dossier de sortie : `dist`
- Commande d'installation : `npm ci` (fixée dans `vercel.json`)
- Aucune variable d'environnement n'est nécessaire

Une fois le dépôt GitHub relié à un projet Vercel, chaque commit poussé sur `main` déclenche automatiquement un nouveau déploiement de production, et chaque autre branche un déploiement de prévisualisation.

## Sécurité

`vercel.json` ajoute les en-têtes de protection, dont une politique de contenu stricte : seuls les fichiers du site sont chargés et aucun script n'est écrit dans la page. Ajouter un service externe (police, statistiques, vidéo, formulaire…) demande d'abord de l'autoriser dans `vercel.json`.
