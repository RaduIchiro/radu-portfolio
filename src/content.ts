/**
 * All editable content of the site lives in this file, in English and French.
 * Leave an optional value as "" to hide the matching element.
 */

export type Lang = "en" | "fr";
export type Theme = "dark" | "light";
/** Index into CITIES: 0 = Bucharest, 1 = Paris, 2 = Nagoya */
export type CityIndex = 0 | 1 | 2;
/** Highlighter colour of a label */
export type Ink = "yellow" | "green" | "pink" | "lilac" | "blue";
/** Sections, each drawn as the window of a Mac-like app */
export type SectionId = "about" | "experience" | "skills" | "education" | "contact";

export interface Settings {
  name1: string;
  name2: string;
  initials: string;
  email: string;
  linkedin: string;
  /** The long-term investment portfolio site */
  investmentsUrl: string;
  /** Path of a photo placed in /public, e.g. "/photo.jpg" */
  photo: string;
  /** Paths of PDF files placed in /public, e.g. "/cv-en.pdf" */
  cvEn: string;
  cvFr: string;
  defaultLang: Lang;
  defaultTheme: Theme;
}

export interface Experience {
  /** File name shown in the list */
  file: string;
  when: string;
  title: string;
  org: string;
  points: string[];
  tags: string[];
  /** Optional link shown in the note once the file is open */
  link?: { href: string; label: string };
}

export interface Skill {
  name: string;
  note?: string;
}

export interface SkillGroup {
  title: string;
  ink: Ink;
  items: Skill[];
}

export interface EducationItem {
  city: CityIndex;
  when: string;
  title: string;
  org: string;
}

export interface Copy {
  /** Section names, used by the dock and the window titles */
  sections: Record<SectionId, string>;
  /** Name of the app each section is drawn as */
  apps: Record<SectionId, string>;
  langButton: string;
  langLabel: string;
  themeToDark: string;
  themeToLight: string;
  pause: string;
  play: string;
  appName: string;
  clockCity: string;
  dockLabel: string;
  /** Dock button back to the lock screen */
  home: string;
  /** Short link to the investment portfolio, in the menu bar */
  investmentsShort: string;
  /** Long name of the investment portfolio (dock tip, footer) */
  investments: string;
  /** Guide cursor: short help bubbles pointing at the controls that are easy to miss */
  hints: {
    name: string;
    close: string;
    pause: { text: string; action: string };
    files: { text: string; action: string };
    lang: { text: string; action: string };
  };
  /** Home screen, drawn as a lock screen */
  hero: {
    role: string;
    place: string;
    lede: string;
    cta: string;
    widgetTitle: string;
    widgetSub: string;
    glanceTitle: string;
    unlock: string;
    /** Notification that slides down on the lock screen and leads to the Mail app */
    notice: { app: string; when: string; text: string };
  };
  about: {
    title: string;
    allNotes: string;
    factsTitle: string;
    short: string;
    long: string[];
    facts: { text: string; ink: Ink }[];
  };
  experience: {
    title: string;
    intro: string;
    favorites: string;
    allFiles: string;
    tags: string;
    count: (n: number) => string;
    name: string;
    date: string;
    preview: string;
    items: Experience[];
  };
  skills: { title: string; intro: string; groups: SkillGroup[] };
  education: {
    title: string;
    route: string;
    cities: [string, string, string];
    items: EducationItem[];
  };
  contact: {
    title: string;
    intro: string;
    newMessage: string;
    to: string;
    subject: string;
    subjectText: string;
    send: string;
    copied: string;
    elsewhere: string;
    linkedin: string;
    cvEn: string;
    cvFr: string;
    place: string;
  };
}

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  email: "radu.ichiro@gmail.com",
  linkedin: "https://www.linkedin.com/in/radu-ichiro-%C8%99erban-nakamura-117740278",
  investmentsUrl: "https://radu-investments.vercel.app",
  photo: "/portrait.jpg",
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

/** Order of the sections (dock and page) */
export const SECTION_ORDER: SectionId[] = ["about", "experience", "skills", "education", "contact"];

export const COPY: Record<Lang, Copy> = {
  en: {
    sections: { about: "About", experience: "Experience", skills: "Skills", education: "Education", contact: "Contact" },
    apps: { about: "Notes", experience: "Files", skills: "Settings", education: "Maps", contact: "Mail" },
    langButton: "FR",
    langLabel: "Français",
    themeToDark: "Night",
    themeToLight: "Day",
    pause: "Pause animations",
    play: "Play animations",
    appName: "Radu Ichiro Serban Nakamura",
    clockCity: "Nagoya",
    dockLabel: "Sections",
    home: "Home",
    investmentsShort: "Portfolio",
    investments: "Long-term portfolio",
    hints: {
      name: "Radu",
      close: "Close the tip",
      pause: { text: "Too much movement? Pause the animations here.", action: "Pause" },
      files: { text: "Click a file to preview it.", action: "Show the next file" },
      lang: { text: "Vous préférez le français ? Le site existe aussi en français.", action: "Lire en français" }
    },
    hero: {
      role: "Global BBA student",
      place: "NUCB · Nagoya, Japan",
      lede: "French & Romanian citizen. Grew up between Bucharest and Paris, now studying business in Japan.",
      cta: "See my experience",
      widgetTitle: "Bucharest · Paris · Nagoya",
      widgetSub: "Local time",
      glanceTitle: "At a glance",
      unlock: "Scroll to unlock",
      notice: { app: "Mail", when: "now", text: "Hello 👋 Want to talk? Write to me." }
    },
    about: {
      title: "Three countries, three languages",
      allNotes: "All notes",
      factsTitle: "Key facts",
      short:
        "French-Romanian business student, based in Nagoya. I work in French, Romanian and English, and I am drawn to finance and to building projects across cultures.",
      long: [
        "I spent my childhood in Bucharest, at the French school, before finishing secondary school in Paris. In 2026 I moved to Japan to start a Global BBA at the Nagoya University of Commerce & Business.",
        "Alongside my studies I manage my own long-term investment portfolio, which taught me to write down rules before acting and to stick to them. Before university, I spent eight months welcoming international guests at a guesthouse and served as a cadet of the French Republican Guard."
      ],
      facts: [
        { text: "French — native", ink: "blue" },
        { text: "Romanian — native", ink: "yellow" },
        { text: "English — B2", ink: "pink" },
        { text: "EU work authorisation", ink: "green" }
      ]
    },
    experience: {
      title: "Experience",
      intro: "Experience and projects. Click a file to preview it.",
      favorites: "Favourites",
      allFiles: "Experience",
      tags: "Tags",
      count: (n) => `${n} item${n > 1 ? "s" : ""}`,
      name: "Name",
      date: "Date",
      preview: "Preview",
      items: [
        {
          file: "republican-guard.doc",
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
          file: "maison-scheffer.doc",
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
          file: "investment-portfolio.doc",
          when: "Since Nov. 2026",
          title: "Long-term investment portfolio",
          org: "Personal project · Interactive Brokers",
          points: [
            "Opened and run my own brokerage account, invested for a 5 to 10-year horizon.",
            "Fixed monthly contributions, with a diversified ETF core.",
            "Written investment rules: limit orders only, scheduled reviews, every change documented before it is applied."
          ],
          tags: ["Personal finance", "Risk management", "Discipline"],
          link: { href: "https://radu-investments.vercel.app", label: "See the portfolio" }
        }
      ]
    },
    skills: {
      title: "Skills",
      intro: "What I bring to a team.",
      groups: [
        {
          title: "Languages",
          ink: "blue",
          items: [
            { name: "French", note: "Native" },
            { name: "Romanian", note: "Native" },
            { name: "English", note: "B2 · TOEFL" }
          ]
        },
        {
          title: "Tools",
          ink: "yellow",
          items: [{ name: "Excel" }, { name: "PowerPoint" }, { name: "Interactive Brokers" }, { name: "TradingView" }]
        },
        {
          title: "Business & finance",
          ink: "green",
          items: [
            { name: "Case studies", note: "NUCB" },
            { name: "Accounting basics", note: "NUCB" },
            { name: "Portfolio building", note: "Practice" }
          ]
        },
        {
          title: "People skills",
          ink: "lilac",
          items: [
            { name: "Customer relations", note: "Maison Scheffer" },
            { name: "Discipline", note: "Republican Guard" },
            { name: "Adaptability", note: "3 countries" }
          ]
        }
      ]
    },
    education: {
      title: "Where I studied",
      route: "Route",
      cities: ["Bucharest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – present", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japan" },
        { city: 1, when: "2024 – 2026", title: "French Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "Until 2016", title: "Primary school", org: "Lycée français Anna de Noailles, Bucharest" }
      ]
    },
    contact: {
      title: "Let's talk.",
      intro: "Open to internships, projects and conversations.",
      newMessage: "New message",
      to: "To:",
      subject: "Subject:",
      subjectText: "Hello Radu",
      send: "Write to me",
      copied: "Address copied",
      elsewhere: "Also on",
      linkedin: "LinkedIn",
      cvEn: "CV (EN)",
      cvFr: "CV (FR)",
      place: "Nagoya · Paris · Bucharest"
    }
  },
  fr: {
    sections: { about: "À propos", experience: "Expériences", skills: "Compétences", education: "Études", contact: "Contact" },
    apps: { about: "Notes", experience: "Fichiers", skills: "Réglages", education: "Plans", contact: "Mail" },
    langButton: "EN",
    langLabel: "English",
    themeToDark: "Nuit",
    themeToLight: "Jour",
    pause: "Mettre les animations en pause",
    play: "Relancer les animations",
    appName: "Radu Ichiro Serban Nakamura",
    clockCity: "Nagoya",
    dockLabel: "Sections",
    home: "Accueil",
    investmentsShort: "Portefeuille",
    investments: "Portefeuille long terme",
    hints: {
      name: "Radu",
      close: "Fermer l'astuce",
      pause: { text: "Trop de mouvement ? Mettez les animations en pause ici.", action: "Pause" },
      files: { text: "Cliquez sur un fichier pour l'aperçu.", action: "Fichier suivant" },
      lang: { text: "Prefer English? The site is also in English.", action: "Read in English" }
    },
    hero: {
      role: "Étudiant en Global BBA",
      place: "NUCB · Nagoya, Japon",
      lede: "Nationalités française et roumaine. Grandi entre Bucarest et Paris, j'étudie aujourd'hui le business au Japon.",
      cta: "Voir mon parcours",
      widgetTitle: "Bucarest · Paris · Nagoya",
      widgetSub: "Heure locale",
      glanceTitle: "En bref",
      unlock: "Faites défiler pour déverrouiller",
      notice: { app: "Mail", when: "maintenant", text: "Bonjour 👋 On en parle ? Écrivez-moi." }
    },
    about: {
      title: "Trois pays, trois langues",
      allNotes: "Toutes les notes",
      factsTitle: "Faits clés",
      short:
        "Étudiant franco-roumain en business, basé à Nagoya. Je travaille en français, en roumain et en anglais, et je m'intéresse à la finance et aux projets qui relient les cultures.",
      long: [
        "J'ai passé mon enfance à Bucarest, à l'école française, avant de terminer le lycée à Paris. En 2026, je suis parti au Japon pour commencer un Global BBA à la Nagoya University of Commerce & Business.",
        "En parallèle de mes études, je gère mon propre portefeuille d'investissement à long terme, ce qui m'a appris à écrire mes règles avant d'agir et à m'y tenir. Avant l'université, j'ai passé huit mois à accueillir une clientèle internationale dans une maison d'hôtes et j'ai été cadet de la Garde républicaine."
      ],
      facts: [
        { text: "Français — langue maternelle", ink: "blue" },
        { text: "Roumain — langue maternelle", ink: "yellow" },
        { text: "Anglais — B2", ink: "pink" },
        { text: "Autorisé à travailler dans l'UE", ink: "green" }
      ]
    },
    experience: {
      title: "Expériences",
      intro: "Expériences et projets. Cliquez sur un fichier pour l'aperçu.",
      favorites: "Favoris",
      allFiles: "Expériences",
      tags: "Étiquettes",
      count: (n) => `${n} élément${n > 1 ? "s" : ""}`,
      name: "Nom",
      date: "Date",
      preview: "Aperçu",
      items: [
        {
          file: "garde-republicaine.doc",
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
          file: "maison-scheffer.doc",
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
          file: "portefeuille.doc",
          when: "Depuis nov. 2026",
          title: "Portefeuille d'investissement à long terme",
          org: "Projet personnel · Interactive Brokers",
          points: [
            "Ouverture et gestion de mon propre compte-titres, avec un horizon de 5 à 10 ans.",
            "Versements mensuels fixes, autour d'un socle d'ETF diversifiés.",
            "Règles écrites : ordres à cours limité uniquement, revues programmées, tout changement documenté avant d'être appliqué."
          ],
          tags: ["Finance personnelle", "Gestion du risque", "Discipline"],
          link: { href: "https://radu-investments.vercel.app", label: "Voir le portefeuille" }
        }
      ]
    },
    skills: {
      title: "Compétences",
      intro: "Ce que j'apporte à une équipe.",
      groups: [
        {
          title: "Langues",
          ink: "blue",
          items: [
            { name: "Français", note: "Maternelle" },
            { name: "Roumain", note: "Maternelle" },
            { name: "Anglais", note: "B2 · TOEFL" }
          ]
        },
        {
          title: "Outils",
          ink: "yellow",
          items: [{ name: "Excel" }, { name: "PowerPoint" }, { name: "Interactive Brokers" }, { name: "TradingView" }]
        },
        {
          title: "Business et finance",
          ink: "green",
          items: [
            { name: "Études de cas", note: "NUCB" },
            { name: "Bases de compta", note: "NUCB" },
            { name: "Gestion de portefeuille", note: "Pratique" }
          ]
        },
        {
          title: "Compétences humaines",
          ink: "lilac",
          items: [
            { name: "Relation client", note: "Maison Scheffer" },
            { name: "Discipline", note: "Garde républicaine" },
            { name: "Adaptabilité", note: "3 pays" }
          ]
        }
      ]
    },
    education: {
      title: "Où j'ai étudié",
      route: "Itinéraire",
      cities: ["Bucarest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – aujourd'hui", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japon" },
        { city: 1, when: "2024 – 2026", title: "Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "Jusqu'en 2016", title: "École primaire", org: "Lycée français Anna de Noailles, Bucarest" }
      ]
    },
    contact: {
      title: "Parlons-en.",
      intro: "Ouvert aux stages, aux projets et aux échanges.",
      newMessage: "Nouveau message",
      to: "À :",
      subject: "Objet :",
      subjectText: "Bonjour Radu",
      send: "M'écrire",
      copied: "Adresse copiée",
      elsewhere: "Aussi sur",
      linkedin: "LinkedIn",
      cvEn: "CV (EN)",
      cvFr: "CV (FR)",
      place: "Nagoya · Paris · Bucarest"
    }
  }
};
