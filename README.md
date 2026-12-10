# Radu Ichiro — Personal website

🇫🇷 [Lire en français](README.fr.md)

**Live site: https://radu-portfolio-dusky.vercel.app**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/preview-dark.png">
  <img alt="Home page of the personal website" src="docs/preview-light.png">
</picture>

## What it is

A one-page personal website in **English and French** that presents my background, experience, skills and contact details. Each section is designed like a Mac app (Notes, Files, Settings, Maps, Mail) with a dock as the menu, and a hand-drawn animated globe follows my route **Bucharest → Paris → Japan**.

## Highlights

- Bilingual (EN / FR), night and day themes, preferences remembered
- Animated globe drawn by hand on a canvas, no library
- Smooth "spring" motion inspired by Apple devices, written in plain CSS
- Respects accessibility settings: reduced motion, reduced transparency, increased contrast
- Animations pause off screen and with the pause button
- Works on phones, with touch-friendly navigation

## Built with

![React](https://img.shields.io/badge/React_18-0b1510?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-0b1510?style=flat-square&logo=typescript&logoColor=3178C6) ![Vite](https://img.shields.io/badge/Vite_6-0b1510?style=flat-square&logo=vite&logoColor=646CFF) ![CSS Modules](https://img.shields.io/badge/CSS_Modules-0b1510?style=flat-square&logo=cssmodules&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-0b1510?style=flat-square&logo=vercel&logoColor=white) ![Claude Code](https://img.shields.io/badge/Built_with_Claude_Code-0b1510?style=flat-square&logo=claude&logoColor=D97757)

## Run it locally

Requires Node.js 22.12 or newer.

```bash
npm ci        # install the exact dependency versions
npm run dev   # local server on http://localhost:5173
```

The texts live in `src/content.ts`. Every push to `main` is deployed automatically by Vercel.

The full technical documentation (structure, deployment, security) is in the [French README](README.fr.md).
