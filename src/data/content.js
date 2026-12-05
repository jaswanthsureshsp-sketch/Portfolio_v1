/**
 * content.js — Single source of truth for portfolio copy, links, and configuration.
 * Edit values here without modifying component templates.
 */

import avatarImg from '../assets/avatar.webp';

const LINKS = {
  github: 'https://github.com/jaswanthsureshsp-sketch',
  linkedin: 'https://www.linkedin.com/in/jaswanth-sp-a70a4a39a',
  email: 'jaswanthsureshsp@gmail.com',
  // TODO: Set to '/resume.pdf' (or an external URL) when your resume is ready.
  // Leaving this null keeps Resume hidden while leaving the slot ready.
  resume: null,
};

export const CONTENT = {
  identity: {
    monogram: 'JS',
    name: 'Jaswanth SP',
    role: 'Full Stack Developer',
    location: 'CHENNAI, IN',
  },

  links: LINKS,

  nav: {
    items: [
      { label: 'About', href: '#about' },
      { label: 'Skills', href: '#skills' },
      { label: 'Contact', href: '#contact' },
      // Automatically surfaces Resume in the nav once LINKS.resume is provided
      ...(LINKS.resume ? [{ label: 'Resume', href: LINKS.resume, external: true }] : []),
    ],
  },

  hero: {
    name: 'Jaswanth SP',
    role: 'Full Stack Developer',
    description:
      'Turning your business goals into scalable digital platforms that increases visibility and accelerate growth.',
    primaryCta: {
      label: 'Contact Me',
      href: '#contact',
    },
    secondaryCta: {
      label: 'View GitHub',
      href: LINKS.github,
      external: true,
    },
    avatar: {
      src: avatarImg,
      alt: 'Illustration of Jaswanth SP holding a laptop',
      width: 671,
      height: 900,
    },
  },

  // Shared across the Hero bottom strip and the "What I Do" section
  features: [
    {
      id: 'backend-apis',
      icon: 'code',
      title: 'Backend & APIs',
      shortDescription: 'Designing and building robust REST APIs',
      // TODO: Customize with specific API patterns or frameworks you prefer highlighting.
      detailDescription:
        'Structuring clean controllers, service boundaries, input validation, and predictable REST API contracts with Java and Spring Boot.',
      tags: ['Java', 'Spring Boot', 'REST APIs'],
    },
    {
      id: 'databases-caching',
      icon: 'database',
      title: 'Databases & Caching',
      shortDescription: 'Efficient data modelling and fast data access',
      // TODO: Customize with your database indexing or caching approach.
      detailDescription:
        'Designing normalized relational schemas, optimizing queries, and reducing read latency with thoughtful caching layers.',
      tags: ['MySQL', 'Redis', 'Data Modelling'],
    },
    {
      id: 'scalable-systems',
      icon: 'bolt',
      title: 'Scalable Systems',
      shortDescription: 'Reliable, maintainable server-side architecture',
      // TODO: Customize with your engineering practices and tooling notes.
      detailDescription:
        'Writing clean, testable server-side modules with defensive error handling, clear logging, and disciplined version control.',
      tags: ['System Design', 'Clean Code', 'Git'],
    },
  ],

  // Displayed below the 3 features inside the bottom hero card
  technologiesLabel: 'TECHNOLOGIES:',
  technologies: ['Java', 'Spring Boot', 'REST APIs', 'MySQL', 'Redis', 'Git'],

  // TODO: Replace this placeholder bio with your own story (kept factual to your profile).
  about: {
    eyebrow: 'ABOUT',
    heading: 'Who am I',
    paragraphs: [
      'I am Jaswanth SP, a Backend Developer based in Chennai, India, focused on building reliable server-side applications and well-structured APIs.',
      'My core toolkit centers on Java, Spring Boot, MySQL, and Redis — turning complex product requirements into clean, maintainable backend services.',
    ],
    resumeLabel: 'View Resume',
  },

  whatIDo: {
    eyebrow: 'SKILLS',
    heading: 'What I Do',
    subtitle: 'Core areas I focus on when designing and shipping backend services.',
  },

  contact: {
    eyebrow: 'CONTACT',
    heading: 'Get in Touch',
    description:
      'Open to backend engineering opportunities and technical conversations. Reach out directly via email or connect below.',
    channels: [
      {
        id: 'email',
        label: 'Email',
        value: LINKS.email,
        href: `mailto:${LINKS.email}`,
        external: false,
        icon: 'mail',
      },
      {
        id: 'github',
        label: 'GitHub',
        value: '@jaswanthsureshsp-sketch',
        href: LINKS.github,
        external: true,
        icon: 'github',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        value: 'in/jaswanth-sp',
        href: LINKS.linkedin,
        external: true,
        icon: 'linkedin',
      },
    ],
  },

  footer: {
    location: 'CHENNAI, IN',
    copyright: 'Jaswanth SP',
  },
};
