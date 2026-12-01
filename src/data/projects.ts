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
    subtitle: 'WhatsApp AI Automation Platform',
    category: 'AI SaaS & Full-Stack Engineering',
    disciplines: ['Full-Stack', 'React.js', 'FastAPI', 'RAG Pipeline', 'Qdrant'],
    overview:
      'Production SaaS WhatsApp AI automation platform featuring an automated customer-reply RAG (Retrieval-Augmented Generation) chatbot powered by OpenAI GPT-4o, Qdrant vector search, FastAPI services, and a React.js interface.',
    purpose:
      'Enable automated, context-aware customer replies on a live WhatsApp AI automation platform by grounding LLM responses in indexed document embeddings.',
    contribution:
      'Engineered the end-to-end RAG chatbot pipeline from document embedding storage and vector retrieval to LLM response generation, built the chatbot and platform frontend modules, and connected them cleanly through FastAPI REST endpoints.',
    highlights: [
      'Built the RAG chatbot pipeline: document embeddings stored in Qdrant, context retrieval, and response generation with OpenAI GPT-4o.',
      'Developed chatbot and platform frontend modules with React.js, Vite, and Tailwind CSS.',
      'Integrated the frontend with the FastAPI backend through REST APIs to display chatbot replies and application data reliably.',
    ],
    technologies: [
      'React.js',
      'Vite',
      'Tailwind CSS',
      'Python',
      'FastAPI',
      'PostgreSQL',
      'OpenAI GPT-4o',
      'Qdrant',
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
    title: 'Business Websites',
    subtitle: 'Production-Deployed Client Web Suite',
    category: 'Frontend Architecture & Cloud Deployment',
    disciplines: ['React.js', 'JavaScript (ES6+)', 'Tailwind CSS', 'SSL & DNS'],
    overview:
      'A suite of six responsive, production-deployed business and institutional client websites engineered with reusable React components and complete production hosting, SSL, and DNS configuration.',
    purpose:
      'Deliver fast, responsive web presences for diverse client businesses using maintainable, component-driven frontend architecture.',
    contribution:
      'Developed responsive client interfaces using reusable React.js and Tailwind CSS components, and managed end-to-end deployment including hosting, SSL certificates, and DNS setup.',
    highlights: [
      'Developed responsive, production-deployed client websites with reusable React components.',
      'Shipped six live business domains across healthcare, construction, training, flooring, and timber industries.',
      'Managed production deployment workflows including hosting, SSL, and DNS configuration.',
    ],
    technologies: ['React.js', 'JavaScript (ES6+)', 'Tailwind CSS', 'Hosting', 'SSL', 'DNS'],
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
