/*
 * All site copy lives here. Every claim traces to Quincy's master resume or
 * career context pool (Notion). Keep internal Comcast business metrics
 * (orders, revenue) OFF this public site — they belong on the resume only.
 */

/** Site identity and the defaults for <title>, meta description and the social card. */
export const site = {
  name: 'Quincy Iheme',
  jobTitle: 'Engineering Leader',
  title: 'Quincy Iheme — Engineering Leadership | Frontend & Web Platforms | AI-Assisted Delivery',
  description:
    "Quincy Iheme is an engineering leader for frontend and web platforms, AI-assisted delivery and customer-facing digital experience, who scales teams and develops leaders. He led three teams (20+ engineers) behind Xfinity.com's marketing and customer acquisition experiences and the shared frontend platform other teams build on.",
  updated: 'Nov 2026',
  /* 1200×630 social card in public/; regenerate if the headline changes. */
  ogImage: '/og/home.png',
  ogImageAlt:
    'Quincy Iheme, Engineering Leader for Frontend & Web Platforms and AI-Assisted Delivery: Engineering ambition into operating rhythm.',
}

/** Contact and profile links: nav, footer, contact section and JSON-LD. */
export const links = {
  email: 'qiheme@gmail.com',
  linkedin: 'https://www.linkedin.com/in/qiheme',
  github: 'https://github.com/qiheme',
}

/** Copy for the home page hero. */
export const hero = {
  label: 'Engineering Leadership · Frontend & Web Platforms · AI-Assisted Delivery',
  location: 'Cherry Hill, NJ',
  headlineLead: 'Engineering ambition',
  headlineAccent: 'into operating rhythm.',
  bio: "I'm an engineering leader for customer-facing web and frontend platforms. Most recently, as a senior engineering manager, I led three teams, 20+ engineers, through tech and team leads, behind Xfinity.com's marketing and customer acquisition experiences and the shared frontend platform other product teams build on. From SDET to senior engineering manager over 12 years, I've learned the job is turning big goals into a rhythm teams can ship on: clear ownership, platform work kept separate from feature delivery, steady releases, and engineers growing into leads.",
}

/** The headline numbers under the hero. */
export const stats = [
  { value: '12+', label: 'Years shipping web' },
  { value: '3 · 20+', label: 'Teams · engineers led' },
  { value: '6 yrs', label: 'Leading engineering teams' },
  { value: '~5 yrs', label: 'Teaching web development' },
]

/** One entry in the Work section. */
export type Project = {
  title: string
  badge: string
  badgeTone: 'info' | 'active'
  icon: 'layers' | 'box' | 'cloud' | 'film'
  description: string
  tags: string[]
  links: { label: string; href: string }[]
}

/** The Work section, in display order. */
export const projects: Project[] = [
  {
    title: 'Xfinity.com web platform',
    badge: 'MY TEAMS',
    badgeTone: 'info',
    icon: 'layers',
    description:
      "My teams built and ran Xfinity.com's marketing and customer acquisition apps and the shared frontend platform underneath them. We launched the web side of Xfinity StreamStore, which transformed how Xfinity offered and bundled streaming services, and helped relaunch Xfinity Membership. I split platform work from feature delivery so the shared platform stayed healthy as features sped up, and turned shared components and utilities into a governed product with docs, triage and a US/India support rotation. We grew Helix, a component library built on Comcast's internal design system, by 10+ production components with CI quality gates and a biweekly release cadence. On AI, I set my organization's AI engineering guidelines with my leads, rolled out org-mandated spec-driven development (OpenSpec) in about half the repos I owned, and stood up a dedicated AI delivery team that built agent instruction files into the codebase.",
    tags: ['React', 'TypeScript', 'Sitecore', 'SolidJS', 'GitHub Copilot'],
    links: [{ label: 'xfinity.com', href: 'https://www.xfinity.com' }],
  },
  {
    title: 'DragonLily Productions',
    badge: 'CLIENT · LIVE',
    badgeTone: 'active',
    icon: 'film',
    description:
      "Marketing site for a video production company. I took the client's logo into Claude Design, built the whole experience from it in Astro and Tailwind, with a reel, producer bio and contact flow, and kept content in a lightweight layer in code so a CMS can be added later.",
    tags: ['Astro', 'Tailwind', 'Claude Design', 'Netlify'],
    links: [{ label: 'dragonlilyproductions.com', href: 'https://www.dragonlilyproductions.com' }],
  },
  {
    title: 'Cobalt',
    badge: 'OPEN SOURCE',
    badgeTone: 'active',
    icon: 'box',
    description:
      'My personal design system and its React component library. This site is built on it. Dark-first, with a focus on component architecture, API design, and accessibility.',
    tags: ['React', 'TypeScript', 'Storybook'],
    links: [
      { label: 'Storybook', href: 'https://q-labs.github.io/cobalt' },
      { label: 'GitHub', href: 'https://github.com/q-labs/cobalt' },
    ],
  },
  {
    title: 'Cloud129 studio site',
    badge: 'SHIPPED',
    badgeTone: 'info',
    icon: 'cloud',
    description:
      'Site for Cloud 12Nine Technologies, the independent web studio I run. Built with Astro and deployed to Netlify through GitHub Actions.',
    tags: ['Astro', 'Netlify', 'GitHub Actions'],
    links: [{ label: 'Visit site', href: 'https://cloud-12nine.netlify.app' }],
  },
]

/** One entry in the Speaking section. */
export type Talk = {
  year: string
  event: string
  title: string
  note?: string
  href?: string
  linkLabel?: string
}

/** The Speaking section, newest first. */
export const talks: Talk[] = [
  {
    year: '2024',
    event: 'Enterprise Technology Leadership Summit Europe (IT Revolution)',
    title: 'First Time Engineering Manager Experiences at Comcast',
    note: 'Co-presented',
    href: 'https://videos.itrevolution.com/speakers/quincy-iheme',
    linkLabel: 'Watch',
  },
  {
    year: '2021',
    event: 'SCTE Cable-Tec Expo',
    title:
      'Strategies for Continuous Integration and Continuous Deployment at Scale at the Network Edge',
    note: 'Presented and published technical paper',
    href: 'https://account.scte.org/documents/4632/2107_Iheme_3568_paper.pdf',
    linkLabel: 'Read paper',
  },
  {
    year: '2020',
    event: 'Black is Tech Conference',
    title: '0 to 100 with GitHub Pages',
    note: 'Talk and live demo',
    href: 'https://youtu.be/UnksJcXt8V8',
    linkLabel: 'Watch',
  },
  {
    year: '2020',
    event: 'DevOpsDays NYC',
    title: "Don't Fail Fast. Learn Faster.",
    href: 'https://youtu.be/C7TuyH4Aqxs',
    linkLabel: 'Watch',
  },
  {
    year: '2019',
    event: 'Innovation4All (Comcast)',
    title: 'Why diversity in open source leads to better products',
    href: 'https://youtu.be/7oF_BoJZD5E',
    linkLabel: 'Watch',
  },
]

/** The Teaching card in the Speaking section. */
export const teaching = {
  title: 'Teaching',
  body: 'About five years teaching web development at the University of Pennsylvania, Rutgers University, and General Assembly. RailsBridge instructor and organizer.',
}

/** The Community card in the Speaking section. */
export const community = {
  title: 'Community',
  body: "Co-led and later chaired BENgineers, a Comcast technology resource group, and spoke at its conference (~600 attendees, 2021). Organized LibertyJS for Philadelphia developers. Served on Comcast's Open Source Advisory Council. LeadDev proposal review board member and table talk host.",
}

/** The Capabilities section: one group per area, each with its list of skills. */
export const capabilities = [
  {
    title: 'Engineering leadership',
    items: [
      'Multi-team leadership and org design',
      'Performance management and promotion cases',
      'Hiring, onboarding and developing tech and team leads',
      'Distributed teams (US and India)',
      'Product, Design and content partnership',
    ],
  },
  {
    title: 'Platform engineering',
    items: [
      'Frontend architecture and microfrontends',
      'Shared component libraries, services, data layer',
      'Governance and support models',
      'CMS integration (Sitecore)',
    ],
  },
  {
    title: 'Product engineering',
    items: [
      'Customer acquisition and conversion',
      'Buyflow, cart, promotions, personalization',
      'Streaming storefront and bundling (StreamStore)',
      'Loyalty (Xfinity Membership)',
      'Xfinity Home (home security) and Internet sites',
      'Xfinity app: Swift/iOS features and in-app web views',
    ],
  },
  {
    title: 'Technologies',
    items: [
      'React, TypeScript, Zustand and Redux',
      'Sitecore, SolidJS, Astro',
      'CI/CD: GitHub Actions, Cloud Foundry, Concourse, Jenkins',
      'AI-assisted delivery: GitHub Copilot, OpenCode, OpenSpec',
    ],
  },
]
