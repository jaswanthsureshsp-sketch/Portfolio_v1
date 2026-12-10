/**
 * content.js — Single source of truth for portfolio copy, links, and configuration.
 * Edit values here without modifying component templates.
 */

const LINKS = {
  github: 'https://github.com/jaswanthsureshsp-sketch',
  linkedin: 'https://www.linkedin.com/in/jaswanth-sp-a70a4a39a',
  email: 'jaswanthsureshsp@gmail.com',
  // TODO: Set to '/resume.pdf' (or an external URL) when your resume is ready.
  // Leaving this null keeps Resume hidden while leaving the slot ready.
  resume: null,
};

export const heroServices = [
  {
    id: 'api-development',
    category: 'Backend Engineering',
    filterGroup: 'backend',
    title: 'API Design & Development',
    shortOutcome: 'Predictable, scalable REST APIs built with Java & Spring Boot.',
    hoverSummary:
      'Structuring clean controller-service boundaries, DTO validation, and clear error contracts so your frontend and mobile apps ship faster without integration delays.',
    image: '/images/service-api.jpg',
    fallbackGradient: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 55%, #60a5fa 100%)',
    outcomes: [
      'Faster frontend and mobile app integration with predictable JSON payloads',
      'Clean separation of business logic so new features can be added without breaking existing flows',
      'Consistent HTTP status codes and validation rules that prevent bad data from entering your system',
    ],
    deliverables: [
      'RESTful API endpoints built with Java & Spring Boot',
      'Request/Response DTO validation & global exception handling',
      'Swagger / OpenAPI interactive endpoint documentation',
      'Structured repository & service layer architecture ready for production',
    ],
    techStack: ['Java', 'Spring Boot', 'REST APIs', 'Maven', 'Git', 'Postman'],
  },
  {
    id: 'database-architecture',
    category: 'Data & Storage',
    filterGroup: 'backend',
    title: 'Database Architecture & Query Optimization',
    shortOutcome: 'High-speed relational schemas and tuned MySQL queries built to scale.',
    hoverSummary:
      'Designing normalized schemas, composite indexes, and atomic transactions that eliminate slow dashboards, duplicate records, and production bottlenecks.',
    image: '/images/service-db.jpg',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 60%, #93c5fd 100%)',
    outcomes: [
      'Sub-second dashboard and search query responses even as customer records grow',
      'Zero duplicate or corrupted orders through strict ACID transactional integrity',
      'Lower server resource usage by eliminating unindexed table scans and N+1 queries',
    ],
    deliverables: [
      'Normalized Entity-Relationship (ER) schema design & SQL migration scripts',
      'Targeted composite indexing and slow-query execution plan tuning',
      'Transactional service workflows for payments, bookings, and inventory',
      'Database backup & schema documentation for team handoff',
    ],
    techStack: ['MySQL 9', 'SQL', 'Spring Data JPA', 'Hibernate', 'MySQL Workbench'],
  },
  {
    id: 'caching-performance',
    category: 'Speed & Scalability',
    filterGroup: 'performance',
    title: 'Caching & System Performance',
    shortOutcome: 'Sub-millisecond response speeds and traffic-spike resilience with Redis.',
    hoverSummary:
      'Reducing repetitive database load and accelerating API response times with targeted Redis caching, smart invalidation, and endpoint rate limiting.',
    image: '/images/service-cache.jpg',
    fallbackGradient: 'linear-gradient(135deg, #1e40af 0%, #0284c7 60%, #7dd3fc 100%)',
    outcomes: [
      'Dramatically faster page loads and API responses during peak customer traffic',
      'Reduced monthly cloud database load by serving frequent reads from memory',
      'Protected server uptime against sudden request bursts and endpoint abuse',
    ],
    deliverables: [
      'Redis caching layer integration with TTL & cache-invalidation rules',
      'API rate-limiting and throttling middleware for public endpoints',
      'Bottleneck profiling and response-time benchmarking report',
      'Connection pooling and JVM/Spring Boot runtime tuning',
    ],
    techStack: ['Redis', 'Spring Cache', 'Java', 'Spring Boot', 'MySQL'],
  },
  {
    id: 'auth-security',
    category: 'Security & Access',
    filterGroup: 'performance',
    title: 'Authentication & Backend Security',
    shortOutcome: 'Enterprise-grade access control with Spring Security & stateless JWT.',
    hoverSummary:
      'Protecting customer accounts and sensitive business data with role-based permissions, encrypted credentials, and hardened API endpoints.',
    image: '/images/service-security.jpg',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #3b82f6 100%)',
    outcomes: [
      'Protected user accounts and confidential business data against unauthorized access',
      'Clear role separation between regular customers, staff, and administrators',
      'Stateless session scaling across multiple server instances without sticky sessions',
    ],
    deliverables: [
      'Stateless JWT authentication & refresh-token rotation workflow',
      'Role-Based Access Control (RBAC) rules across API routes',
      'Password hashing (BCrypt), CORS configuration & input sanitization',
      'Security audit checklist covering common OWASP API vulnerabilities',
    ],
    techStack: ['Spring Security', 'JWT', 'Java', 'REST APIs', 'OWASP Standards'],
  },
  {
    id: 'poster-product-design',
    category: 'Brand & Shop Ads',
    filterGroup: 'design',
    title: 'Poster Designing & Product Design',
    shortOutcome: 'Scroll-stopping promotional posters and product visuals that drive sales.',
    hoverSummary:
      'Crafting high-contrast promotional posters, shop advertisements, and clean product visuals designed to attract attention and convert local and online buyers.',
    image: '/images/service-design.jpg',
    fallbackGradient: 'linear-gradient(135deg, #1d4ed8 0%, #4f46e5 55%, #a5b4fc 100%)',
    outcomes: [
      'Higher customer footfall and social media engagement through clear visual hierarchy',
      'Consistent, trustworthy brand appearance across print flyers, WhatsApp promos, and Instagram',
      'Product visuals that highlight key benefits and offers within 2 seconds of viewing',
    ],
    deliverables: [
      'Print-ready shop promotional posters, banners, and offer flyers (CMYK/PDF)',
      'Social media ad creatives sized for Instagram, WhatsApp, and Facebook',
      'Product showcase layouts and clean packaging/label visual mockups',
      'Editable source files and high-resolution PNG/PDF exports',
    ],
    techStack: ['Canva Pro', 'Figma', 'Brand Typography', 'Print & Digital Layout'],
  },
  {
    id: 'startup-pitch-proposals',
    category: 'Business Strategy',
    filterGroup: 'design',
    title: 'Startup Pitch, PPT & Proposals',
    shortOutcome: 'Persuasive investor pitch decks and client proposals built to win buy-in.',
    hoverSummary:
      'Structuring clear problem-solution narratives, market positioning, and executive presentations that help founders and teams close deals and funding.',
    image: '/images/service-pitch.jpg',
    fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #2563eb 55%, #bfdbfe 100%)',
    outcomes: [
      'Clear, persuasive storytelling that communicates your value proposition in minutes',
      'Executive-ready slide structure that keeps investors and clients focused on key metrics',
      'Higher proposal win rates through structured scope, timeline, and ROI breakdowns',
    ],
    deliverables: [
      '10–15 slide Startup Investor Pitch Deck (Problem, Solution, Market, Traction, Ask)',
      'Structured B2B Client Project Proposals & Technical Architecture Overviews',
      'Custom visual diagrams, workflow charts, and clean executive typography',
      'Editable PowerPoint (.pptx), Google Slides, and PDF presentation files',
    ],
    techStack: ['PowerPoint', 'Google Slides', 'Figma', 'Product Storytelling'],
  },
];

export const CONTENT = {
  links: LINKS,

  identity: {
    name: 'Jaswanth SP',
    shortName: 'Jaswanth',
    tagline: 'Full Stack Developer',
  },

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

  about: {
    eyebrow: 'ABOUT',
    heading: 'Who am I',
    subtitle: 'Full Stack Developer focused on building reliable web platforms & APIs',
    paragraphs: [
      'I am Jaswanth SP, a Full Stack Developer based in Chennai, India, with a BSc in Cyber Security and an MSc in Information Technology, focused on building reliable server-side applications and well-structured APIs.',
      'My core toolkit centers on Java, Spring Boot, MySQL, and Redis — turning complex product requirements into clean, maintainable digital platforms.',
      'open for services: backend and API development. database design, posters, and pitch decks. Have a project in mind? Let’s talk.',
    ],

    primaryAction: {
      label: 'KNOW ME',
      href: '#know-me',
    },
    socials: [
      {
        id: 'linkedin',
        label: 'LINKEDIN',
        href: LINKS.linkedin,
        icon: 'linkedin',
      },
      {
        id: 'github',
        label: 'GITHUB',
        href: LINKS.github,
        icon: 'github',
      },
      {
        id: 'x',
        label: 'X',
        href: 'https://x.com/jaswanthspci5h',
        icon: 'x',
        iconOnly: true,
      },
      {
        id: 'instagram',
        label: 'INSTAGRAM',
        href: 'https://www.instagram.com/java.dev_?gwpx=Z3pkbng3NHJldWQ0',
        icon: 'instagram',
      },
    ],
    photo: {
      src: '/images/about-visual.jpg',
      alt: 'Jaswanth SP - Full Stack Developer',
    },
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