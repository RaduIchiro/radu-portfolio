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
  /** The skill's own page (opened from the Settings list); the first paragraph is also its hover preview */
  about: string[];
  /** Where to see it on the site, or elsewhere */
  links?: { label: string; href: string }[];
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
    /** Small capitals above the name */
    eyebrow: string;
    lede: string;
    cta: string;
    contact: string;
    /** Language and work facts under the buttons */
    specs: { label: string; value: string }[];
    unlock: string;
    /** Description of the globe for screen readers */
    globeLabel: string;
    /** After the current place's time on the globe */
    now: string;
    /** Navigation in the top bar */
    nav: { label: string; href: string; external?: boolean }[];
    navLabel: string;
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
  skills: {
    title: string;
    intro: string;
    groups: SkillGroup[];
    /** Hover preview: how to open the full page */
    more: string;
    /** Back button of a skill's page */
    back: string;
    /** Heading above a skill page's links */
    seeAlso: string;
  };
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
    /** Button that copies the e-mail address */
    copy: string;
    /** Live line under the panel, before the local time */
    nowIn: string;
  };
}

export const SETTINGS: Settings = {
  name1: "Radu Ichiro",
  name2: "Serban Nakamura",
  initials: "RN",
  email: "radu.ichiro@gmail.com",
  linkedin: "https://www.linkedin.com/in/radu-ichiro-serban-nakamura-117740278/",
  investmentsUrl: "https://radu-investments.vercel.app",
  photo: "/portrait.jpg",
  cvEn: "",
  cvFr: "",
  defaultLang: "en",
  defaultTheme: "dark",
};

/** Latitude / longitude of the three cities, in CityIndex order */
export const CITIES: readonly [number, number][] = [
  [44.43, 26.1],
  [48.86, 2.35],
  [35.18, 136.91],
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
      lang: { text: "Vous préférez le français ? Le site existe aussi en français.", action: "Lire en français" },
    },
    hero: {
      eyebrow: "Global BBA · NUCB · Nagoya, Japan",
      lede: "French and Romanian. Grew up between Bucharest and Paris, now studying business in Japan.",
      cta: "See my experience",
      contact: "Get in touch",
      specs: [
        { label: "French", value: "Native" },
        { label: "Romanian", value: "Native" },
        { label: "English", value: "B2" },
        { label: "Work", value: "EU authorised" },
      ],
      unlock: "Scroll to unlock",
      globeLabel: "Globe turning slowly, with Radu's route marked in red: Paris, then Bucharest, then Nagoya, where he lives now.",
      now: "Now",
      nav: [
        { label: "Experience", href: "#experience" },
        { label: "Skills", href: "#skills" },
        { label: "Education", href: "#education" },
        { label: "Contact", href: "#contact" },
        { label: "Investments", href: "https://radu-investments.vercel.app", external: true },
      ],
      navLabel: "Sections",
    },
    about: {
      title: "Three countries, three languages",
      allNotes: "All notes",
      factsTitle: "Key facts",
      short:
        "French-Romanian business student, based in Nagoya. I work in French, Romanian and English, and I am drawn to finance and to building projects across cultures.",
      long: [
        "I spent my childhood in Bucharest, at the French school, before finishing secondary school in Paris. In 2026 I moved to Japan to start a Global BBA at the Nagoya University of Commerce & Business.",
        "Alongside my studies I manage my own long-term investment portfolio, which taught me to write down rules before acting and to stick to them. Before university, I spent eight months welcoming international guests at a guesthouse and served as a cadet of the French Republican Guard.",
      ],
      facts: [
        { text: "French — native", ink: "blue" },
        { text: "Romanian — native", ink: "yellow" },
        { text: "English — B2", ink: "pink" },
        { text: "EU work authorisation", ink: "green" },
      ],
    },
    experience: {
      title: "Experience",
      intro: "Experience and projects, newest first. The globe follows each place.",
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
            "Participated in the welcome ceremony for the state visit of U.S. President Joe Biden to France (June 2024).",
          ],
          tags: ["Discipline", "Protocol", "Teamwork"],
        },
        {
          file: "maison-scheffer.doc",
          when: "8 months",
          title: "Guest relations & social media",
          org: "Maison Scheffer — guesthouse",
          points: ["Handled guest check-in and check-out in English for an international clientele.", "Managed the guesthouse's social media communication."],
          tags: ["Customer service", "English", "Communication"],
        },
        {
          file: "investment-portfolio.doc",
          when: "Since Nov. 2026",
          title: "Long-term investment portfolio",
          org: "Personal project · Interactive Brokers",
          points: [
            "Opened and run my own brokerage account, invested for a 5 to 10-year horizon.",
            "Fixed monthly contributions, with a diversified ETF core.",
            "Written investment rules: limit orders only, scheduled reviews, every change documented before it is applied.",
          ],
          tags: ["Personal finance", "Risk management", "Discipline"],
          link: { href: "https://radu-investments.vercel.app", label: "See the portfolio" },
        },
        {
          file: "praetorian-trajan.doc",
          when: "2022",
          title: "Observation internship (1 week)",
          org: "Praetorian Trajan · Paris",
          points: ["One-week observation internship in Paris."],
          tags: ["Internship"],
        },
        {
          file: "hitachi-vantara.doc",
          when: "2021",
          title: "Observation internship (1 week)",
          org: "Hitachi Vantara · Lisbon",
          points: ["One-week observation internship in Lisbon, Portugal."],
          tags: ["Internship"],
        },
      ],
    },
    skills: {
      title: "Skills",
      intro: "What I bring to a team. Click a skill to open its page.",
      more: "Click to open",
      back: "Skills",
      seeAlso: "See also",
      groups: [
        {
          title: "Languages",
          ink: "blue",
          items: [
            {
              name: "French",
              note: "Native",
              about: [
                "My native language. I was schooled in French from childhood, at the Lycée français Anna de Noailles in Bucharest, then at secondary school in Paris (École Pascal, Collège Sévigné).",
              ],
              links: [{ label: "Where I studied", href: "#education" }],
            },
            {
              name: "Romanian",
              note: "Native",
              about: ["My other native language, the one of my childhood in Bucharest. I am a Romanian as well as a French citizen."],
              links: [{ label: "Where I studied", href: "#education" }],
            },
            {
              name: "English",
              note: "B2 · TOEFL",
              about: [
                "B2 level, certified by the TOEFL in February 2026: 80 out of 120.",
                "I used it every day for eight months at Maison Scheffer, handling check-in and check-out for an international clientele.",
              ],
              links: [
                { label: "More information: my TOEFL score", href: "/toefl-score.png" },
                { label: "Experience", href: "#experience" },
              ],
            },
          ],
        },
        {
          title: "Tools",
          ink: "yellow",
          items: [
            {
              name: "GitHub",
              about: [
                "Where the code of my two websites lives. Every change is saved there as a new version, so nothing is lost and any step can be undone.",
                "When a change is pushed to GitHub, the site is rebuilt and published automatically.",
              ],
              links: [{ label: "My GitHub profile", href: "https://github.com/RaduIchiro" }],
            },
            {
              name: "Vercel",
              about: [
                "The service that puts my two websites online. Each time I push a change to GitHub, Vercel rebuilds the site by itself.",
                "Every work-in-progress version also gets its own preview link, so I can check a change before it goes live.",
              ],
            },
            { name: "TradingView", about: ["The charting platform I use to follow the markets and read price charts."] },
            {
              name: "Interactive Brokers (IBKR)",
              about: [
                "The broker of my personal portfolio. I opened and run the account myself: fixed monthly contributions, and limit orders only.",
                "Each month, the account's exports are turned into the figures of my investment site (percentages only).",
              ],
              links: [{ label: "See the portfolio", href: SETTINGS.investmentsUrl }],
            },
            { name: "Excel", about: ["The spreadsheet I use to organise data and run calculations."] },
            { name: "PowerPoint", about: ["The software I use to build presentations."] },
          ],
        },
        {
          title: "Business & finance",
          ink: "green",
          items: [
            {
              name: "Case studies",
              note: "NUCB",
              about: ["Analysing real business situations and arguing for a decision, as part of the Global BBA at NUCB."],
              links: [{ label: "Where I studied", href: "#education" }],
            },
            {
              name: "Accounting basics",
              note: "NUCB",
              about: ["The basics of accounting, learned as part of the Global BBA at NUCB."],
              links: [{ label: "Where I studied", href: "#education" }],
            },
            {
              name: "Portfolio building",
              note: "Practice",
              about: [
                "I run my own long-term portfolio, for a 5 to 10-year horizon: a diversified ETF core, fixed monthly contributions and rules written down before every decision.",
                "Results are published every month, in percentages, on a dedicated site.",
              ],
              links: [
                { label: "See the portfolio", href: SETTINGS.investmentsUrl },
                { label: "Experience", href: "#experience" },
              ],
            },
          ],
        },
        {
          title: "People skills",
          ink: "lilac",
          items: [
            {
              name: "Customer relations",
              note: "Maison Scheffer",
              about: [
                "For eight months I welcomed the guests of a guesthouse: check-in and check-out in English for an international clientele, and the guesthouse's social media.",
              ],
              links: [{ label: "Experience", href: "#experience" }],
            },
            {
              name: "Discipline",
              note: "Republican Guard",
              about: [
                "Cadet of the French Republican Guard in 2023 – 2024: official state ceremonies, including the welcome ceremony for the state visit of U.S. President Joe Biden to France in June 2024.",
              ],
              links: [{ label: "Experience", href: "#experience" }],
            },
            {
              name: "Adaptability",
              note: "3 countries",
              about: ["I grew up between Bucharest and Paris and now study in Nagoya, Japan. Three countries, each time a new city and a new school."],
              links: [{ label: "Where I studied", href: "#education" }],
            },
          ],
        },
        {
          title: "Strategy games",
          ink: "pink",
          items: [
            {
              name: "Chess",
              note: "1430 FIDE rapid",
              about: [
                "A strategy game I play. It is about seeing several moves ahead and weighing a position before acting.",
                "I am registered with the French Chess Federation, with a FIDE rapid rating of 1430.",
              ],
              links: [{ label: "My French Chess Federation profile", href: "https://www.echecs.asso.fr/FicheJoueur.aspx?Id=1202844" }],
            },
            {
              name: "Shogi",
              about: [
                "Japanese chess, which I also play. Its twist: captured pieces change sides and can be dropped back on the board, so a game can turn at any moment.",
              ],
            },
          ],
        },
        {
          title: "AI · Claude",
          ink: "lilac",
          items: [
            {
              name: "Claude Code",
              note: "2 live sites",
              about: [
                "I designed and put online this portfolio and my investment site with Claude Code, without writing the code myself.",
                "I write the brief, check every version on a preview link, and decide myself when it goes live.",
              ],
              links: [{ label: "See the investment site", href: SETTINGS.investmentsUrl }],
            },
            {
              name: "Claude skills",
              note: "Custom",
              about: [
                "I create skills: reusable instructions that teach Claude a job in several steps, for example a business-idea research that goes all the way to a ranked shortlist and a test plan.",
              ],
            },
            {
              name: "Connectors (MCP)",
              about: ["I connect Claude to my tools so it works with real data: Interactive Brokers for the portfolio, GitHub and Vercel to publish my sites."],
            },
            {
              name: "Clear briefs",
              note: "Method",
              about: [
                "I write instructions that can be checked: the goal, the rules to respect (security, accessibility, nothing made up) and the checks to run before anything is approved.",
              ],
            },
          ],
        },
      ],
    },
    education: {
      title: "Where I studied",
      route: "Route",
      cities: ["Bucharest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – present", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japan" },
        { city: 1, when: "2016 – 2026", title: "French Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "Until 2016", title: "Primary school", org: "Lycée français Anna de Noailles, Bucharest" },
      ],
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
      place: "Nagoya · Paris · Bucharest",
      copy: "Copy address",
      nowIn: "Currently in Nagoya",
    },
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
      lang: { text: "Prefer English? The site is also in English.", action: "Read in English" },
    },
    hero: {
      eyebrow: "Global BBA · NUCB · Nagoya, Japon",
      lede: "Français et roumain. Grandi entre Bucarest et Paris, j'étudie aujourd'hui le business au Japon.",
      cta: "Voir mon parcours",
      contact: "Me contacter",
      specs: [
        { label: "Français", value: "Langue maternelle" },
        { label: "Roumain", value: "Langue maternelle" },
        { label: "Anglais", value: "B2" },
        { label: "Travail", value: "Autorisé (UE)" },
      ],
      unlock: "Faire défiler",
      globeLabel: "Globe qui tourne lentement, avec le parcours de Radu en rouge : Paris, puis Bucarest, puis Nagoya, où il vit aujourd'hui.",
      now: "Maintenant",
      nav: [
        { label: "Parcours", href: "#experience" },
        { label: "Compétences", href: "#skills" },
        { label: "Études", href: "#education" },
        { label: "Contact", href: "#contact" },
        { label: "Investissements", href: "https://radu-investments.vercel.app", external: true },
      ],
      navLabel: "Sections",
    },
    about: {
      title: "Trois pays, trois langues",
      allNotes: "Toutes les notes",
      factsTitle: "Faits clés",
      short:
        "Étudiant franco-roumain en business, basé à Nagoya. Je travaille en français, en roumain et en anglais, et je m'intéresse à la finance et aux projets qui relient les cultures.",
      long: [
        "J'ai passé mon enfance à Bucarest, à l'école française, avant de terminer le lycée à Paris. En 2026, je suis parti au Japon pour commencer un Global BBA à la Nagoya University of Commerce & Business.",
        "En parallèle de mes études, je gère mon propre portefeuille d'investissement à long terme, ce qui m'a appris à écrire mes règles avant d'agir et à m'y tenir. Avant l'université, j'ai passé huit mois à accueillir une clientèle internationale dans une maison d'hôtes et j'ai été cadet de la Garde républicaine.",
      ],
      facts: [
        { text: "Français — langue maternelle", ink: "blue" },
        { text: "Roumain — langue maternelle", ink: "yellow" },
        { text: "Anglais — B2", ink: "pink" },
        { text: "Autorisé à travailler dans l'UE", ink: "green" },
      ],
    },
    experience: {
      title: "Expériences",
      intro: "Expériences et projets, du plus récent au plus ancien. Le globe suit chaque lieu.",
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
            "Présent à la cérémonie d'accueil de la visite d'État du président américain Joe Biden en France (juin 2024).",
          ],
          tags: ["Discipline", "Protocole", "Esprit d'équipe"],
        },
        {
          file: "maison-scheffer.doc",
          when: "8 mois",
          title: "Accueil clients et réseaux sociaux",
          org: "Maison Scheffer — maison d'hôtes",
          points: [
            "Gestion des arrivées et départs des clients, en anglais, pour une clientèle internationale.",
            "Gestion de la communication sur les réseaux sociaux de la maison.",
          ],
          tags: ["Relation client", "Anglais", "Communication"],
        },
        {
          file: "portefeuille.doc",
          when: "Depuis nov. 2026",
          title: "Portefeuille d'investissement à long terme",
          org: "Projet personnel · Interactive Brokers",
          points: [
            "Ouverture et gestion de mon propre compte-titres, avec un horizon de 5 à 10 ans.",
            "Versements mensuels fixes, autour d'un socle d'ETF diversifiés.",
            "Règles écrites : ordres à cours limité uniquement, revues programmées, tout changement documenté avant d'être appliqué.",
          ],
          tags: ["Finance personnelle", "Gestion du risque", "Discipline"],
          link: { href: "https://radu-investments.vercel.app", label: "Voir le portefeuille" },
        },
        {
          file: "praetorian-trajan.doc",
          when: "2022",
          title: "Stage d'observation (1 semaine)",
          org: "Praetorian Trajan · Paris",
          points: ["Stage d'observation d'une semaine à Paris."],
          tags: ["Stage"],
        },
        {
          file: "hitachi-vantara.doc",
          when: "2021",
          title: "Stage d'observation (1 semaine)",
          org: "Hitachi Vantara · Lisbonne",
          points: ["Stage d'observation d'une semaine à Lisbonne, au Portugal."],
          tags: ["Stage"],
        },
      ],
    },
    skills: {
      title: "Compétences",
      intro: "Ce que j'apporte à une équipe. Cliquez sur une compétence pour ouvrir sa page.",
      more: "Cliquez pour ouvrir",
      back: "Compétences",
      seeAlso: "Voir aussi",
      groups: [
        {
          title: "Langues",
          ink: "blue",
          items: [
            {
              name: "Français",
              note: "Maternelle",
              about: [
                "Ma langue maternelle. J'ai été scolarisé en français dès l'enfance, au Lycée français Anna de Noailles de Bucarest, puis au lycée à Paris (École Pascal, Collège Sévigné).",
              ],
              links: [{ label: "Où j'ai étudié", href: "#education" }],
            },
            {
              name: "Roumain",
              note: "Maternelle",
              about: ["Mon autre langue maternelle, celle de mon enfance à Bucarest. Je suis citoyen roumain comme français."],
              links: [{ label: "Où j'ai étudié", href: "#education" }],
            },
            {
              name: "Anglais",
              note: "B2 · TOEFL",
              about: [
                "Niveau B2, attesté par le TOEFL en février 2026 : 80 sur 120.",
                "Je l'ai pratiqué tous les jours pendant huit mois à la Maison Scheffer, en accueillant les arrivées et les départs d'une clientèle internationale.",
              ],
              links: [
                { label: "Pour plus d'informations : mon score TOEFL", href: "/toefl-score.png" },
                { label: "Expériences", href: "#experience" },
              ],
            },
          ],
        },
        {
          title: "Outils",
          ink: "yellow",
          items: [
            {
              name: "GitHub",
              about: [
                "L'endroit où vit le code de mes deux sites. Chaque modification y est enregistrée comme une nouvelle version : rien ne se perd et on peut revenir sur n'importe quelle étape.",
                "Quand une modification est envoyée sur GitHub, le site est reconstruit et publié automatiquement.",
              ],
              links: [{ label: "Mon profil GitHub", href: "https://github.com/RaduIchiro" }],
            },
            {
              name: "Vercel",
              about: [
                "Le service qui met mes deux sites en ligne. À chaque modification envoyée sur GitHub, Vercel reconstruit le site tout seul.",
                "Chaque version en cours de travail a aussi son propre lien d'aperçu, pour vérifier un changement avant sa mise en ligne.",
              ],
            },
            { name: "TradingView", about: ["La plateforme de graphiques que j'utilise pour suivre les marchés et lire les cours."] },
            {
              name: "Interactive Brokers (IBKR)",
              about: [
                "Le courtier de mon portefeuille personnel. J'ai ouvert et je gère moi-même le compte : versements mensuels fixes, ordres à cours limité uniquement.",
                "Chaque mois, les exports du compte deviennent les chiffres de mon site d'investissement (en pourcentages uniquement).",
              ],
              links: [{ label: "Voir le portefeuille", href: SETTINGS.investmentsUrl }],
            },
            { name: "Excel", about: ["Le tableur que j'utilise pour organiser des données et faire des calculs."] },
            { name: "PowerPoint", about: ["Le logiciel que j'utilise pour construire des présentations."] },
          ],
        },
        {
          title: "Business et finance",
          ink: "green",
          items: [
            {
              name: "Études de cas",
              note: "NUCB",
              about: ["Analyser des situations réelles d'entreprise et défendre une décision, dans le cadre du Global BBA à la NUCB."],
              links: [{ label: "Où j'ai étudié", href: "#education" }],
            },
            {
              name: "Bases de compta",
              note: "NUCB",
              about: ["Les bases de la comptabilité, apprises dans le cadre du Global BBA à la NUCB."],
              links: [{ label: "Où j'ai étudié", href: "#education" }],
            },
            {
              name: "Gestion de portefeuille",
              note: "Pratique",
              about: [
                "Je gère mon propre portefeuille long terme, sur un horizon de 5 à 10 ans : un socle d'ETF diversifiés, des versements mensuels fixes et des règles écrites avant chaque décision.",
                "Les résultats sont publiés chaque mois, en pourcentages, sur un site dédié.",
              ],
              links: [
                { label: "Voir le portefeuille", href: SETTINGS.investmentsUrl },
                { label: "Expériences", href: "#experience" },
              ],
            },
          ],
        },
        {
          title: "Compétences humaines",
          ink: "lilac",
          items: [
            {
              name: "Relation client",
              note: "Maison Scheffer",
              about: [
                "Pendant huit mois, j'ai accueilli les clients d'une maison d'hôtes : arrivées et départs en anglais pour une clientèle internationale, et réseaux sociaux de la maison.",
              ],
              links: [{ label: "Expériences", href: "#experience" }],
            },
            {
              name: "Discipline",
              note: "Garde républicaine",
              about: [
                "Cadet de la Garde républicaine en 2023 – 2024 : cérémonies officielles de l'État, dont la cérémonie d'accueil de la visite d'État du président américain Joe Biden en France, en juin 2024.",
              ],
              links: [{ label: "Expériences", href: "#experience" }],
            },
            {
              name: "Adaptabilité",
              note: "3 pays",
              about: [
                "J'ai grandi entre Bucarest et Paris, et j'étudie maintenant à Nagoya, au Japon. Trois pays, et à chaque fois une nouvelle ville et une nouvelle école.",
              ],
              links: [{ label: "Où j'ai étudié", href: "#education" }],
            },
          ],
        },
        {
          title: "Jeux de stratégie",
          ink: "pink",
          items: [
            {
              name: "Échecs",
              note: "1430 FIDE rapide",
              about: [
                "Un jeu de stratégie que je pratique. Il demande d'anticiper plusieurs coups et d'évaluer une position avant d'agir.",
                "Je suis inscrit à la Fédération française des échecs, avec un classement FIDE de 1430 en partie rapide.",
              ],
              links: [{ label: "Ma fiche à la Fédération française des échecs", href: "https://www.echecs.asso.fr/FicheJoueur.aspx?Id=1202844" }],
            },
            {
              name: "Shogi",
              about: [
                "Les échecs japonais, que je pratique aussi. Leur particularité : les pièces capturées changent de camp et peuvent être reposées sur le plateau, si bien qu'une partie peut basculer à tout moment.",
              ],
            },
          ],
        },
        {
          title: "IA · Claude",
          ink: "lilac",
          items: [
            {
              name: "Claude Code",
              note: "2 sites en ligne",
              about: [
                "J'ai conçu et mis en ligne ce portfolio et mon site d'investissement avec Claude Code, sans écrire le code moi-même.",
                "J'écris le cahier des charges, je vérifie chaque version sur un lien d'aperçu et je décide moi-même de la mise en ligne.",
              ],
              links: [{ label: "Voir le site d'investissement", href: SETTINGS.investmentsUrl }],
            },
            {
              name: "Skills Claude",
              note: "Sur mesure",
              about: [
                "Je crée des skills : des consignes réutilisables qui apprennent à Claude un travail en plusieurs étapes, par exemple une recherche d'idées de business qui va jusqu'à un classement et un plan de test.",
              ],
            },
            {
              name: "Connecteurs (MCP)",
              about: [
                "Je relie Claude à mes outils pour qu'il travaille avec de vraies données : Interactive Brokers pour le portefeuille, GitHub et Vercel pour publier mes sites.",
              ],
            },
            {
              name: "Consignes claires",
              note: "Méthode",
              about: [
                "J'écris des consignes vérifiables : le but, les règles à respecter (sécurité, accessibilité, rien d'inventé) et les vérifications à faire avant de valider.",
              ],
            },
          ],
        },
      ],
    },
    education: {
      title: "Où j'ai étudié",
      route: "Itinéraire",
      cities: ["Bucarest", "Paris", "Nagoya"],
      items: [
        { city: 2, when: "2026 – aujourd'hui", title: "Global BBA", org: "Nagoya University of Commerce & Business (NUCB), Japon" },
        { city: 1, when: "2016 – 2026", title: "Baccalauréat", org: "École Pascal (Paris 16e) · Collège Sévigné (Paris 5e)" },
        { city: 0, when: "Jusqu'en 2016", title: "École primaire", org: "Lycée français Anna de Noailles, Bucarest" },
      ],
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
      place: "Nagoya · Paris · Bucarest",
      copy: "Copier l'adresse",
      nowIn: "Actuellement à Nagoya",
    },
  },
};
