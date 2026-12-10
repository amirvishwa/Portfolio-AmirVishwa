export interface ExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  location: string;
  responsibilities: string[];
  technologies: string[];
}

export const experienceData: ExperienceEntry[] = [
  {
    id: 'techjedi-software-company',
    role: 'Associate Software Engineer',
    company: 'Techjedi Software Company',
    period: 'Aug 2025 – Nov 2026',
    location: 'Chennai, India',
    responsibilities: [
      'Engineered the RAG chatbot pipeline using Qdrant vector storage and OpenAI APIs, implementing document chunking, embedding generation, semantic retrieval and grounded automated replies.',
      'Contributed to backend services in Python/FastAPI and PostgreSQL (state management), supporting WhatsApp Business API messaging flows, AWS SES email delivery modules and Contacts/CRM CRUD APIs — secure external API integrations via REST APIs.',
      'Designed and built complete frontend modules in React.js, Vite and Tailwind CSS for a live multi-tenant SaaS product, delivering responsive interfaces and seamless API integration.',
      'Verified API endpoints using Swagger and Postman, accelerated feature delivery with Claude Code and Cursor, and managed production client deployments including hosting, SSL and DNS.',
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
      'REST APIs',
      'Swagger',
      'Postman',
      'Claude Code',
      'Cursor',
      'Git/GitHub',
    ],
  },
];
