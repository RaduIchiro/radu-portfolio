/**
 * All editable content of the site lives in this file.
 * Leave an optional value as "" to hide the matching element.
 */

export type Lang = "en" | "fr";
export type Theme = "dark" | "light";
export type Suit = "♠" | "♥" | "♦" | "♣";
/** Index into CITIES: 0 = Bucharest, 1 = Paris, 2 = Nagoya */
export type CityIndex = 0 | 1 | 2;

export interface Settings {
  name1: string;
  name2: string;
  initials: string;
  email: string;
  linkedin: string;
  /** Path of a photo placed in /public, e.g. "/photo.jpg" */
  photo: string;
  /** Paths of PDF files placed in /public, e.g. "/cv-en.pdf" */
  cvEn: string;
  cvFr: string;
  defaultLang: Lang;
  defaultTheme: Theme;
}

export interface HandCard {
  rank: string;
  suit: Suit;
  when: string;
  title: string;
  org: string;
  points: string[];
  tags: string[];
}

export interface Skill {
  name: string;
  note?: string;
}

export interface SkillGroup {
  title: string;
  color: string;
  items: Skill[];
}

export interface EducationItem {
  city: CityIndex;
  when: string;
  title: string;
  org: string;
}

export interface Copy {
  nav: { id: SectionId; label: string }[];
  langButton: string;
  themeToDark: string;
  themeToLight: string;
  pause: string;
  play: string;
  menu: string;
  eyebrow: string;
  status: string;
  lede: string;
  ctaWork: string;
  ctaContact: string;
  about: { kicker: string; title: string; short: string; long: string[]; facts: string[] };
  table: { kicker: string; title: string; intro: string; hint: string; flipAll: string; unflipAll: string; hand: HandCard[] };
  skills: { kicker: string; title: string; tipHover: string; tipTouch: string; groups: SkillGroup[] };
  education: { kicker: string; title: string; cities: [string, string, string]; items: EducationItem[] };
  contact: { kicker: string; title: string; intro: string; write: string; cvEn: string; cvFr: string };
  plaques: { linkedin: string; email: string; copy: string; copied: string };
  footer: string;
}

export type SectionId = "about" | "table" | "skills" | "education" | "contact";

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  email: "radu.ichiro@gmail.com",
  linkedin: "https://www.linkedin.com/search/results/people/?keywords=Radu%20Ichiro%20Serban%20Nakamura",
  photo: "",
  cvEn: "",
  cvFr: "",
  defaultLang: "en",
  defaultTheme: "dark"
};

/** Latitude / longitude of the three cities, in CityIndex order */
export const CITIES: readonly [number, number][] = [
  [44.43, 26.1],
  [48.86, 2.35],
  [35.18, 136.91]
];

const SKILL_COLORS = { languages: "#6E1423", tools: "#1F3B2F", business: "#2B2A5C", people: "#5A3A12" } as const;

export const COPY: Record<Lang, Copy> = {
  en: {
    nav: [
      { id: "about", label: "About" },
      { id: "table", label: "Experience" },
      { id: "skills", label: "Skills" },
      { id: "education", label: "Education" },
      { id: "contact", label: "Contact" }
    ],
    langButton: "FR",
    themeToDark: "Night",
    themeToLight: "Day",
    pause: "❚❚ PAUSE",
    play: "▶ PLAY",
    menu: "Menu",
    eyebrow: "◆  NAGOYA  ·  PARIS  ·  BUCHAREST  ◆",
    status: "Global BBA student · Nagoya University of Commerce & Business",
    lede: "French & Romanian citizen. Grew up between Bucharest and Paris, now studying business in Japan.",
    ctaWork: "SEE MY HAND",
    ctaContact: "CONTACT",
    about: {
      kicker: "ABOUT",
      title: "Three countries, three languages",
      short:
        "French-Romanian business student, based in Nagoya. I work in French, Romanian and English, and I am drawn to finance and to building projects across cultures.",
      long: [
        "I spent my childhood in Bucharest, at the French school, before finishing secondary school in Paris. In 2026 I moved to Japan to start a Global BBA at the Nagoya University of Commerce & Business.",
        "Alongside my studies I manage my own long-term investment portfolio, which taught me to write down rules before acting and to stick to them. Before university, I spent eight months welcoming international guests at a guesthouse and served as a cadet of the French Republican Guard."
      ],
      facts: ["French — native", "Romanian — native", "English — B2", "EU work authorisation"]
    },
    table: {
      kicker: "THE TABLE",
      title: "My hand",
      intro: "Experience and projects. Click a card to turn it over.",
      hint: "CLICK TO FLIP",
      flipAll: "TURN ALL CARDS",
      unflipAll: "FACE DOWN AGAIN",
      hand: [
        {
          rank: "J",
          suit: "♠",
          when: "2023 – 2024",
          title: "Cadet",
          org: "Garde républicaine (French Republican Guard)",
          points: [
            "Took part in official state ceremonies as a cadet.",
            "Participated in the welcome ceremony for the state visit of U.S. President Joe Biden to France (June 2024)."
          ],
          tags: ["Discipline", "Protocol", "Teamwork"]
        },
        {
          rank: "Q",
          suit: "♥",
          when: "8 months",
          title: "Guest relations & social media",
          org: "Maison Scheffer — guesthouse",
          points: [
            "Handled guest check-in and check-out in English for an international clientele.",
            "Managed the guesthouse's social media communication."
          ],
          tags: ["Customer service", "English", "Communication"]
        },
        {
          rank: "A",
          suit: "♦",
          when: "Since Nov. 2026",
          title: "Long-term investment portfolio",
          org: "Personal project · Interactive Brokers",
          points: [
            "Opened and run my own brokerage account, invested for a 5 to 10-year horizon.",
            "Fixed monthly contributions, with a diversified ETF core.",
            "Written investment rules: limit orders only, scheduled reviews, every change documented before it is applied."
          ],
          tags: ["Personal finance", "Risk management", "Discipline"]
        }
      ]
    },
    skills: {
      kicker: "SKILLS",
      title: "My chips",
      tipHover: "HOVER TO OPEN",
      tipTouch: "TAP TO OPEN",
      groups: [
        {
          title: "Languages",
          color: SKILL_COLORS.languages,
          items: [
            { name: "French", note: "Native" },
            { name: "Romanian", note: "Native" },
            { name: "English", note: "B2 · TOEFL" }
          ]
        },
        {
          title: "Tools",
          color: SKILL_COLORS.tools,
          items: [{ name: "Excel" }, { name: "PowerPoint" }, { name: "Interactive Brokers" }, { name: "TradingView" }]
        },
        {
          title: "Business & finance",
          color: SKILL_COLORS.business,
          items: [
            { name: "Case studies", note: "NUCB" },
            { name: "Accounting basics", note: "NUCB" },
            { name: "Portfolio building", note: "Practice" }
          ]
        },
        {
          title: "People skills",
          color: SKILL_COLORS.people,
          items: [
            { name: "Customer relations", note: "Maison Scheffer" },
            { name: "Discipline", note: "Republican Guard" },
            { name: "Adaptability", note: "3 countries" }
          ]
        }
      ]
    },
    education: {
      kicker: "EDUCATION",
      title: "Where I studied",
      cities: ["Bucharest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – PRESENT", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japan" },
        { city: 1, when: "2024 – 2026", title: "French Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "UNTIL 2016", title: "Primary school", org: "Lycée français Anna de Noailles, Bucharest" }
      ]
    },
    contact: {
      kicker: "CONTACT",
      title: "Pull up a chair",
      intro: "Open to internships, projects and conversations.",
      write: "WRITE TO ME",
      cvEn: "CASH OUT · CV (EN)",
      cvFr: "CASH OUT · CV (FR)"
    },
    plaques: { linkedin: "LINKEDIN", email: "EMAIL", copy: "COPY", copied: "COPIED ✓" },
    footer: "Nagoya · Paris · Bucharest"
  },
  fr: {
    nav: [
      { id: "about", label: "À propos" },
      { id: "table", label: "Expériences" },
      { id: "skills", label: "Compétences" },
      { id: "education", label: "Études" },
      { id: "contact", label: "Contact" }
    ],
    langButton: "EN",
    themeToDark: "Nuit",
    themeToLight: "Jour",
    pause: "❚❚ PAUSE",
    play: "▶ LECTURE",
    menu: "Menu",
    eyebrow: "◆  NAGOYA  ·  PARIS  ·  BUCAREST  ◆",
    status: "Étudiant en Global BBA · Nagoya University of Commerce & Business",
    lede: "Nationalités française et roumaine. Grandi entre Bucarest et Paris, j'étudie aujourd'hui le business au Japon.",
    ctaWork: "VOIR MA MAIN",
    ctaContact: "CONTACT",
    about: {
      kicker: "À PROPOS",
      title: "Trois pays, trois langues",
      short:
        "Étudiant franco-roumain en business, basé à Nagoya. Je travaille en français, en roumain et en anglais, et je m'intéresse à la finance et aux projets qui relient les cultures.",
      long: [
        "J'ai passé mon enfance à Bucarest, à l'école française, avant de terminer le lycée à Paris. En 2026, je suis parti au Japon pour commencer un Global BBA à la Nagoya University of Commerce & Business.",
        "En parallèle de mes études, je gère mon propre portefeuille d'investissement à long terme, ce qui m'a appris à écrire mes règles avant d'agir et à m'y tenir. Avant l'université, j'ai passé huit mois à accueillir une clientèle internationale dans une maison d'hôtes et j'ai été cadet de la Garde républicaine."
      ],
      facts: ["Français — langue maternelle", "Roumain — langue maternelle", "Anglais — B2", "Autorisé à travailler dans l'UE"]
    },
    table: {
      kicker: "LA TABLE",
      title: "Ma main",
      intro: "Expériences et projets. Cliquez sur une carte pour la retourner.",
      hint: "CLIQUER POUR RETOURNER",
      flipAll: "RETOURNER TOUTES LES CARTES",
      unflipAll: "REMETTRE FACE CACHÉE",
      hand: [
        {
          rank: "V",
          suit: "♠",
          when: "2023 – 2024",
          title: "Cadet",
          org: "Garde républicaine",
          points: [
            "Participation à des cérémonies officielles de l'État en tant que cadet.",
            "Présent à la cérémonie d'accueil de la visite d'État du président américain Joe Biden en France (juin 2024)."
          ],
          tags: ["Discipline", "Protocole", "Esprit d'équipe"]
        },
        {
          rank: "D",
          suit: "♥",
          when: "8 mois",
          title: "Accueil clients et réseaux sociaux",
          org: "Maison Scheffer — maison d'hôtes",
          points: [
            "Gestion des arrivées et départs des clients, en anglais, pour une clientèle internationale.",
            "Gestion de la communication sur les réseaux sociaux de la maison."
          ],
          tags: ["Relation client", "Anglais", "Communication"]
        },
        {
          rank: "A",
          suit: "♦",
          when: "Depuis nov. 2026",
          title: "Portefeuille d'investissement à long terme",
          org: "Projet personnel · Interactive Brokers",
          points: [
            "Ouverture et gestion de mon propre compte-titres, avec un horizon de 5 à 10 ans.",
            "Versements mensuels fixes, autour d'un socle d'ETF diversifiés.",
            "Règles écrites : ordres à cours limité uniquement, revues programmées, tout changement documenté avant d'être appliqué."
          ],
          tags: ["Finance personnelle", "Gestion du risque", "Discipline"]
        }
      ]
    },
    skills: {
      kicker: "COMPÉTENCES",
      title: "Mes jetons",
      tipHover: "SURVOLER POUR OUVRIR",
      tipTouch: "TOUCHER POUR OUVRIR",
      groups: [
        {
          title: "Langues",
          color: SKILL_COLORS.languages,
          items: [
            { name: "Français", note: "Maternelle" },
            { name: "Roumain", note: "Maternelle" },
            { name: "Anglais", note: "B2 · TOEFL" }
          ]
        },
        {
          title: "Outils",
          color: SKILL_COLORS.tools,
          items: [{ name: "Excel" }, { name: "PowerPoint" }, { name: "Interactive Brokers" }, { name: "TradingView" }]
        },
        {
          title: "Business et finance",
          color: SKILL_COLORS.business,
          items: [
            { name: "Études de cas", note: "NUCB" },
            { name: "Bases de compta", note: "NUCB" },
            { name: "Gestion de portefeuille", note: "Pratique" }
          ]
        },
        {
          title: "Compétences humaines",
          color: SKILL_COLORS.people,
          items: [
            { name: "Relation client", note: "Maison Scheffer" },
            { name: "Discipline", note: "Garde républicaine" },
            { name: "Adaptabilité", note: "3 pays" }
          ]
        }
      ]
    },
    education: {
      kicker: "ÉTUDES",
      title: "Où j'ai étudié",
      cities: ["Bucarest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – AUJOURD'HUI", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japon" },
        { city: 1, when: "2024 – 2026", title: "Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "JUSQU'EN 2016", title: "École primaire", org: "Lycée français Anna de Noailles, Bucarest" }
      ]
    },
    contact: {
      kicker: "CONTACT",
      title: "Prenez place",
      intro: "Ouvert aux stages, aux projets et aux échanges.",
      write: "M'ÉCRIRE",
      cvEn: "ENCAISSER · CV (EN)",
      cvFr: "ENCAISSER · CV (FR)"
    },
    plaques: { linkedin: "LINKEDIN", email: "E-MAIL", copy: "COPIER", copied: "COPIÉ ✓" },
    footer: "Nagoya · Paris · Bucarest"
  }
};
