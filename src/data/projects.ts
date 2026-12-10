export interface ClientDeployment {
  domain: string;
  url: string;
  label: string;
}

export interface ProjectCaseStudy {
  id: string;
  index: string;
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
  image: string;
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
    title: 'Sellofy.app',
    subtitle: 'AI Powered WhatsApp/Email/Social Automation SaaS',
    category: 'AI Communication & Multi-Tenant CRM SaaS',
    disciplines: [
      'React',
      'FastAPI',
      'PostgreSQL',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES',
    ],
    overview:
      'Live multi-tenant AI-powered communication and CRM SaaS platform integrating automated WhatsApp Business API responses grounded by RAG (Qdrant + OpenAI APIs), AWS SES email marketing with user-configured API keys, FastAPI backend services, PostgreSQL state management, and React interfaces.',
    purpose:
      'Automate grounded customer communication across WhatsApp, email marketing, and CRM messaging workflows inside a unified multi-tenant SaaS platform.',
    contribution:
      'Engineered document chunking, Qdrant vector indexing, and OpenAI semantic retrieval for WhatsApp Business API replies, built FastAPI and PostgreSQL CRM/messaging services, integrated AWS SES email dispatch with user-supplied API keys, and built React frontend interfaces.',
    highlights: [
      'WhatsApp Automation & RAG: Built automated responses via the WhatsApp Business API, grounded by RAG — document chunking and embeddings indexed in Qdrant (vector database), with semantic retrieval via OpenAI APIs for replies based on uploaded content.',
      'Backend & CRM: Built FastAPI and PostgreSQL services for messaging flows and contact / CRM management.',
      "Email Marketing: Integrated AWS SES for email marketing and email dispatch, including configuring a user's own API key so they can send email from their account.",
      'Frontend: Built React interfaces for chatbot management, contact lists and messaging workflows, connected to FastAPI endpoints.',
    ],
    technologies: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Python',
      'FastAPI',
      'PostgreSQL',
      'Qdrant',
      'OpenAI APIs',
      'WhatsApp Business API',
      'AWS SES',
    ],
    liveUrl: 'https://sellofy.app',
    image: '/assets/projects/sellofy/visual.jpg',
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
    title: 'Production Business Websites Portfolio',
    subtitle: 'Responsive, SEO-Ready Client Web Applications',
    category: 'Frontend Architecture & Cloud Deployment',
    disciplines: ['React.js', 'JavaScript', 'Tailwind CSS', 'SEO', 'Hosting, SSL & DNS'],
    overview:
      'A portfolio of six responsive, SEO-ready production business web applications engineered with reusable React components alongside full hosting, SSL certificate, and DNS setup.',
    purpose:
      'Deliver fast, responsive, search-ready web applications for client businesses with maintainable reusable component systems.',
    contribution:
      'Designed, developed and deployed responsive, SEO-ready web applications using reusable React components and managed hosting, SSL, and DNS configuration across all six live domains.',
    highlights: [
      'Designed, developed and deployed responsive, SEO-ready web applications using reusable React components for allhealthtech.com, granviasmj.com, skilltill.com, thej.academy, smjfloors.com and timberedge.co.in.',
      'Shipped six live production domains across healthcare, stone/surfaces, skilling, education, flooring, and timber sectors.',
      'Managed end-to-end production deployment workflows including hosting, SSL, and DNS configuration.',
    ],
    technologies: ['React.js', 'JavaScript', 'Tailwind CSS', 'Hosting', 'SSL', 'DNS'],
    deployments: [
      { domain: 'allhealthtech.com', url: 'https://allhealthtech.com', label: 'AllHealthTech' },
      { domain: 'granviasmj.com', url: 'https://granviasmj.com', label: 'Granvia SMJ' },
      { domain: 'skilltill.com', url: 'https://skilltill.com', label: 'SkillTill' },
      { domain: 'thej.academy', url: 'https://thej.academy', label: 'TheJ Academy' },
      { domain: 'smjfloors.com', url: 'https://smjfloors.com', label: 'SMJ Floors' },
      { domain: 'timberedge.co.in', url: 'https://timberedge.co.in', label: 'TimberEdge' },
    ],
    image: '/assets/projects/business-websites/visual.jpg',
    theme: {
      bg: '#0D0E12',
      surface: '#111318',
      accent: '#82A9F5',
      text: '#F1F1EF',
      shaderVariant: 'architectural-grid',
    },
  },
];
