export interface ClientDeployment {
  domain: string;
  url: string;
  label: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
  year: string;
  title: string;
  subtitle: string;
  category: string;
  disciplines: string[];
  overview: string;
  purpose: string;
  contribution: string;
  highlights: string[];
  technologies: string[];
  liveUrl?: string;
  deployments?: ClientDeployment[];
  image?: string;
  theme: {
    bg: string;
    surface: string;
    accent: string;
    text: string;
    shaderVariant: 'rag-neural' | 'architectural-grid';
  };
}

export const projectsData: ProjectCaseStudy[] = [
  {
    id: 'sellofy-app',
    index: '01',
    year: 'Aug 2025 - Nov 2026',
    title: 'Sellofy.app',
    subtitle: 'AI-Powered Communication and CRM SaaS',
    category: 'Multi-Tenant AI Communication & CRM SaaS',
    disciplines: [
      'React',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'FastAPI',
      'PostgreSQL',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES',
      'AWS S3',
      'Railway',
      'Firebase',
    ],
    overview:
      'Multi-tenant SaaS for managing customer conversations, contacts and campaigns from one dashboard, combining a RAG chatbot, WhatsApp automated replies and email marketing.',
    purpose:
      'Unify customer messaging, RAG-grounded WhatsApp automated replies, email campaigns, and CRM workflows inside one multi-tenant SaaS dashboard.',
    contribution:
      'Designed and developed the main UI in React and JavaScript (chatbot management, contact lists, messaging screens, CRM workflows) with AWS S3 media/file handling; built AWS SES email marketing (including user-configured API keys) and Contacts / CRM PostgreSQL integration; and contributed to Qdrant/OpenAI RAG WhatsApp replies, FastAPI microservices, and Railway/Firebase deployment.',
    highlights: [
      'Product: Multi-tenant SaaS for managing customer conversations, contacts and campaigns from one dashboard, combining a RAG chatbot, WhatsApp automated replies and email marketing.',
      'UI Design & Frontend: Designed and developed the main user interface in React and JavaScript — chatbot management, contact lists, messaging screens and CRM workflows — building responsive, reusable screens and connecting them to live FastAPI endpoints and integrating AWS S3 with the frontend for media/file handling.',
      "Backend — Email Marketing & CRM: Built email marketing features using AWS SES, including configuring a user's own API key, and developed Contacts / CRM integration with REST APIs and PostgreSQL for contact management and campaign workflows.",
      'RAG & WhatsApp (contributed): Contributed to automated WhatsApp replies grounded in uploaded business documents, using document chunking, embeddings and semantic retrieval with Qdrant and OpenAI APIs through the WhatsApp Business API.',
      'Deployment & Support (contributed): Contributed to Python/FastAPI microservices and Railway/Firebase deployment, verified APIs with Swagger/Postman, and fixed production errors (Cursor, Claude Code).',
    ],
    technologies: [
      'React',
      'JavaScript',
      'Vite',
      'Tailwind CSS',
      'FastAPI',
      'PostgreSQL',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES',
      'AWS S3',
      'Railway',
      'Firebase',
    ],
    liveUrl: 'https://sellofy.app',
    theme: {
      bg: '#0D0E12',
      surface: '#111318',
      accent: '#B9F45A',
      text: '#F1F1EF',
      shaderVariant: 'rag-neural',
    },
  },
  {
    id: 'business-websites',
    index: '02',
    year: 'Aug 2025 - Nov 2026',
    title: 'Business & Event Websites — Techjedi',
    subtitle: 'Responsive Business & Event Web Delivery',
    category: 'Frontend Development & Live Deployment',
    disciplines: [
      'React',
      'JavaScript',
      'Tailwind CSS',
      'Responsive Design',
      'SEO Basics',
      'Hosting',
      'SSL',
      'DNS',
      'Git',
    ],
    overview:
      'Designed and developed responsive business and event websites from client requirements, from layout through to deployment on live domains.',
    purpose:
      'Deliver responsive, reliable client business and event websites from layout design through live domain hosting, SSL, and DNS setup.',
    contribution:
      'Designed and developed responsive layouts in React, JavaScript, and Tailwind CSS, applied SEO basics, and handled hosting, SSL, DNS configuration, deployment, and post-launch maintenance across all six domains.',
    highlights: [
      'Delivery: Designed and developed responsive business and event websites from client requirements, from layout through to deployment on a live domain.',
      'Live Sites: Delivered and maintained sites including allhealthtech.com, granviasmj.com, skilltill.com, thej.academy, smjfloors.com and timberedge.co.in.',
      'Release & Maintenance: Applied SEO basics and handled hosting, SSL and DNS setup, deployment and error fixing so client sites stayed live and correct after launch.',
    ],
    technologies: [
      'React',
      'JavaScript',
      'Tailwind CSS',
      'Responsive Design',
      'SEO Basics',
      'Hosting',
      'SSL',
      'DNS',
      'Git',
    ],
    deployments: [
      { domain: 'allhealthtech.com', url: 'https://allhealthtech.com', label: 'AllHealthTech' },
      { domain: 'granviasmj.com', url: 'https://granviasmj.com', label: 'Granvia SMJ' },
      { domain: 'skilltill.com', url: 'https://skilltill.com', label: 'SkillTill' },
      { domain: 'thej.academy', url: 'https://thej.academy', label: 'TheJ Academy' },
      { domain: 'smjfloors.com', url: 'https://smjfloors.com', label: 'SMJ Floors' },
      { domain: 'timberedge.co.in', url: 'https://timberedge.co.in', label: 'TimberEdge' },
    ],
    theme: {
      bg: '#0D0E12',
      surface: '#111318',
      accent: '#82A9F5',
      text: '#F1F1EF',
      shaderVariant: 'architectural-grid',
    },
  },
];
