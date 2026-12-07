/**
 * ONE source of truth for every option route (/option1, /option2),
 * the project detail pages (/[id]) and SEO.
 */

import { PROJECTS, type Project } from "./projects-data";

export type { Project };

export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://musharraf-ansari.vercel.app",
  title: "Musharraf Ansari | Frontend & Mobile App Developer",
  description:
    "Musharraf Ansari is a frontend and mobile app developer building modern, responsive web and mobile apps with React, Next.js and React Native.",
};

export const person = {
  name: "Musharraf Ansari",
  firstName: "Musharraf",
  lastName: "Ansari",
  initials: "MA",
  role: "Frontend & Mobile App Developer",
  location: "Bhopal, India",
  availability: "Taking on new projects",
  since: 2024,
  intro:
    "I build web and mobile products end to end: interface, state, data and the polish that makes software feel inevitable.",
  bio: [
    "I'm a frontend and mobile app developer working across React, Next.js and React Native. Since 2024 I've shipped e-commerce storefronts, workforce monitoring tools, marketing sites and cross-platform mobile apps.",
    "I care about the parts users never name but always feel: how fast a page answers, how a form forgives a mistake, how a list moves when it changes. Design in Figma, build in TypeScript, ship with care.",
  ],
  short: "I turn ideas into fast, polished apps for web, iOS and Android.",
  reel: [
    "e-commerce",
    "marketplaces",
    "dashboards",
    "mobile apps",
    "marketing sites",
    "design systems",
  ],
};

export const contact = {
  email: "musharraf.code@gmail.com",
  phone: "+91 7987942548",
  phoneHref: "tel:+917987942548",
  whatsapp: "https://wa.me/917987942548",
  cv: "/Musharraf-Ansari-Resume.pdf",
  cvFileName: "Musharraf-Ansari-Resume.pdf",
};

export const socials = {
  github: {
    username: "musharraf7987",
    url: "https://github.com/musharraf7987",
  },
  linkedin: {
    username: "musharraf-ansari-764954250",
    url: "https://www.linkedin.com/in/musharraf-ansari-764954250",
    headline: "Software Developer | React JS | Next JS | React Native",
    connections: 434,
    location: "Bhopal, Madhya Pradesh, India",
    company: "LNCT Group of Colleges",
    avatarUrl: "/image/linkedin-avatar.jpeg",
    bannerUrl: "/image/linkedin-banner.png",
  },
  // TODO: confirm X/Twitter if you have one
  x: { username: "musharraf_code", url: "https://x.com/musharraf_code" },
};

/* --------------------------------------------------------------------------
   Projects
   -------------------------------------------------------------------------- */

type ProjectMeta = {
  tagline: string;
  kind: string;
  tone: { light: string; dark: string };
};

const META: Record<string, ProjectMeta> = {
  kavengo: {
    tagline: "Turkey-based home decor store: browsing, Iyzico checkout, admin and Cloudinary uploads.",
    kind: "E-commerce",
    tone: { light: "#E8E0D4", dark: "#2A241C" },
  },
  "career-bridge": {
    tagline: "A job platform with advanced search, recommendations and application tracking.",
    kind: "Web app",
    tone: { light: "#D9DBE4", dark: "#1F2029" },
  },
  hiretalentt: {
    tagline: "A freelance marketplace where businesses post work, hire talent and pay by milestone.",
    kind: "Web platform",
    tone: { light: "#E3DCD0", dark: "#28241D" },
  },
  "time-monitoring": {
    tagline: "Workforce analytics: real-time activity logging, attendance and team insight.",
    kind: "Web app",
    tone: { light: "#D8DDE3", dark: "#1D2228" },
  },
  "time-monitoring-mobile": {
    tagline: "Productivity analytics for managers: active vs idle, absenteeism and app usage.",
    kind: "Mobile app",
    tone: { light: "#DADFDA", dark: "#1E231E" },
  },
  "productiviti-marketing": {
    tagline: "The marketing site for Productiviti: features, pricing and clear next steps.",
    kind: "Marketing site",
    tone: { light: "#E0DCD3", dark: "#25221C" },
  },
  "ghar-dekho": {
    tagline: "One marketplace, two APKs — consumer discovery plus admin ops for listings, KYC and payments.",
    kind: "Mobile platform",
    tone: { light: "#E4E0D8", dark: "#1F2430" },
  },
};

const FALLBACK_META: ProjectMeta = {
  tagline: "",
  kind: "Project",
  tone: { light: "#E5E5E5", dark: "#1F1F1F" },
};

export type RichProject = Project &
  ProjectMeta & {
    index: number;
    year: string;
    stack: string[];
    isMobile: boolean;
  };

function yearOf(duration?: string) {
  const years = duration?.match(/20\d\d/g);
  if (!years) return "";
  const first = years[0];
  const last = /present/i.test(duration ?? "") ? "Now" : years[years.length - 1];
  return first === last ? first : `${first}–${last}`;
}

const ORDER = [
  "ghar-dekho",
  "kavengo",
  "career-bridge",
  "hiretalentt",
  "time-monitoring",
  "time-monitoring-mobile",
  "productiviti-marketing",
];

export const projects: RichProject[] = ORDER.map((id) => PROJECTS.find((p) => p.id === id))
  .filter((p): p is Project => Boolean(p))
  .map((p, index) => {
    const meta = META[p.id] ?? { ...FALLBACK_META, tagline: p.desc };
    return {
      ...p,
      ...meta,
      index,
      year: yearOf(p.duration),
      stack: (p.technologies ?? []).map((t) => t.name),
      isMobile: p.category.includes("mobile"),
    };
  });

/** Peel through the deck */
const FEATURED = [
  "ghar-dekho",
  "kavengo",
  "career-bridge",
  "hiretalentt",
  "time-monitoring",
  "productiviti-marketing",
];

/** Also shipped — full project list */
const ALSO_SHIPPED = [
  "ghar-dekho",
  "kavengo",
  "career-bridge",
  "hiretalentt",
  "time-monitoring",
  "time-monitoring-mobile",
  "productiviti-marketing",
];

export type RichProjectItem = RichProject;

export const featuredProjects = FEATURED.map((id) => projects.find((p) => p.id === id)!).filter(Boolean);

export const moreProjects = ALSO_SHIPPED.map((id) => projects.find((p) => p.id === id)!).filter(Boolean);

export const shortTitle = (title: string) => title.split(/ [-–:] /)[0];

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

/* --------------------------------------------------------------------------
   Experience & education
   -------------------------------------------------------------------------- */

export type Experience = {
  role: string;
  company: string;
  period: string;
  label: string;
  start: string;
  current?: boolean;
  summary: string;
  points: string[];
  projectIds: string[];
};

export const experience: Experience[] = [
  {
    role: "Software Developer",
    company: "TechKun",
    period: "Jun 2025 – Sep 2026",
    label: "2025 – 26",
    start: "2025-06-01",
    current: true,
    summary:
      "Built the full frontend of an e-commerce platform from scratch — Figma to responsive UI across every breakpoint.",
    points: [
      "Built the full frontend of an e-commerce platform (Next.js, React, TypeScript) from Figma wireframes to a responsive UI.",
      "Created a reusable component library and custom hooks with atomic design and shadcn/ui.",
      "Implemented JWT and OAuth 2.0 authentication, dynamic routing, SSG, and lazy loading for faster loads.",
      "Led R&D on libraries, frontend patterns and AI tooling, and owned UI/UX end to end.",
    ],
    projectIds: ["kavengo"],
  },
  {
    role: "Front End Developer",
    company: "Infomover Technologies",
    period: "Feb 2024 – Jun 2025",
    label: "2024 – 25",
    start: "2024-02-01",
    summary:
      "Shipped workforce monitoring on web and mobile, plus pixel-perfect client UI and a reusable design system.",
    points: [
      "Delivered a pixel-perfect, responsive UI for a Singapore-based client using Salesforce Lightning Web Components from Figma.",
      "Built the React Native mobile app and the Next.js marketing website for a workforce monitoring platform.",
      "Built a reusable design system in React, TypeScript and Tailwind CSS with theme variations and atomic components.",
    ],
    projectIds: [
      "career-bridge",
      "hiretalentt",
      "time-monitoring",
      "time-monitoring-mobile",
      "productiviti-marketing",
    ],
  },
];

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function startDate(duration?: string) {
  const m = duration?.match(/([A-Za-z]{3})[a-z]*\s+(20\d\d)/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].toLowerCase());
  return `${m[2]}-${String(month + 1).padStart(2, "0")}-01`;
}

export type JourneyEvent = {
  id: string;
  date: string;
  title: string;
  meta: string;
  detail: string;
  image?: string;
  href?: string;
  kind: "job" | "project";
};

export const journey: JourneyEvent[] = [
  ...experience.map((e) => ({
    id: `job-${e.company}`,
    date: e.start,
    title: e.company,
    meta: `Joined as ${e.role}`,
    detail: e.summary,
    kind: "job" as const,
  })),
  ...projects.flatMap((p) => {
    const date = startDate(p.duration);
    if (!date) return [];
    return [
      {
        id: p.id,
        date,
        title: shortTitle(p.title),
        meta: p.kind,
        detail: p.tagline,
        image: p.img,
        href: `/${p.id}`,
        kind: "project" as const,
      },
    ];
  }),
].sort((x, y) => x.date.localeCompare(y.date));

export type Education = {
  degree: string;
  institution: string;
  period: string;
  start: string;
  note: string;
};

export const education: Education[] = [
  {
    degree: "Bachelor of Technology — Artificial Intelligence & Data Science",
    institution: "Jai Narain College of Technology (RGPV University), Bhopal",
    period: "2021 – 2025",
    start: "2021-08-01",
    note: "AI & DS with focus on practical programming, data structures, and software development.",
  },
];

/* --------------------------------------------------------------------------
   Skills
   -------------------------------------------------------------------------- */

export type SkillGroup = {
  id: string;
  title: string;
  blurb: string;
  tech: string[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "Frontend",
    blurb: "Responsive, performant web apps in React and Next.js, built to scale past the first launch.",
    tech: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6)", "HTML5", "CSS3"],
  },
  {
    id: "mobile",
    title: "Mobile",
    blurb: "Cross-platform apps with React Native and Expo that feel at home on iOS and Android.",
    tech: ["React Native", "Expo", "React Navigation"],
  },
  {
    id: "design",
    title: "UI / UX",
    blurb: "From a Figma frame to a pixel-true, accessible implementation with no detail lost.",
    tech: ["Tailwind CSS", "shadcn/ui", "PrimeReact", "PrimeFlex", "Material UI", "Figma"],
  },
  {
    id: "seo",
    title: "Architecture & Tools",
    blurb: "Component-driven architecture, Git workflows and performance work that keeps apps fast.",
    tech: ["Component-driven architecture", "Git", "Performance optimization", "Salesforce LWC"],
  },
  {
    id: "testing",
    title: "Auth & Security",
    blurb: "JWT, OAuth 2.0 and secure session patterns for apps that handle real users.",
    tech: ["JWT", "OAuth 2.0", "REST APIs"],
  },
  {
    id: "data",
    title: "Backend & Data",
    blurb: "Schemas, queries and REST integrations across SQL and NoSQL stores.",
    tech: ["MongoDB", "PostgreSQL", "MySQL", "Supabase", "Firebase", "Node.js", "Python"],
  },
];

export const techStack = [
  "HTML5",
  "CSS3",
  "JavaScript",
  "TypeScript",
  "React.js",
  "Next.js",
  "Node.js",
  "Tailwind CSS",
  "shadcn/ui",
  "PrimeReact",
  "PrimeFlex",
  "Material UI",
  "React Native",
  "Expo",
  "React Navigation",
  "MongoDB",
  "PostgreSQL",
  "MySQL",
  "Supabase",
  "Firebase",
  "REST APIs",
  "JWT",
  "OAuth 2.0",
  "Git",
  "Figma",
  "Python",
  "Salesforce LWC",
];

export const softSkills = [
  "Teamwork",
  "Creativity",
  "Analytical thinking",
  "Problem-solving",
  "Time management",
];

export const languages = ["English", "Hindi"];

export const clients = [
  { name: "TechKun", note: "Employer · 2025 on" },
  { name: "Kavengo", note: "E-commerce · TechKun" },
  { name: "Infomover Technologies", note: "Employer · 2024 to 25" },
  { name: "Productiviti", note: "Web, mobile, marketing" },
  { name: "HireTalentt", note: "Freelance marketplace" },
  { name: "CareerBridge", note: "Job platform" },
];

export const sections = [
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Journey" },
  { id: "contact", label: "Contact" },
] as const;

export const stats: { value: number; suffix?: string; label: string }[] = [
  { value: projects.length, label: "Products shipped" },
  { value: new Date().getFullYear() - person.since, suffix: "+", label: "Years building" },
  { value: projects.filter((p) => p.isMobile).length, label: "Mobile apps" },
  { value: techStack.length, label: "Tools in the kit" },
];

export function img(src: string, width: 640 | 828 | 1080 | 1200 | 1600 | 1920 = 1200, q = 75) {
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${q}`;
}
